package in.estate;

import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;

@SpringBootTest
@ActiveProfiles("test")
class WorkflowTest {
    @MockitoBean Accounts accounts;
    @Autowired JdbcTemplate db;

    Jwt actor(long id,String role){
        return Jwt.withTokenValue("fixture").header("alg","RS256").subject(""+id).claim("role",role).build();
    }

    void denied(int status,org.junit.jupiter.api.function.Executable action){
        assertEquals(status,assertThrows(ResponseStatusException.class,action).getStatusCode().value());
    }

    @Autowired VisitController api;
    @Autowired Records records;
    @MockitoBean Listings listings;
    @Autowired org.springframework.transaction.support.TransactionTemplate tx;
    Jwt customer=actor(7,"CUSTOMER"),agent=actor(8,"AGENT");
    long property=ThreadLocalRandom.current().nextLong(1,Long.MAX_VALUE);
    OffsetDateTime slot=OffsetDateTime.now(ZoneOffset.UTC).plusDays(2).withMinute(0).withSecond(0).withNano(0);

    @BeforeEach void setup(){
        when(accounts.enabled(anyLong(),anyString())).thenReturn(true);
        when(listings.find(eq(property),anyString())).thenReturn(new Listing(property,8,"AVAILABLE"));
    }

    Visit create(){
        return api.create(customer,new VisitController.Create(property,slot,null)).getBody();
    }

    int events(long id){
        return db.queryForObject("SELECT COUNT(*) FROM event_outbox WHERE entity_id=?",Integer.class,id);
    }

    @Test void ownershipAndAvailability(){
        var r=create();
        assertEquals(8,r.agentId);
        assertEquals(1,events(r.id));
        denied(404,()->api.detail(actor(9,"CUSTOMER"),r.id));
        denied(404,()->api.change(actor(9,"AGENT"),r.id,new VisitController.Change(Status.CONFIRMED,null)));
        when(listings.find(eq(property),anyString())).thenReturn(new Listing(property,8,"SOLD"));
        denied(409,this::create);
        denied(409,()->change(agent,r.id,Status.CONFIRMED));
        when(accounts.enabled(eq(7L),anyString())).thenReturn(false);
        denied(403,this::create);
    }

    @Test void rollback(){
        long id=tx.execute(status->{
            var r=create();
            assertEquals(1,events(r.id));
            status.setRollbackOnly();
            return r.id;
        });
        assertFalse(records.existsById(id));
        assertEquals(0,events(id));
    }

    Visit change(Jwt jwt,long id,Status next){
        return api.change(jwt,id,new VisitController.Change(next,null));
    }

    @Test void rejectAndComplete(){
        var r=create();
        assertEquals(Status.REJECTED,change(agent,r.id,Status.REJECTED).status);
        denied(409,()->change(agent,r.id,Status.CONFIRMED));
        var past=create();
        // This isolated test fixture represents an appointment that has already ended.
        past.startsAt=slot.minusDays(3).toInstant();
        past.agentId=property;
        past.status=Status.CONFIRMED;
        records.saveAndFlush(past);
        assertEquals(Status.COMPLETED,change(actor(property,"AGENT"),past.id,Status.COMPLETED).status);
        assertEquals(2,events(past.id));
    }

    @Test void concurrentConfirmationAndRelease() throws Exception {
        long a=create().id,b=create().id;
        var barrier=new CyclicBarrier(2);
        try(var pool=Executors.newFixedThreadPool(2)){
            var attempts=List.of(a,b).stream().map(id->pool.submit(()->{
                barrier.await(5,TimeUnit.SECONDS);
                try {change(agent,id,Status.CONFIRMED);return true;}
                catch(org.springframework.dao.DataIntegrityViolationException expected){return false;}
            })).toList();
            boolean first=attempts.get(0).get(15,TimeUnit.SECONDS);
            assertNotEquals(first,attempts.get(1).get(15,TimeUnit.SECONDS));
            long winner=first?a:b, loser=first?b:a;
            assertEquals(1,events(loser));
            denied(409,()->change(agent,winner,Status.COMPLETED));
            denied(403,()->change(agent,winner,Status.CANCELLED));
            change(customer,winner,Status.CANCELLED);
            assertEquals(Status.CONFIRMED,change(agent,loser,Status.CONFIRMED).status);
            change(customer,loser,Status.CANCELLED);
        }
    }
}

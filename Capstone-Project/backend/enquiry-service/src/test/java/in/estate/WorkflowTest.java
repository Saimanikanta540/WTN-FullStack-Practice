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

    @Autowired EnquiryController api;
    @Autowired Records records;
    @MockitoBean Listings listings;
    @Autowired org.springframework.transaction.support.TransactionTemplate tx;
    Jwt customer=actor(7,"CUSTOMER"),agent=actor(8,"AGENT");
    long property=ThreadLocalRandom.current().nextLong(1,Long.MAX_VALUE);


    @BeforeEach void setup(){
        when(accounts.enabled(anyLong(),anyString())).thenReturn(true);
        when(listings.find(eq(property),anyString())).thenReturn(new Listing(property,8,"AVAILABLE"));
    }

    Enquiry create(){
        return api.create(customer,new EnquiryController.Create(property,"Question")).getBody();
    }

    int events(long id){
        return db.queryForObject("SELECT COUNT(*) FROM event_outbox WHERE entity_id=?",Integer.class,id);
    }

    @Test void ownershipAndAvailability(){
        var r=create();
        assertEquals(8,r.agentId);
        assertEquals(1,events(r.id));
        denied(404,()->api.detail(actor(9,"CUSTOMER"),r.id));
        denied(404,()->api.respond(actor(9,"AGENT"),r.id,new EnquiryController.Reply("Reply")));
        when(listings.find(eq(property),anyString())).thenReturn(new Listing(property,8,"SOLD"));
        denied(409,this::create);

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

    @Test void replyAndClose(){
        var r=create();
        var reply=new EnquiryController.Reply("Yes");
        assertEquals(Status.RESPONDED,api.respond(agent,r.id,reply).status);
        assertEquals(2,events(r.id));
        denied(409,()->api.respond(agent,r.id,reply));
        r.message="Stale";
        assertThrows(org.springframework.dao.OptimisticLockingFailureException.class,()->records.saveAndFlush(r));
        assertEquals(Status.CLOSED,api.close(customer,r.id).status);
        denied(409,()->api.close(customer,r.id));
        assertEquals(2,events(r.id));
    }
}

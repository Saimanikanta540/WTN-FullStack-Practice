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

    @Autowired Delivery delivery;
    @Autowired Inbox inbox;
    @Autowired Notifications rows;

    void deliver(String id,long user){
        delivery.consume(new org.apache.kafka.clients.consumer.ConsumerRecord<>(
            "estate.property.v1",0,1,"4",EnvelopeTest.body(id,user)));
    }

    @Test void concurrentReplayAndPrivateRead() throws Exception {
        long user=ThreadLocalRandom.current().nextLong(10,Long.MAX_VALUE);
        String id=UUID.randomUUID().toString();
        when(accounts.enabled(anyLong(),anyString())).thenReturn(true);
        var actor=actor(user,"AGENT");
        CompletableFuture.allOf(CompletableFuture.runAsync(()->deliver(id,user)),
            CompletableFuture.runAsync(()->deliver(id,user))).get(15,TimeUnit.SECONDS);
        assertEquals(1,inbox.count(actor).count());
        assertThrows(Delivery.Invalid.class,()->deliver(id,2));
        long key=rows.findByEventId(id).orElseThrow().id;
        denied(404,()->inbox.read(actor(2,"AGENT"),key));
        assertEquals(1,inbox.list(actor,true,0,1).totalElements());
        assertEquals(inbox.read(actor,key).readAt,inbox.read(actor,key).readAt);
        assertEquals(0,inbox.count(actor).count());
        assertEquals(1,inbox.list(actor,false,0,1).totalElements());
    }
}

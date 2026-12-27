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

class PublisherTest {
    JdbcTemplate db=mock(JdbcTemplate.class);
    KafkaTemplate<String,String> kafka=mock(KafkaTemplate.class);
    OutboxPublisher publisher=new OutboxPublisher(db,kafka);

    @Test void waitsForAck() throws Exception {
        var ack=new CompletableFuture<org.springframework.kafka.support.SendResult<String,String>>();
        var sent=new CountDownLatch(1);
        when(kafka.send("topic","1","body")).thenAnswer(call->{sent.countDown();return ack;});
        var task=CompletableFuture.runAsync(()->publisher.deliver(new OutboxPublisher.Event("id","topic","1","body",0)));
        assertTrue(sent.await(3,TimeUnit.SECONDS));
        verifyNoInteractions(db);
        ack.complete(null);
        task.get(3,TimeUnit.SECONDS);
        verify(db).update(contains("state='SENT'"),eq("id"));
    }

    @Test void boundedRetries(){
        when(kafka.send("topic","1","body")).thenReturn(CompletableFuture.failedFuture(new TimeoutException()));
        int[] delays={1,5,30,0};
        for(int i=0;i<4;i++){
            publisher.deliver(new OutboxPublisher.Event("id","topic","1","body",i));
            verify(db).update(contains("attempts+1"),eq(i==3?"FAILED":"PENDING"),eq(delays[i]),eq("id"),eq(i));
        }
    }
}

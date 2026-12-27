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

import tools.jackson.databind.json.JsonMapper;

class EnvelopeTest {
    Delivery handler=new Delivery(new JsonMapper(),null,null);
    String topic="estate.property.v1";

    static String body(String id,long recipient){
        return """
            {"eventId":"%s","eventType":"PropertyApproved","schemaVersion":1,
            "timestamp":"2026-01-01T10:00:00Z","recipientUserId":%d,"entityId":4,"payload":{"status":"AVAILABLE"}}
            """.formatted(id,recipient);
    }

    @Test void strictEnvelope(){
        String valid=body(UUID.randomUUID().toString(),5);
        assertEquals(5,handler.parse(topic,valid).recipient());
        for(String bad:List.of("{}", "bad",valid.replace("AVAILABLE","SOLD"),valid.replace(":1,",":2,"),
                valid.replace(":5,",":0,"),valid.replace("Approved","Removed")))
            assertThrows(Delivery.Invalid.class,()->handler.parse(topic,bad));
        assertThrows(Delivery.Invalid.class,()->handler.parse("estate.visit.v1",valid));
    }

    @Test void supportedRoutes(){
        String base=body(UUID.randomUUID().toString(),5);
        for(String type:List.of("PropertyApproved","PropertyRejected","EnquiryCreated","EnquiryResponded",
                "VisitRequested","VisitConfirmed","VisitRejected","VisitCancelled","VisitCompleted")){
            String source=type.startsWith("Visit")?"visit":type.startsWith("Enquiry")?"enquiry":"property";
            String envelope=base.replace("PropertyApproved",type);
            if(type.equals("PropertyRejected")) envelope=envelope.replace("AVAILABLE","REJECTED");
            if(!source.equals("property")) envelope=envelope.replace("\"status\":\"AVAILABLE\"",
                "\"propertyId\":7,\"startsAt\":\"2026-12-31T10:00:00Z\"");
            assertEquals(type,handler.parse("estate."+source+".v1",envelope).type());
        }
    }

    @Test void sanitizedDeadLetter(){
        KafkaTemplate<String,String> kafka=mock(KafkaTemplate.class);
        when(kafka.send(anyString(),anyString(),anyString())).thenReturn(CompletableFuture.completedFuture(null));
        var errors=handler.failures(kafka,null);
        var record=new org.apache.kafka.clients.consumer.ConsumerRecord<>(topic,0,22L,"42","unsafe");
        assertTrue(errors.handleOne(new Delivery.Invalid(),record,null,null));
        verify(kafka).send(eq(topic+".dlt"),eq("42"),argThat((String report)->report.contains("22") && !report.contains("unsafe")));
    }
}

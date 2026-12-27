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

class AccessTest {
    Participants people=mock(Participants.class);
    Records records=mock(Records.class);
    EnquiryController api=new EnquiryController(records,people,null,null);
    Jwt jwt=mock(Jwt.class);

    @Test void roleCheckPrecedesLookup(){
        when(jwt.getClaimAsString("role")).thenReturn("AGENT");
        assertEquals(403,assertThrows(ResponseStatusException.class,()->api.create(jwt,null)).getStatusCode().value());
        verifyNoInteractions(people,records);
    }

    @Test void dependencyFailurePreventsWrite(){
        when(jwt.getClaimAsString("role")).thenReturn("CUSTOMER");
        when(people.owner(1)).thenThrow(new ResponseStatusException(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE));
        assertEquals(503,assertThrows(ResponseStatusException.class,()->api.create(jwt,
            new EnquiryController.Create(1,"Hello"))).getStatusCode().value());
        verifyNoInteractions(records);
    }
}

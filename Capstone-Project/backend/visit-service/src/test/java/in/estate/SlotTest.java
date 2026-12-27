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

class SlotTest {
    Instant start=Instant.parse("2030-01-01T05:00:00Z");

    @Test void slotBoundaries(){
        VisitController.checkSlot(start,start.minusSeconds(10));
        for(Instant value:List.of(start.minusSeconds(1800),start.plusSeconds(60),start.plusNanos(1)))
            assertThrows(ResponseStatusException.class,()->VisitController.checkSlot(value,start.minusSeconds(10)));
    }

    @Test void completionRequiresEnd(){
        Visit v=new Visit();
        v.status=Status.CONFIRMED;
        v.startsAt=start;
        assertThrows(ResponseStatusException.class,()->VisitController.transition(v,Status.COMPLETED,start.plusSeconds(1799)));
        assertEquals("VisitCompleted",VisitController.transition(v,Status.COMPLETED,start.plusSeconds(1800)));
        assertThrows(ResponseStatusException.class,()->VisitController.transition(v,Status.CANCELLED,start));
    }
}

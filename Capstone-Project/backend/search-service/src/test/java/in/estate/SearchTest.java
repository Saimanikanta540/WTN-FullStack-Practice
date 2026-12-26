package in.estate;

import java.util.*;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.springframework.web.server.ResponseStatusException;

import io.github.resilience4j.circuitbreaker.*;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.beans.factory.annotation.Autowired;
import java.net.http.*;
import java.net.URI;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties={"eureka.client.enabled=false","spring.cloud.discovery.enabled=false"})
class SearchTest {
    @MockitoBean Catalog peer;
    @Autowired CircuitBreakerRegistry registry;
    @org.springframework.beans.factory.annotation.Value("${local.server.port}") int port;

    int status(String query) throws Exception {
        var req=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+"/api/v1/search/properties?"+query)).build();
        return HttpClient.newHttpClient().send(req,HttpResponse.BodyHandlers.discarding()).statusCode();
    }
    @BeforeEach void resetBreaker(){ registry.circuitBreaker("catalog").reset(); }

    @Test void filtersAndEmptyPage() throws Exception {
        when(peer.search(anyMap(),anyString())).thenReturn(new Results<>(List.of(),0,20,0,0));
        for(String query:List.of("city=Vijayawada","bhk=2","propertyType=APARTMENT","minPrice=1&maxPrice=99999",
            "city=Vijayawada&bhk=2&minArea=200&maxArea=900&purpose=RENT&size=5&page=1&sort=price,asc"))
            assertEquals(200,status(query),query);
        verify(peer,times(5)).search(anyMap(),anyString());
    }
    @Test void invalidFilters() throws Exception {
        for(String query:List.of("bhk=0","size=101","minPrice=100&maxPrice=1","minArea=10&maxArea=0",
            "sort=password,desc","propertyType=INVALID","page=-1")) assertEquals(400,status(query),query);
        verifyNoInteractions(peer);
    }
    @Test void opensOnFailure() throws Exception {
        when(peer.search(anyMap(),anyString())).thenThrow(new IllegalStateException());
        for(int i=0;i<6;i++) assertEquals(503,status("bhk=2"));
        assertEquals(CircuitBreaker.State.OPEN,registry.circuitBreaker("catalog").getState());
        verify(peer,times(5)).search(anyMap(),anyString());
    }
}

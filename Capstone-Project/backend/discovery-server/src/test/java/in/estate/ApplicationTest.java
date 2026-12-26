package in.estate;

import java.util.*;
import java.net.*;
import java.net.http.*;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.beans.factory.annotation.*;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties={"eureka.client.enabled=true","spring.cloud.discovery.enabled=true"})
@ActiveProfiles("test")
class ApplicationTest {
    @Value("${local.server.port}") int port;
    HttpResponse<String> call(String method,String path,Object body,String... headers) throws Exception {
        var r=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+port+path))
            .header("Content-Type","application/json");
        if(headers.length>0) r.headers(headers);
        return HttpClient.newHttpClient().send(r.method(method,body==null?HttpRequest.BodyPublishers.noBody():
            HttpRequest.BodyPublishers.ofString(JsonMapper.builder().build().writeValueAsString(body))).build(),
            HttpResponse.BodyHandlers.ofString());
    }

    @Test void health() throws Exception {
        assertEquals(200,call("GET","/actuator/health",null).statusCode());
    }
}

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
    properties={"eureka.client.enabled=false","spring.cloud.discovery.enabled=false"})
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

    @MockitoBean Peer peer;
    @Value("${ESTATE_AUTH_SERVICE_CREDENTIAL}") String secret;
    @Autowired Profiles db;
    @Autowired ProfileService service;
    long id=Math.abs(UUID.randomUUID().getMostSignificantBits()>>>2);
    String path="/internal/v1/profiles/"+id;
    @Test void provisioning() throws Exception {
        var body=Map.of("displayName","Tester","phone","9000000000");
        assertEquals(401,call("PUT",path,body).statusCode());
        assertEquals(400,call("PUT",path,Map.of(),"X-Estate-Service",secret).statusCode());
        for(int i=0;i<2;i++) assertEquals(204,call("PUT",path,body,"X-Estate-Service",secret).statusCode());
        var old=service.get(id);
        assertEquals(0L,old.version);
        service.save(old,new ProfileController.Input("Updated","9000000000","City",0L));
        assertEquals("Updated",service.get(id).displayName);
        assertThrows(org.springframework.web.server.ResponseStatusException.class,
            ()->service.save(service.get(id),new ProfileController.Input("Old","9000000000",null,0L)));
    }
    @Test void protectedProfile() throws Exception {
        assertEquals(401,call("GET","/api/v1/profiles/me",null).statusCode());
    }
}

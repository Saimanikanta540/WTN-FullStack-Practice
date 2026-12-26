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
    @Value("${ESTATE_USER_SERVICE_CREDENTIAL}") String secret;
    @Autowired Accounts db;
    @Autowired org.springframework.security.oauth2.jwt.JwtDecoder decoder;
    String email=UUID.randomUUID()+"@example.org";
    String password=UUID.randomUUID().toString();
    String register="/api/v1/auth/register", login="/api/v1/auth/login";
    Map<String,String> data(String role) {
        return Map.of("name","Tester","phone","9000000000","email",email,"password",password,"role",role);
    }
    @Test void signupAndLogin() throws Exception {
        for(String role:List.of("AGENT","CUSTOMER")) {
            email=UUID.randomUUID()+"@example.org";
            var result=call("POST",register,data(role));
            assertEquals(201,result.statusCode());
            var account=db.findByEmail(email).orElseThrow();
            assertTrue(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().matches(password,account.passwordHash));
            var response=call("POST",login,Map.of("email",email,"password",password));
            assertEquals(200,response.statusCode());
            var token=JsonMapper.builder().build().readTree(response.body()).get("accessToken").asString();
            var jwt=decoder.decode(token);
            assertEquals(role,jwt.getClaimAsString("role"));
            assertEquals(600,jwt.getExpiresAt().getEpochSecond()-jwt.getIssuedAt().getEpochSecond());
            assertEquals(403,call("GET","/api/v1/admin/accounts",null,"Authorization","Bearer "+token).statusCode());
            account.enabled=false;
            db.saveAndFlush(account);
            assertEquals(401,call("POST",login,Map.of("email",email,"password",password)).statusCode());
        }
    }
    @Test void rejection() throws Exception {
        assertEquals(400,call("POST",register,data("ADMIN")).statusCode());
        assertEquals(400,call("POST",register,Map.of()).statusCode());
        assertEquals(201,call("POST",register,data("CUSTOMER")).statusCode());
        email=email.toUpperCase(Locale.ROOT);
        assertEquals(409,call("POST",register,data("AGENT")).statusCode());
        assertEquals(401,call("POST",login,Map.of("email",email,"password","wrong")).statusCode());
    }
    @Test void recovery() throws Exception {
        doThrow(new IllegalStateException()).doNothing().when(peer).provision(anyLong(),anyString(),anyMap());
        assertEquals(202,call("POST",register,data("AGENT")).statusCode());
        assertNotNull(db.findByEmail(email).orElseThrow().pendingName);
        assertEquals(200,call("POST",login,Map.of("email",email,"password",password)).statusCode());
        assertNull(db.findByEmail(email).orElseThrow().pendingName);
    }
}

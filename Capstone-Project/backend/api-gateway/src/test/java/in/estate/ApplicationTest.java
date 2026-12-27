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

    @Test void catalogRoutes() throws Exception {
        for(String path:List.of("/api/v1/search/properties","/api/v1/properties/1","/api/v1/properties/1/images/2"))
            assertEquals(503,call("GET",path,null).statusCode());
        assertEquals(401,call("POST","/api/v1/properties",Map.of()).statusCode());
        assertEquals(401,call("GET","/api/v1/properties/mine",null).statusCode());
        assertEquals(401,call("GET","/api/v1/admin/properties",null).statusCode());
        assertEquals(401,call("GET","/internal/v1/properties/search",null).statusCode());
    }
    @Test void participantRoutes() throws Exception {
        for(String path:List.of("/api/v1/enquiries","/api/v1/visits","/api/v1/notifications",
                "/api/v1/notifications/unread-count","/internal/v1/properties/1/availability"))
            assertEquals(401,call("GET",path,null).statusCode());
    }

    @Test void guards() throws Exception {
        assertEquals(401,call("GET",Gateway.ME,null).statusCode());
        assertEquals(401,call("GET",Gateway.ME,null,"Authorization","Bearer invalid").statusCode());
        assertTrue(call("GET","/internal/v1/accounts/1",null).statusCode()>=400);
    }
    @Test void rejectsExpiredSignedToken() throws Exception {
        var pair=java.security.KeyPairGenerator.getInstance("RSA");
        pair.initialize(2048);
        var keys=pair.generateKeyPair();
        var decoder=new Tokens().decoder((java.security.interfaces.RSAPublicKey)keys.getPublic(),"test","api");
        var now=java.time.Instant.now();
        var claims=new com.nimbusds.jwt.JWTClaimsSet.Builder().issuer("test").audience("api")
            .subject("1").claim("role","CUSTOMER").issueTime(Date.from(now.minusSeconds(700)))
            .expirationTime(Date.from(now.minusSeconds(100))).build();
        var jwt=new com.nimbusds.jwt.SignedJWT(
            new com.nimbusds.jose.JWSHeader(com.nimbusds.jose.JWSAlgorithm.RS256),claims);
        jwt.sign(new com.nimbusds.jose.crypto.RSASSASigner(keys.getPrivate()));
        assertThrows(org.springframework.security.oauth2.jwt.JwtValidationException.class,
            ()->decoder.decode(jwt.serialize()).block());
    }
    @Test void unavailable() throws Exception {
        for(String path:List.of(Gateway.LOGIN,Gateway.REGISTER))
            assertEquals(503,call("POST",path,Map.of()).statusCode());
    }
    @Test void preflight() throws Exception {
        assertEquals(200,call("OPTIONS",Gateway.LOGIN,null,"Origin","http://localhost:5173",
            "Access-Control-Request-Method","POST").statusCode());
    }
    @Test void stripHeaders() {
        var exchange=org.springframework.mock.web.server.MockServerWebExchange.from(
            org.springframework.mock.http.server.reactive.MockServerHttpRequest.get("/")
                .header("X-Estate-Service","fake").header("X-User-Id","1").build());
        new Gateway().stripIdentity().filter(exchange,x->{
            assertFalse(x.getRequest().getHeaders().containsHeader("X-Estate-Service"));
            assertFalse(x.getRequest().getHeaders().containsHeader("X-User-Id"));
            return reactor.core.publisher.Mono.empty();
        }).block();
    }
}

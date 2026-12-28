package com.wtn.apigateway;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.route.Route;
import org.springframework.cloud.gateway.route.RouteDefinition;
import org.springframework.cloud.gateway.route.RouteDefinitionLocator;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.boot.test.web.server.LocalServerPort;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Isolated Gateway route configuration and unknown-route handling tests.
 * Full Eureka + lb:// live forwarding tests run separately against all 5 running apps.
 */
@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "eureka.client.enabled=false",
                "spring.cloud.discovery.enabled=false"
        }
)
class ApiGatewayApplicationTests {

    @LocalServerPort
    private int port;

    @Autowired
    private RouteLocator routeLocator;

    @Autowired
    private RouteDefinitionLocator routeDefinitionLocator;

    @Test
    void configuresExpectedLoadBalancedRoutes() {
        List<Route> routes = routeLocator.getRoutes().collectList().block();
        assertNotNull(routes);
        Map<String, Route> byId = routes.stream()
                .collect(Collectors.toMap(Route::getId, Function.identity()));

        assertTrue(byId.containsKey("student-service"));
        assertTrue(byId.containsKey("course-service"));
        assertTrue(byId.containsKey("marks-service"));

        assertEquals(URI.create("lb://student-service"), byId.get("student-service").getUri());
        assertEquals(URI.create("lb://course-service"), byId.get("course-service").getUri());
        assertEquals(URI.create("lb://marks-service"), byId.get("marks-service").getUri());
    }

    @Test
    void configuresPathPredicatesAndStripPrefixFilter() {
        List<RouteDefinition> defs = routeDefinitionLocator.getRouteDefinitions().collectList().block();
        assertNotNull(defs);
        Map<String, RouteDefinition> byId = defs.stream()
                .collect(Collectors.toMap(RouteDefinition::getId, Function.identity()));

        for (String id : List.of("student-service", "course-service", "marks-service")) {
            RouteDefinition def = byId.get(id);
            assertNotNull(def, "Missing route definition: " + id);
            assertTrue(def.getFilters().stream().anyMatch(f ->
                    "StripPrefix".equals(f.getName()) && "1".equals(f.getArgs().get("_genkey_0"))),
                    "Route " + id + " must apply StripPrefix=1");
            assertTrue(def.getPredicates().stream().anyMatch(p -> "Path".equals(p.getName())),
                    "Route " + id + " must define a Path predicate");
        }
    }

    @Test
    void preflightAllowsOnlyTheLocalStudentClients() throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        for (String origin : List.of("http://localhost:4200", "http://localhost:5173", "https://untrusted.example")) {
            var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/students"))
                    .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                    .header("Origin", origin)
                    .header("Access-Control-Request-Method", "POST")
                    .header("Access-Control-Request-Headers", "Content-Type")
                    .build();
            var response = client.send(request, HttpResponse.BodyHandlers.discarding());
            var allowed = response.headers().firstValue("Access-Control-Allow-Origin");
            if (origin.startsWith("http://localhost:")) {
                assertEquals(200, response.statusCode());
                assertEquals(origin, allowed.orElseThrow());
            } else {
                assertEquals(403, response.statusCode());
                assertTrue(allowed.isEmpty());
            }
        }
    }

    @Test
    void unknownRouteReturns404() throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + "/api/unknown"))
                .GET()
                .build();
        HttpResponse<String> resp = client.send(req, HttpResponse.BodyHandlers.ofString());
        assertEquals(404, resp.statusCode());
    }
}

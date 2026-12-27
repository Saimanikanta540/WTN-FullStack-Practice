package in.estate;

import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.route.*;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.*;
import org.springframework.http.*;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.server.*;
import reactor.core.publisher.Mono;
import tools.jackson.databind.json.JsonMapper;

@Configuration
class Gateway {
    static final String REGISTER="/api/v1/auth/register", LOGIN="/api/v1/auth/login",
        ACCOUNTS="/api/v1/admin/accounts", ME="/api/v1/profiles/me", ADMIN="/api/v1/admin/profiles/{id}";

    @Bean
    RouteLocator routes(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("enquiry",r->r.path("/api/v1/enquiries","/api/v1/enquiries/**").uri("lb://enquiry-service"))
            .route("visit",r->r.path("/api/v1/visits","/api/v1/visits/**").uri("lb://visit-service"))
            .route("notification",r->r.path("/api/v1/notifications","/api/v1/notifications/**").uri("lb://notification-service"))
            .route("property",r->r.path("/api/v1/properties","/api/v1/properties/**","/api/v1/admin/properties","/api/v1/admin/properties/**").uri("lb://property-service"))
            .route("search",r->r.path("/api/v1/search/properties").uri("lb://search-service"))
            .route("auth",r->r.path(REGISTER,LOGIN,ACCOUNTS,ACCOUNTS+"/{id}").uri("lb://auth-service"))
            .route("profiles",r->r.path(ME,ADMIN).uri("lb://user-service")).build();
    }

    @Bean
    WebFilter stripIdentity() {
        return (exchange,chain)->chain.filter(exchange.mutate().request(r->r.headers(headers->
            headers.headerNames().stream().filter(h->h.toLowerCase(Locale.ROOT).matches(
                "x-(estate|internal|user|agent|customer|role|account|service|auth|forwarded-user).*")).toList().forEach(headers::remove))).build());
    }

    @Bean
    SecurityWebFilterChain security(ServerHttpSecurity http,
            @Value("${ESTATE_ALLOWED_ORIGINS:http://localhost:5173}") String origins) {
        var cors=new CorsConfiguration();
        cors.setAllowedOrigins(List.of(origins.split(",")));
        cors.setAllowedHeaders(List.of("Authorization","Content-Type","If-Match"));
        cors.setAllowedMethods(List.of("POST","GET","PATCH","PUT","OPTIONS","DELETE"));
        var converter=new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt->List.of(new SimpleGrantedAuthority("ROLE_"+jwt.getClaimAsString("role"))));
        return http.csrf(c->c.disable()).cors(c->c.configurationSource(e->cors))
            .authorizeExchange(a->a.pathMatchers(HttpMethod.POST,REGISTER,LOGIN).permitAll()
                .pathMatchers("/api/v1/properties/mine").hasRole("AGENT")
                .pathMatchers(HttpMethod.GET,"/api/v1/search/properties","/api/v1/properties/*","/api/v1/properties/*/images/*").permitAll()
                .pathMatchers("/api/v1/properties","/api/v1/properties/**").hasRole("AGENT")
                .pathMatchers("/api/v1/admin/properties","/api/v1/admin/properties/**").hasRole("ADMIN")
                .pathMatchers(HttpMethod.POST,"/api/v1/enquiries","/api/v1/visits").hasRole("CUSTOMER")
                .pathMatchers("/api/v1/enquiries/*/response").hasRole("AGENT")
                .pathMatchers("/api/v1/enquiries/*/close").hasRole("CUSTOMER")
                .pathMatchers("/api/v1/enquiries/**","/api/v1/visits/**","/api/v1/notifications/**").hasAnyRole("CUSTOMER","AGENT")
                .pathMatchers(ME).hasAnyRole("CUSTOMER","AGENT")
                .pathMatchers(ACCOUNTS,ACCOUNTS+"/{id}",ADMIN).hasRole("ADMIN").anyExchange().denyAll())
            .exceptionHandling(e->e.authenticationEntryPoint((x,t)->error(x,401)).accessDeniedHandler((x,t)->error(x,403)))
            .oauth2ResourceServer(o->o.jwt(j->j.jwtAuthenticationConverter(new ReactiveJwtAuthenticationConverterAdapter(converter)))
                .authenticationEntryPoint((x,t)->error(x,401)).accessDeniedHandler((x,t)->error(x,403))).build();
    }

    static Mono<Void> error(ServerWebExchange exchange,int status) {
        var response=exchange.getResponse();
        response.setStatusCode(HttpStatusCode.valueOf(status));
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String code=status==401?"UNAUTHORIZED":status==403?"FORBIDDEN":"DEPENDENCY_UNAVAILABLE";
        var bytes=JsonMapper.builder().build().writeValueAsBytes(Map.of("status",status,"code",code,
            "message",code.replace('_',' '),"path",exchange.getRequest().getPath().value(),
            "traceId",UUID.randomUUID().toString(),"fieldErrors",List.of()));
        return response.writeWith(Mono.just(response.bufferFactory().wrap(bytes)));
    }

    @Bean
    @org.springframework.core.annotation.Order(-2)
    WebExceptionHandler unavailable() {
        return (exchange,ex)-> {
            if(ex instanceof ResponseStatusException r && r.getStatusCode().value()<500) return Mono.error(ex);
            return error(exchange,503);
        };
    }
}

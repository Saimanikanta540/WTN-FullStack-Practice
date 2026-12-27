package in.estate;

import java.util.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import jakarta.servlet.http.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;

@Configuration
@SecurityScheme(name="bearer",type=SecuritySchemeType.HTTP,scheme="bearer",bearerFormat="JWT")
class Security {
    @Bean
    SecurityFilterChain chain(HttpSecurity http, @Value("${ESTATE_SEARCH_SERVICE_CREDENTIAL}") String secret,
            @Value("${ESTATE_ENQUIRY_SERVICE_CREDENTIAL:}") String enquiry,
            @Value("${ESTATE_VISIT_SERVICE_CREDENTIAL:}") String visit) throws Exception {
        var callers = List.of(enquiry, visit);
        if (secret.isBlank() || secret.length()<32) throw new IllegalStateException("Invalid service configuration");
        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> List.of(
            new SimpleGrantedAuthority("ROLE_"+jwt.getClaimAsString("role"))));
        return http.csrf(c -> c.disable())
            .sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/swagger-ui/**","/swagger-ui.html","/v3/api-docs/**").permitAll()
                .requestMatchers("/internal/v1/properties/search").access((auth,ctx) -> {
                    String h=ctx.getRequest().getHeader("X-Estate-Service");
                    return new AuthorizationDecision(h!=null && MessageDigest.isEqual(secret.getBytes(StandardCharsets.UTF_8),h.getBytes(StandardCharsets.UTF_8)));
                })
                .requestMatchers("/internal/v1/properties/*/availability").access((auth,ctx) -> {
                    String header = ctx.getRequest().getHeader("X-Estate-Service");
                    return new AuthorizationDecision(header != null && callers.stream().anyMatch(k -> k.length()>=32 && !k.isBlank() &&
                        MessageDigest.isEqual(k.getBytes(StandardCharsets.UTF_8),header.getBytes(StandardCharsets.UTF_8))));
                })
                .requestMatchers("/api/v1/properties/mine").hasRole("AGENT")
                .requestMatchers(org.springframework.http.HttpMethod.GET,"/api/v1/properties/*","/api/v1/properties/*/images/*").permitAll()
                .requestMatchers("/api/v1/properties","/api/v1/properties/**").hasRole("AGENT")
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().denyAll())
            .exceptionHandling(e -> e.authenticationEntryPoint((q,r,x)->Errors.write(q,r,401))
                .accessDeniedHandler((q,r,x)->Errors.write(q,r,403)))
            .oauth2ResourceServer(o -> o.jwt(j->j.jwtAuthenticationConverter(converter))
                .authenticationEntryPoint((q,r,x)->Errors.write(q,r,401))
                .accessDeniedHandler((q,r,x)->Errors.write(q,r,403))).build();
    }
}

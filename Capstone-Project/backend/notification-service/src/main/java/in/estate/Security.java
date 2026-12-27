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
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> List.of(
            new SimpleGrantedAuthority("ROLE_"+jwt.getClaimAsString("role"))));
        return http.csrf(c -> c.disable())
            .sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/swagger-ui/**","/swagger-ui.html","/v3/api-docs/**").permitAll()
                .requestMatchers("/api/v1/notifications","/api/v1/notifications/**").hasAnyRole("CUSTOMER","AGENT")
                .anyRequest().denyAll())
            .exceptionHandling(e -> e.authenticationEntryPoint((q,r,x)->Errors.write(q,r,401))
                .accessDeniedHandler((q,r,x)->Errors.write(q,r,403)))
            .oauth2ResourceServer(o -> o.jwt(j->j.jwtAuthenticationConverter(converter))
                .authenticationEntryPoint((q,r,x)->Errors.write(q,r,401))
                .accessDeniedHandler((q,r,x)->Errors.write(q,r,403))).build();
    }
}

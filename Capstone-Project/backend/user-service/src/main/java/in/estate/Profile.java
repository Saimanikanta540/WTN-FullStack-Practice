package in.estate;

import java.time.Instant;
import java.util.*;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.oauth2.jwt.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;

@Entity
@Table(name="user_profiles")
class Profile {
    @Id @Column(name="account_id")
    Long id;
    String displayName, phone, city;
    Instant createdAt = Instant.now();
    Instant updatedAt = createdAt;
    @Version Long version;

    @PreUpdate void touch() { updatedAt = Instant.now(); }
}

interface Profiles extends JpaRepository<Profile,Long> {
    
}

@FeignClient("auth-service")
interface Peer {
    @GetMapping("/internal/v1/accounts/{id}")
    boolean enabled(@PathVariable("id") long id, @RequestHeader("X-Estate-Service") String secret);
}

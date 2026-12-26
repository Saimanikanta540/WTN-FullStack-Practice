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
@Table(name="accounts")
class Account {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    Long id;
    String email, passwordHash, role, pendingName, pendingPhone;
    boolean enabled = true;
    Instant createdAt = Instant.now();
    Instant updatedAt = createdAt;
    @Version Long version;

    @PreUpdate void touch() { updatedAt = Instant.now(); }
}

interface Accounts extends JpaRepository<Account,Long>, org.springframework.data.jpa.repository.JpaSpecificationExecutor<Account> {
    Optional<Account> findByEmail(String email);
    long countByRole(String role);
    long countByEnabledFalse();
}

@FeignClient("user-service")
interface Peer {
    @PutMapping("/internal/v1/profiles/{id}")
    void provision(@PathVariable("id") long id, @RequestHeader("X-Estate-Service") String secret,
                   @RequestBody Map<String,String> body);
}

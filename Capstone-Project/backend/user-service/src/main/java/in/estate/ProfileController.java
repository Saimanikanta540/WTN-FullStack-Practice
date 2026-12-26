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

import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@SecurityRequirement(name="bearer")
@ApiResponse(responseCode="400",description="Invalid profile")
@ApiResponse(responseCode="401",description="Authentication required")
@ApiResponse(responseCode="403",description="Access denied")
@ApiResponse(responseCode="404",description="Unknown profile")
@ApiResponse(responseCode="409",description="Version conflict")
@ApiResponse(responseCode="503",description="Account check unavailable")
class ProfileController {
    private final ProfileService service;
    ProfileController(ProfileService service) { this.service=service; }

    record Input(@NotBlank @Size(max=100) String displayName,
                 @NotBlank @Pattern(regexp="[+]?[0-9]{10,15}") String phone,
                 @Size(max=100) String city, Long version) {}
    record View(long accountId,String displayName,String phone,String city,Instant updatedAt,long version) {}

    static View view(Profile p) { return new View(p.id,p.displayName,p.phone,p.city,p.updatedAt,p.version); }

    @PutMapping("/internal/v1/profiles/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void provision(@PathVariable long id,@Valid @RequestBody Input body) { service.provision(id,body); }

    @GetMapping("/api/v1/profiles/me")
    View mine(@AuthenticationPrincipal Jwt jwt) { return view(service.get(service.verify(jwt))); }

    @PutMapping("/api/v1/profiles/me")
    View update(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Input body) {
        return view(service.save(service.get(service.verify(jwt)),body));
    }

    @GetMapping("/api/v1/admin/profiles/{id}")
    View admin(@PathVariable long id) { return view(service.get(id)); }
}

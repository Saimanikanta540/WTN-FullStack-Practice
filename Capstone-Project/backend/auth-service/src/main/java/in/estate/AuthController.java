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

import org.springframework.data.domain.*;

@RestController
@ApiResponse(responseCode="400",description="Validation failed")
@ApiResponse(responseCode="401",description="Authentication failed")
@ApiResponse(responseCode="403",description="Role denied")
@ApiResponse(responseCode="409",description="Duplicate or concurrent update")
@ApiResponse(responseCode="503",description="Profile service unavailable")
class AuthController {
    private final AuthService service;
    AuthController(AuthService service) { this.service=service; }

    record Registration(@NotBlank @Size(max=100) String name,
        @NotBlank @Email @Size(max=254) String email,
        @NotBlank @Pattern(regexp="[+]?[0-9]{10,15}") String phone,
        @NotBlank @Size(min=12,max=72) String password,
        @NotNull @Pattern(regexp="CUSTOMER|AGENT") String role) {}
    record Login(@NotBlank @Email String email,@NotBlank @Size(max=72) String password) {}
    record Change(@NotNull Boolean enabled) {}
    record View(Long id,String email,String role,boolean enabled,Instant createdAt,String profileStatus) {}
    record LoginResult(String accessToken,String tokenType,int expiresIn,View account) {}
    record Results(List<View> items,int page,int size,long totalElements,int totalPages) {}

    static View view(Account a) {
        return new View(a.id,a.email,a.role,a.enabled,a.createdAt,
            a.role.equals("ADMIN")?"NONE":a.pendingName==null?"READY":"PENDING");
    }

    @PostMapping("/api/v1/auth/register")
    @Operation(summary="Register customer or agent")
    @ApiResponse(responseCode="201",description="Profile ready",useReturnTypeSchema=true)
    @ApiResponse(responseCode="202",description="Profile pending, retry by login",useReturnTypeSchema=true)
    ResponseEntity<View> register(@Valid @RequestBody Registration r) {
        var a=service.create(r.email,r.password,r.role,r.name.strip(),r.phone);
        return ResponseEntity.status(service.provision(a)?201:202).body(view(a));
    }

    @PostMapping("/api/v1/auth/login")
    @Operation(summary="Sign in for ten minutes")
    LoginResult login(@Valid @RequestBody Login r) { return service.login(r.email,r.password); }

    @GetMapping("/api/v1/admin/accounts")
    @SecurityRequirement(name="bearer")
    Results list(@RequestParam(required=false) String role,@RequestParam(required=false) Boolean enabled,
                 @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        if(page<0 || size<1 || size>100 || (role!=null && !List.of("AGENT","CUSTOMER","ADMIN").contains(role)))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var data=service.accounts.findAll((root,query,cb)->cb.and(
            role==null?cb.conjunction():cb.equal(root.get("role"),role),
            enabled==null?cb.conjunction():cb.equal(root.get("enabled"),enabled)),
            PageRequest.of(page,size,Sort.by("createdAt","id").descending()));
        return new Results(data.stream().map(AuthController::view).toList(),page,size,data.getTotalElements(),data.getTotalPages());
    }

    @PatchMapping("/api/v1/admin/accounts/{id}")
    @SecurityRequirement(name="bearer")
    @ApiResponse(responseCode="404",description="Unknown account")
    View change(@PathVariable long id,@Valid @RequestBody Change change) {
        var a=service.accounts.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
        if(a.role.equals("ADMIN")) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        a.enabled=change.enabled;
        return view(service.accounts.saveAndFlush(a));
    }

    @GetMapping("/api/v1/admin/accounts/stats")
    @SecurityRequirement(name="bearer")
    Map<String,Long> stats() {
        var db=service.accounts;
        return Map.of("customers",db.countByRole("CUSTOMER"),"agents",db.countByRole("AGENT"),"disabled",db.countByEnabledFalse());
    }

    @GetMapping("/internal/v1/accounts/{id}")
    boolean enabled(@PathVariable long id) {
        return service.accounts.findById(id).map(a->a.enabled && a.pendingName==null).orElse(false);
    }
}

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

import java.nio.file.*;
import java.security.interfaces.RSAPublicKey;
import org.springframework.security.converter.RsaKeyConverters;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ApplicationArguments;
import org.springframework.core.env.Environment;
import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;

@Service
class AuthService implements ApplicationRunner {
    final Accounts accounts;
    private final Peer peer;
    private final Environment env;
    private final CircuitBreakerFactory<?,?> breakers;
    private final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();
    private final JwtEncoder encoder;

    AuthService(Accounts accounts, Peer peer, Environment env, CircuitBreakerFactory<?,?> breakers,
                RSAPublicKey key) throws Exception {
        this.accounts=accounts;
        this.peer=peer;
        this.env=env;
        this.breakers=breakers;
        try(var stream=Files.newInputStream(Path.of(env.getRequiredProperty("ESTATE_JWT_PRIVATE_KEY_PATH")))) {
            var privateKey=RsaKeyConverters.pkcs8().convert(stream);
            if(!privateKey.getModulus().equals(key.getModulus())) throw new IllegalStateException("Key mismatch");
            var rsa=new RSAKey.Builder(key).privateKey(privateKey).build();
            encoder=new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(rsa)));
        }
    }

    static String normalize(String email) { return email.strip().toLowerCase(Locale.ROOT); }

    Account create(String email,String password,String role,String name,String phone) {
        if(password.length()<12 || password.isBlank() || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Account account=new Account();
        account.email=normalize(email);
        account.passwordHash=bcrypt.encode(password);
        account.role=role;
        account.pendingName=name;
        account.pendingPhone=phone;
        return accounts.saveAndFlush(account);
    }

    // Save the pending fields before calling the peer. A lost response is safe to replay.
    boolean provision(Account a) {
        if(a.pendingName==null) return true;
        boolean ok=breakers.create("profiles").run(()->{
            peer.provision(a.id,env.getRequiredProperty("ESTATE_AUTH_SERVICE_CREDENTIAL"),
                Map.of("displayName",a.pendingName,"phone",a.pendingPhone));
            return true;
        },failure->false);
        if(ok) {
            a.pendingName=null;
            a.pendingPhone=null;
            accounts.saveAndFlush(a);
        }
        return ok;
    }

    AuthController.LoginResult login(String email,String password) {
        var a=accounts.findByEmail(normalize(email)).filter(x->x.enabled && bcrypt.matches(password,x.passwordHash))
            .orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if(!provision(a)) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        Instant now=Instant.now();
        var claims=JwtClaimsSet.builder().subject(a.id.toString()).claim("role",a.role)
            .issuer(env.getRequiredProperty("ESTATE_JWT_ISSUER"))
            .audience(List.of(env.getRequiredProperty("ESTATE_JWT_AUDIENCE")))
            .issuedAt(now).expiresAt(now.plusSeconds(600)).build();
        return new AuthController.LoginResult(encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue(),
            "Bearer",600,AuthController.view(a));
    }

    public void run(ApplicationArguments args) {
        if(!env.getProperty("ESTATE_ADMIN_BOOTSTRAP",Boolean.class,false) ||
           env.matchesProfiles("test")) return;
        String email=normalize(env.getRequiredProperty("ESTATE_ADMIN_EMAIL"));
        if(!email.matches("[^@\\s]+@[^@\\s]+") || email.length()>254) throw new IllegalStateException("Invalid admin email");
        var existing=accounts.findByEmail(email);
        if(existing.isEmpty()) create(email,env.getRequiredProperty("ESTATE_ADMIN_PASSWORD"),"ADMIN",null,null);
        else if(!existing.get().role.equals("ADMIN")) throw new IllegalStateException("Bootstrap conflict");
    }
}

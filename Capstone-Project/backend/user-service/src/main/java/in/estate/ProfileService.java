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

@org.springframework.stereotype.Service
class ProfileService {
    final Profiles profiles;
    private final Peer peer;
    private final CircuitBreakerFactory<?,?> breakers;
    private final String credential;

    ProfileService(Profiles profiles,Peer peer,CircuitBreakerFactory<?,?> breakers,
                   @Value("${ESTATE_USER_SERVICE_CREDENTIAL}") String credential) {
        this.profiles=profiles;
        this.peer=peer;
        this.breakers=breakers;
        this.credential=credential;
    }

    long verify(Jwt jwt) {
        long id=Long.parseLong(jwt.getSubject());
        boolean active=breakers.create("accounts").run(()->peer.enabled(id,credential),
            failure->{ throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE); });
        if(!active) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return id;
    }

    Profile get(long id) {
        return profiles.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    void provision(long id,ProfileController.Input input) {
        if(id<=0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if(profiles.existsById(id)) return;
        Profile profile=new Profile();
        profile.id=id;
        try { save(profile,input); }
        catch(org.springframework.dao.DataIntegrityViolationException conflict) {
            if(!profiles.existsById(id)) throw conflict;
        }
    }

    Profile save(Profile profile,ProfileController.Input input) {
        if(input.version()!=null && !input.version().equals(profile.version))
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        profile.displayName=input.displayName().strip();
        profile.phone=input.phone();
        profile.city=input.city();
        return profiles.saveAndFlush(profile);
    }
}

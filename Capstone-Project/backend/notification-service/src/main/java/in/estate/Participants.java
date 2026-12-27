package in.estate;

import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.oauth2.jwt.*;
import static org.springframework.http.HttpStatus.*;
import org.springframework.data.domain.*;

@FeignClient("auth-service")
interface Accounts {
    @GetMapping("/internal/v1/accounts/{id}")
    boolean enabled(@PathVariable("id") long id,@RequestHeader("X-Estate-Service") String secret);
}

@org.springframework.stereotype.Service
class Participants {
    private final Accounts accounts;

    private final CircuitBreakerFactory<?,?> breakers;
    private final String credential;

    Participants(Accounts accounts,CircuitBreakerFactory<?,?> breakers,
            @Value("${ESTATE_NOTIFICATION_SERVICE_CREDENTIAL}") String credential) {
        this.accounts=accounts;

        this.breakers=breakers;
        if(credential.isBlank() || credential.length()<32) throw new IllegalStateException("Invalid caller configuration");
        this.credential=credential;
    }

    long active(Jwt jwt){
        long id=Long.parseLong(jwt.getSubject());
        boolean enabled=breakers.create("accounts").run(()->accounts.enabled(id,credential),
            error->{throw new ResponseStatusException(SERVICE_UNAVAILABLE);});
        if(!enabled) throw new ResponseStatusException(FORBIDDEN);
        return id;
    }

}

record Results<T>(List<T> items,int page,int size,long totalElements,int totalPages){
    static Pageable paging(int page,int size){
        if(page<0 || size<1 || size>100 || (long)page*size>Integer.MAX_VALUE)
            throw new ResponseStatusException(BAD_REQUEST);
        return PageRequest.of(page,size,Sort.by("createdAt","id").descending());
    }
    static <T> Results<T> from(Page<T> data){
        return new Results<>(data.getContent(),data.getNumber(),data.getSize(),data.getTotalElements(),data.getTotalPages());
    }
}

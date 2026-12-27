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
record Listing(long id,long agentId,String status) {}

@FeignClient("property-service")
interface Listings {
    @GetMapping("/internal/v1/properties/{id}/availability")
    Listing find(@PathVariable("id") long id,@RequestHeader("X-Estate-Service") String secret);
}
@org.springframework.stereotype.Service
class Participants {
    private final Accounts accounts;
    private final Listings listings;
    private final CircuitBreakerFactory<?,?> breakers;
    private final String credential;

    Participants(Accounts accounts,Listings listings,CircuitBreakerFactory<?,?> breakers,
            @Value("${ESTATE_ENQUIRY_SERVICE_CREDENTIAL}") String credential) {
        this.accounts=accounts;
        this.listings=listings;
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

    long owner(long id){
        Listing p=breakers.create("properties").run(()->{
            try {return listings.find(id,credential);}
            catch(feign.FeignException.NotFound missing){return null;}
        },error->{throw new ResponseStatusException(SERVICE_UNAVAILABLE);});
        if(p==null) throw new ResponseStatusException(NOT_FOUND);
        if(!"AVAILABLE".equals(p.status())) throw new ResponseStatusException(CONFLICT);
        return p.agentId();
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

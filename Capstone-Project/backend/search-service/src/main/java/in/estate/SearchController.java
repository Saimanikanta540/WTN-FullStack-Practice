package in.estate;

import java.util.Map;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.beans.factory.annotation.Value;
import io.github.resilience4j.circuitbreaker.*;
import io.swagger.v3.oas.annotations.responses.ApiResponse;

@FeignClient("property-service")
interface Catalog {
    @GetMapping("/internal/v1/properties/search")
    Results<Summary> search(@RequestParam Map<String,String> filters,@RequestHeader("X-Estate-Service") String key);
}

@RestController
class SearchController {
    private final Catalog catalog;
    private final String credential;
    private final CircuitBreaker breaker;

    SearchController(Catalog catalog,CircuitBreakerRegistry registry,
                     @Value("${ESTATE_SEARCH_SERVICE_CREDENTIAL}") String credential) {
        this.catalog=catalog;
        this.credential=credential;
        breaker=registry.circuitBreaker("catalog");
        breaker.getEventPublisher().onStateTransition(e->
            System.getLogger("estate.search").log(System.Logger.Level.INFO,"Catalog "+e.getStateTransition()));
    }

    @GetMapping("/api/v1/search/properties")
    @ApiResponse(responseCode="200",description="Available listings",useReturnTypeSchema=true)
    @ApiResponse(responseCode="400",description="Invalid filter")
    @ApiResponse(responseCode="503",description="Catalog unavailable")
    Results<Summary> search(@Valid @org.springdoc.core.annotations.ParameterObject Filters filters,
                            @io.swagger.v3.oas.annotations.Parameter(hidden=true) @RequestParam Map<String,String> params) {
        filters.check();
        try {
            return breaker.executeSupplier(()->java.util.Objects.requireNonNull(catalog.search(params,credential)));
        } catch(RuntimeException ex) {
            throw new ResponseStatusException(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}

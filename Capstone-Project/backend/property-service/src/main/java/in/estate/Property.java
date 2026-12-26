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

import java.math.BigDecimal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import static org.springframework.http.HttpStatus.*;

@Entity
@Table(name="properties")
class Property {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
    long agentId;
    String title, description, propertyType, purpose, city, locality, address, moderationReason;
    String status="PENDING_APPROVAL";
    @Column(precision=15,scale=2) BigDecimal price;
    @Column(precision=12,scale=2) BigDecimal areaSqFt;
    Short bhk;
    Instant createdAt=Instant.now(), updatedAt=createdAt, dealCompletedAt;
    @Version Long version;

    void edit(ListingInput in) {
        boolean residential=Set.of("APARTMENT","VILLA","INDEPENDENT_HOUSE").contains(in.propertyType());
        if(residential!=(in.bhk()!=null)) throw new ResponseStatusException(BAD_REQUEST);
        title=in.title().strip();
        description=in.description().strip();
        propertyType=in.propertyType();
        purpose=in.purpose();
        price=in.price();
        areaSqFt=in.areaSqFt();
        bhk=in.bhk();
        city=in.city().strip();
        locality=in.locality().strip();
        address=in.address().strip();
        resubmit();
    }

    void resubmit() {
        if(!Set.of("PENDING_APPROVAL","AVAILABLE","REJECTED").contains(status))
            throw new ResponseStatusException(CONFLICT);
        status="PENDING_APPROVAL";
        moderationReason=null;
        updatedAt=Instant.now();
    }
}

record ListingInput(@NotBlank @Size(max=150) String title,@NotBlank @Size(max=15000) String description,
    @NotNull @Pattern(regexp="APARTMENT|VILLA|INDEPENDENT_HOUSE|COMMERCIAL|PLOT") String propertyType,
    @NotNull @Pattern(regexp="RENT|SALE") String purpose,
    @NotNull @Positive @Digits(integer=13,fraction=2) BigDecimal price,@Positive Short bhk,
    @NotNull @Positive @Digits(integer=10,fraction=2) BigDecimal areaSqFt,
    @NotBlank @Size(max=100) String city,@NotBlank @Size(max=100) String locality,
    @NotBlank @Size(max=255) String address) {}

@Entity
@Table(name="property_images")
class Photo {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
    long propertyId;
    String storageKey, contentType;
    int sizeBytes;
    byte position;
    Instant createdAt=Instant.now();

    ImageView view() {
        return new ImageView(id,"/api/v1/properties/"+propertyId+"/images/"+id,contentType,sizeBytes,position);
    }
}

record ImageView(long id,String url,String contentType,int sizeBytes,int position) {}

interface Properties extends JpaRepository<Property,Long>,org.springframework.data.jpa.repository.JpaSpecificationExecutor<Property> {
    @org.springframework.data.jpa.repository.Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Property> findLockedById(Long id);
    long countByStatus(String status);
}

interface Photos extends JpaRepository<Photo,Long> {
    List<Photo> findByPropertyIdOrderByPosition(long id);
    Optional<Photo> findByPropertyIdAndId(long propertyId,long id);
}

@FeignClient("auth-service")
interface Access {
    @GetMapping("/internal/v1/accounts/{id}")
    boolean enabled(@PathVariable("id") long id,@RequestHeader("X-Estate-Service") String secret);
}

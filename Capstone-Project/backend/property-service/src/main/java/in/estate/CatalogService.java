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

import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.json.JsonMapper;

record Listing(long id,long agentId,String title,String description,String propertyType,String purpose,
               String price,Short bhk,BigDecimal areaSqFt,String city,String locality,String address,
               String status,String moderationReason,Instant createdAt,Instant updatedAt,Instant dealCompletedAt,
               long version,List<ImageView> images) {}

@org.springframework.stereotype.Service
@Transactional
class CatalogService {
    private final Properties db;
    final Photos photos;
    private final JdbcTemplate jdbc;
    private final Access access;
    private final CircuitBreakerFactory<?,?> breakers;
    private final String secret;

    CatalogService(Properties db,Photos photos,JdbcTemplate jdbc,Access access,CircuitBreakerFactory<?,?> breakers,
                   @Value("${ESTATE_PROPERTY_SERVICE_CREDENTIAL}") String secret) {
        this.db=db;
        this.photos=photos;
        this.jdbc=jdbc;
        this.access=access;
        this.breakers=breakers;
        this.secret=secret;
    }

    long active(Jwt jwt) {
        long id=Long.parseLong(jwt.getSubject());
        boolean enabled=breakers.create("accounts").run(()->access.enabled(id,secret),
            failure->{throw new ResponseStatusException(SERVICE_UNAVAILABLE);});
        if(!enabled) throw new ResponseStatusException(FORBIDDEN);
        return id;
    }

    Property writable(long id,Jwt jwt,String expected,boolean admin) {
        long caller=active(jwt);
        var p=db.findLockedById(id).orElseThrow(()->new ResponseStatusException(NOT_FOUND));
        if(admin?!isAdmin(jwt):p.agentId!=caller) throw new ResponseStatusException(FORBIDDEN);
        if(expected==null) throw new ResponseStatusException(PRECONDITION_REQUIRED);
        if(!expected.equals(p.version.toString()) && !expected.equals("\""+p.version+"\""))
            throw new ResponseStatusException(PRECONDITION_FAILED);
        return p;
    }

    boolean isAdmin(Jwt jwt){return jwt!=null && "ADMIN".equals(jwt.getClaimAsString("role"));}

    Property lookup(long id) {
        return db.findById(id).orElseThrow(()->new ResponseStatusException(NOT_FOUND));
    }

    Property visible(long id,Jwt jwt) {
        var p=db.findById(id).orElseThrow(()->new ResponseStatusException(NOT_FOUND));
        if(!p.status.equals("AVAILABLE") && !isAdmin(jwt) && (jwt==null || !jwt.getSubject().equals(""+p.agentId)))
            throw new ResponseStatusException(NOT_FOUND);
        return p;
    }

    Listing view(Property p) {
        var images=photos.findByPropertyIdOrderByPosition(p.id).stream().map(Photo::view).toList();
        return new Listing(p.id,p.agentId,p.title,p.description,p.propertyType,p.purpose,p.price.toPlainString(),
            p.bhk,p.areaSqFt,p.city,p.locality,p.address,p.status,p.moderationReason,p.createdAt,p.updatedAt,
            p.dealCompletedAt,p.version,images);
    }

    Listing save(Property p){return view(db.saveAndFlush(p));}

    Listing moderate(Property p,String decision,String reason) {
        boolean remove="REMOVE".equals(decision);
        if(!p.status.equals(remove?"AVAILABLE":"PENDING_APPROVAL")) throw new ResponseStatusException(CONFLICT);
        if(!"APPROVE".equals(decision) && (reason==null || reason.isBlank())) throw new ResponseStatusException(BAD_REQUEST);
        p.status=switch(decision) {
            case "APPROVE" -> "AVAILABLE";
            case "REJECT" -> "REJECTED";
            case "REMOVE" -> "INACTIVE";
            default -> throw new ResponseStatusException(BAD_REQUEST);
        };
        p.updatedAt=Instant.now();
        p.moderationReason=p.status.equals("AVAILABLE")?null:reason;
        if(!remove) {
            String event=UUID.randomUUID().toString();
            var envelope=Map.of("eventId",event,"eventType",decision.equals("APPROVE")?"PropertyApproved":"PropertyRejected",
                "schemaVersion",1,"timestamp",p.updatedAt.toString(),"entityId",p.id,"recipientUserId",p.agentId,
                "payload",Map.of("status",p.status));
            jdbc.update("""
                INSERT INTO event_outbox(event_id,topic,entity_id,envelope,state,attempts,created_at,next_attempt_at)
                VALUES (?, 'estate.property.v1', ?, ?, 'PENDING', 0, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))
                """,event,p.id,JsonMapper.builder().build().writeValueAsString(envelope));
        }
        return save(p);
    }

    Listing complete(Property p,String status) {
        if(!p.status.equals("AVAILABLE") || !status.equals(p.purpose.equals("SALE")?"SOLD":"RENTED"))
            throw new ResponseStatusException(CONFLICT);
        p.status=status;
        p.updatedAt=p.dealCompletedAt=Instant.now();
        return save(p);
    }

    @Transactional(readOnly=true)
    Map<String,Object> stats() {
        var counts=new TreeMap<String,Long>();
        for(String status:List.of("AVAILABLE","REJECTED","INACTIVE","PENDING_APPROVAL","SOLD","RENTED"))
            counts.put(status,db.countByStatus(status));
        return Map.of("total",db.count(),"byStatus",counts);
    }

    Results<Listing> list(Long owner,String status,int page,int size) {
        if(page<0 || size<1 || size>100 || (long)page*size>Integer.MAX_VALUE ||
            status!=null && !Set.of("PENDING_APPROVAL","AVAILABLE","INACTIVE","SOLD","RENTED","REJECTED").contains(status))
            throw new ResponseStatusException(BAD_REQUEST);
        Specification<Property> spec=(root,q,cb)->cb.and(
            owner==null?cb.conjunction():cb.equal(root.get("agentId"),owner),
            status==null?cb.conjunction():cb.equal(root.get("status"),status));
        var rows=db.findAll(spec,PageRequest.of(page,size,Sort.by("createdAt","id").descending()));
        return new Results<>(rows.stream().map(this::view).toList(),page,size,rows.getTotalElements(),rows.getTotalPages());
    }

    Results<Summary> search(Filters f) {
        f.check();
        Specification<Property> spec=(r,q,b)->{
            var predicates=new ArrayList<jakarta.persistence.criteria.Predicate>();
            predicates.add(b.equal(r.get("status"),"AVAILABLE"));
            if(f.keyword()!=null){
                String word=f.keyword().strip().toLowerCase(Locale.ROOT);
                predicates.add(b.or(b.gt(b.locate(b.lower(r.get("title")),word),0),
                    b.gt(b.locate(b.lower(r.get("description")),word),0)));
            }
            if(f.city()!=null) predicates.add(b.equal(r.get("city"),f.city().strip()));
            if(f.locality()!=null) predicates.add(b.equal(r.get("locality"),f.locality().strip()));
            if(f.propertyType()!=null) predicates.add(b.equal(r.get("propertyType"),f.propertyType()));
            if(f.purpose()!=null) predicates.add(b.equal(r.get("purpose"),f.purpose()));
            if(f.bhk()!=null) predicates.add(b.equal(r.get("bhk"),f.bhk()));
            if(f.minPrice()!=null) predicates.add(b.ge(r.get("price"),f.minPrice()));
            if(f.maxPrice()!=null) predicates.add(b.le(r.get("price"),f.maxPrice()));
            if(f.minArea()!=null) predicates.add(b.ge(r.get("areaSqFt"),f.minArea()));
            if(f.maxArea()!=null) predicates.add(b.le(r.get("areaSqFt"),f.maxArea()));
            return b.and(predicates.toArray(jakarta.persistence.criteria.Predicate[]::new));
        };
        String[] order=Objects.requireNonNullElse(f.sort(),"createdAt,desc").split(",");
        var rows=db.findAll(spec,PageRequest.of(f.number(),f.limit(),Sort.by(Sort.Direction.fromString(order[1]),order[0],"id")));
        return new Results<>(rows.stream().map(p->new Summary(p.id,p.title,p.propertyType,p.purpose,p.price.toPlainString(),
            p.bhk,p.areaSqFt,p.city,p.locality,photos.findByPropertyIdOrderByPosition(p.id).stream().findFirst()
                .map(x->x.view().url()).orElse(null))).toList(),f.number(),f.limit(),rows.getTotalElements(),rows.getTotalPages());
    }
}

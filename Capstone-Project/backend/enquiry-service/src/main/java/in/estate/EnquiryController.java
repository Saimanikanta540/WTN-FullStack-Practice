package in.estate;

import java.time.Instant;
import java.util.*;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.oauth2.jwt.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import static org.springframework.http.HttpStatus.*;
import org.springframework.data.domain.*;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.json.JsonMapper;

enum Status { OPEN, RESPONDED, CLOSED }

@Entity
@Table(name="enquiries")
class Enquiry {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    public Long id;
    public long propertyId,customerId,agentId;
    @Enumerated(EnumType.STRING)
    public Status status;
    public Instant createdAt,updatedAt;
    public String response;
    public Instant respondedAt;
    public String message;
    @Version public Long version;
}

interface Records extends JpaRepository<Enquiry,Long> {
    Page<Enquiry> findByCustomerId(long id,Pageable page);
    Page<Enquiry> findByAgentId(long id,Pageable page);
    Page<Enquiry> findByCustomerIdAndStatus(long id,Status status,Pageable page);
    Page<Enquiry> findByAgentIdAndStatus(long id,Status status,Pageable page);
}

@RestController
@Transactional
@SecurityRequirement(name="bearer")
@ApiResponse(responseCode="400",description="Invalid fields or pagination")
@ApiResponse(responseCode="401",description="Missing or invalid bearer token")
@ApiResponse(responseCode="403",description="Disabled account or wrong role")
@ApiResponse(responseCode="404",description="Missing or hidden resource")
@ApiResponse(responseCode="409",description="Invalid transition or concurrent change")
@ApiResponse(responseCode="503",description="Dependency unavailable")
@ApiResponse(responseCode="200",description="Successful operation")
@RequestMapping("/api/v1/enquiries")
class EnquiryController {
    private final Records records;
    private final Participants people;
    private final JdbcTemplate db;
    private final JsonMapper json;

    EnquiryController(Records records,Participants people,JdbcTemplate db,JsonMapper json){
        this.records=records;
        this.people=people;
        this.db=db;
        this.json=json;
    }

    private boolean customer(Jwt jwt){
        return "CUSTOMER".equals(jwt.getClaimAsString("role"));
    }

    private void require(Jwt jwt,String role){
        if(!role.equals(jwt.getClaimAsString("role"))) throw new ResponseStatusException(FORBIDDEN);
    }

    @GetMapping
    @Operation(summary="Own enquiries, newest first, zero-based pages of 1 to 100")
    Results<Enquiry> list(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) Status status,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size){
        var p=Results.paging(page,size);
        long id=people.active(jwt);
        if(customer(jwt)) return Results.from(status==null?records.findByCustomerId(id,p):
            records.findByCustomerIdAndStatus(id,status,p));
        return Results.from(status==null?records.findByAgentId(id,p):records.findByAgentIdAndStatus(id,status,p));
    }

    @GetMapping("/{id}")
    Enquiry detail(@AuthenticationPrincipal Jwt jwt,@PathVariable long id){
        long user=people.active(jwt);
        return records.findById(id).filter(r->user==(customer(jwt)?r.customerId:r.agentId))
            .orElseThrow(()->new ResponseStatusException(NOT_FOUND));
    }

    record Create(@Positive long propertyId,@NotBlank @Size(max=1000) String message){}

    @PostMapping
    @Operation(summary="Customer only. Available property")
    @ApiResponse(responseCode="201",description="Created")
    ResponseEntity<Enquiry> create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Create input){
        require(jwt,"CUSTOMER");
        var r=new Enquiry();
        r.customerId=people.active(jwt);
        r.propertyId=input.propertyId();
        r.agentId=people.owner(r.propertyId);
        r.createdAt=Instant.now();
        r.message=input.message();
        r.status=Status.OPEN;
        save(r,"EnquiryCreated",r.agentId);
        return ResponseEntity.created(java.net.URI.create("/api/v1/enquiries/"+r.id)).body(r);
    }

    private Enquiry save(Enquiry r,String type,long recipient){
        r.updatedAt=Instant.now();
        records.saveAndFlush(r);
        String eventId=UUID.randomUUID().toString();
        var envelope=Map.of("eventId",eventId,"eventType",type,"entityId",r.id,
            "timestamp",r.updatedAt.toString(),"schemaVersion",1,"recipientUserId",recipient,
            "payload",Map.of("propertyId",r.propertyId));
        db.update("""
            INSERT INTO event_outbox(event_id,topic,entity_id,envelope,state,attempts,next_attempt_at,created_at)
            VALUES(?,'estate.enquiry.v1',?,?,'PENDING',0,UTC_TIMESTAMP(6),UTC_TIMESTAMP(6))
            """,eventId,r.id,json.writeValueAsString(envelope));
        return r;
    }

    record Reply(@NotBlank @Size(max=1000) String response){}

    @PatchMapping("/{id}/response")
    @Operation(summary="Assigned agent responds once to an OPEN enquiry")
    Enquiry respond(@AuthenticationPrincipal Jwt jwt,@PathVariable long id,@Valid @RequestBody Reply input){
        require(jwt,"AGENT");
        var r=detail(jwt,id);
        if(r.status!=Status.OPEN) throw new ResponseStatusException(CONFLICT);
        r.response=input.response();
        r.respondedAt=Instant.now();
        r.status=Status.RESPONDED;
        return save(r,"EnquiryResponded",r.customerId);
    }

    @PatchMapping("/{id}/close")
    @Operation(summary="Customer closes an OPEN or RESPONDED enquiry")
    Enquiry close(@AuthenticationPrincipal Jwt jwt,@PathVariable long id){
        require(jwt,"CUSTOMER");
        var r=detail(jwt,id);
        if(r.status==Status.CLOSED) throw new ResponseStatusException(CONFLICT);
        r.status=Status.CLOSED;
        r.updatedAt=Instant.now();
        return records.saveAndFlush(r);
    }
}

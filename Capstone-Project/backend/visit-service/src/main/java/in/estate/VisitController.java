package in.estate;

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
import java.time.*;
import tools.jackson.databind.json.JsonMapper;

enum Status { REQUESTED, CONFIRMED, REJECTED, CANCELLED, COMPLETED }

@Entity
@Table(name="site_visits")
class Visit {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    public Long id;
    public long propertyId,customerId,agentId;
    @Enumerated(EnumType.STRING)
    public Status status;
    public Instant createdAt,updatedAt;
    public String response;
    public Instant startsAt;
    public String notes;
    @Version public Long version;
}

interface Records extends JpaRepository<Visit,Long> {
    Page<Visit> findByCustomerId(long id,Pageable page);
    Page<Visit> findByAgentId(long id,Pageable page);
    Page<Visit> findByCustomerIdAndStatus(long id,Status status,Pageable page);
    Page<Visit> findByAgentIdAndStatus(long id,Status status,Pageable page);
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
@RequestMapping("/api/v1/visits")
class VisitController {
    private final Records records;
    private final Participants people;
    private final JdbcTemplate db;
    private final JsonMapper json;

    VisitController(Records records,Participants people,JdbcTemplate db,JsonMapper json){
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
    @Operation(summary="Own visits, newest first, zero-based pages of 1 to 100")
    Results<Visit> list(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) Status status,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size){
        var p=Results.paging(page,size);
        long id=people.active(jwt);
        if(customer(jwt)) return Results.from(status==null?records.findByCustomerId(id,p):
            records.findByCustomerIdAndStatus(id,status,p));
        return Results.from(status==null?records.findByAgentId(id,p):records.findByAgentIdAndStatus(id,status,p));
    }

    @GetMapping("/{id}")
    Visit detail(@AuthenticationPrincipal Jwt jwt,@PathVariable long id){
        long user=people.active(jwt);
        return records.findById(id).filter(r->user==(customer(jwt)?r.customerId:r.agentId))
            .orElseThrow(()->new ResponseStatusException(NOT_FOUND));
    }

    record Create(@Positive long propertyId,@NotNull OffsetDateTime startsAt,@Size(max=1000) String notes){}

    @PostMapping
    @Operation(summary="Customer only. Available property, future half-hour boundary in Asia/Kolkata")
    @ApiResponse(responseCode="201",description="Created")
    ResponseEntity<Visit> create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Create input){
        require(jwt,"CUSTOMER");
        var r=new Visit();
        r.customerId=people.active(jwt);
        r.propertyId=input.propertyId();
        r.agentId=people.owner(r.propertyId);
        r.createdAt=Instant.now();
        r.startsAt=input.startsAt().toInstant();
        checkSlot(r.startsAt,r.createdAt);
        r.notes=input.notes();
        r.status=Status.REQUESTED;
        save(r,"VisitRequested",r.agentId);
        return ResponseEntity.created(java.net.URI.create("/api/v1/visits/"+r.id)).body(r);
    }

    private Visit save(Visit r,String type,long recipient){
        r.updatedAt=Instant.now();
        records.saveAndFlush(r);
        String eventId=UUID.randomUUID().toString();
        var envelope=Map.of("eventId",eventId,"eventType",type,"entityId",r.id,
            "timestamp",r.updatedAt.toString(),"schemaVersion",1,"recipientUserId",recipient,
            "payload",Map.of("propertyId",r.propertyId, "startsAt",r.startsAt.toString()));
        db.update("""
            INSERT INTO event_outbox(event_id,topic,entity_id,envelope,state,attempts,next_attempt_at,created_at)
            VALUES(?,'estate.visit.v1',?,?,'PENDING',0,UTC_TIMESTAMP(6),UTC_TIMESTAMP(6))
            """,eventId,r.id,json.writeValueAsString(envelope));
        return r;
    }

    static void checkSlot(Instant start,Instant now){
        var time=start.atZone(ZoneId.of("Asia/Kolkata"));
        if(!start.isAfter(now) || time.getMinute()%30!=0 || time.getSecond()!=0 || time.getNano()!=0)
            throw new ResponseStatusException(BAD_REQUEST);
    }

    record Change(@NotNull Status status,@Size(max=1000) String response){}

    @PatchMapping("/{id}/status")
    @Operation(summary="Agent confirms or rejects requests and completes after 30 minutes. Customer cancels future requests or confirmations.")
    Visit change(@AuthenticationPrincipal Jwt jwt,@PathVariable long id,@Valid @RequestBody Change input){
        boolean cancel=input.status()==Status.CANCELLED;
        require(jwt,cancel?"CUSTOMER":"AGENT");
        Visit r=detail(jwt,id);
        if(cancel && input.response()!=null) throw new ResponseStatusException(BAD_REQUEST);
        if(input.status()==Status.CONFIRMED && r.status==Status.REQUESTED && people.owner(r.propertyId)!=r.agentId)
            throw new ResponseStatusException(CONFLICT);
        String event=transition(r,input.status(),Instant.now());
        if(input.response()!=null) r.response=input.response();
        r.status=input.status();
        return save(r,event,cancel?r.agentId:r.customerId);
    }

    static String transition(Visit r,Status next,Instant now){
        boolean future=r.startsAt.isAfter(now);
        boolean requested=r.status==Status.REQUESTED;
        boolean confirmed=r.status==Status.CONFIRMED;
        if(next==Status.CONFIRMED && requested && future) return "VisitConfirmed";
        if(next==Status.REJECTED && requested) return "VisitRejected";
        if(next==Status.CANCELLED && future && (requested || confirmed)) return "VisitCancelled";
        if(next==Status.COMPLETED && confirmed && !now.isBefore(r.startsAt.plusSeconds(1800))) return "VisitCompleted";
        throw new ResponseStatusException(CONFLICT);
    }
}

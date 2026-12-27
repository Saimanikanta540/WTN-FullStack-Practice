package in.estate;

import java.time.Instant;
import java.util.*;
import jakarta.persistence.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.repository.JpaRepository;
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

@Entity
@Table(name="notifications")
class Notification {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    public Long id;
    @Column(columnDefinition="char(36)")
    String eventId;
    long recipientUserId;
    public long entityId;
    public String eventType,title,message;
    public Instant occurredAt,createdAt,readAt;
}

interface Notifications extends JpaRepository<Notification,Long>{
    Page<Notification> findByRecipientUserId(long user,Pageable page);
    Page<Notification> findByRecipientUserIdAndReadAtIsNull(long user,Pageable page);
    Page<Notification> findByRecipientUserIdAndReadAtIsNotNull(long user,Pageable page);
    long countByRecipientUserIdAndReadAtIsNull(long user);
    Optional<Notification> findByEventId(String id);
    @org.springframework.data.jpa.repository.Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Notification> findByIdAndRecipientUserId(long id,long user);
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
@RequestMapping("/api/v1/notifications")
class Inbox {
    private final Participants people;
    private final Notifications rows;

    Inbox(Participants people,Notifications rows){
        this.people=people;
        this.rows=rows;
    }

    @GetMapping
    @Operation(summary="Own inbox, newest first. Omit unread for all. Pages start at 0 with size 1 to 100.")
    Results<Notification> list(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) Boolean unread,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size){
        var p=Results.paging(page,size);
        long user=people.active(jwt);
        if(unread==null) return Results.from(rows.findByRecipientUserId(user,p));
        return Results.from(unread?rows.findByRecipientUserIdAndReadAtIsNull(user,p):
            rows.findByRecipientUserIdAndReadAtIsNotNull(user,p));
    }

    record Count(long count){}

    @GetMapping("/unread-count")
    Count count(@AuthenticationPrincipal Jwt jwt){
        return new Count(rows.countByRecipientUserIdAndReadAtIsNull(people.active(jwt)));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary="Mark one notification read, preserving the first read time")
    Notification read(@AuthenticationPrincipal Jwt jwt,@PathVariable long id){
        var n=rows.findByIdAndRecipientUserId(id,people.active(jwt))
            .orElseThrow(()->new ResponseStatusException(NOT_FOUND));
        if(n.readAt==null) n.readAt=Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS);
        return n;
    }
}

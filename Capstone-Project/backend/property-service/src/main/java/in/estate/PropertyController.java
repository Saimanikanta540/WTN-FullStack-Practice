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

import org.springframework.web.multipart.MultipartFile;

@RestController
@Transactional
@ApiResponse(responseCode="400",description="Invalid fields")
@ApiResponse(responseCode="401",description="Authentication required")
@ApiResponse(responseCode="403",description="Wrong role or owner")
@ApiResponse(responseCode="404",description="Missing or private listing or image")
@ApiResponse(responseCode="409",description="Invalid transition or limit")
@ApiResponse(responseCode="412",description="Stale listing")
@ApiResponse(responseCode="428",description="If-Match required")
@ApiResponse(responseCode="503",description="Account verification unavailable")
class PropertyController {
    private final CatalogService catalog;
    private final ImageStore images;
    PropertyController(CatalogService catalog,ImageStore images) {
        this.catalog=catalog;
        this.images=images;
    }

    static final String BASE="/api/v1/properties", ITEM=BASE+"/{id}", ADMIN="/api/v1/admin/properties";
    record Decision(@NotNull @Pattern(regexp="APPROVE|REJECT|REMOVE") String decision,@Size(max=500) String reason) {}
    record Deal(@NotNull @Pattern(regexp="SOLD|RENTED") String status) {}

    @PostMapping(BASE)
    @SecurityRequirement(name="bearer")
    @ResponseStatus(CREATED)
    Listing create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ListingInput body) {
        Property p=new Property();
        p.agentId=catalog.active(jwt);
        p.edit(body);
        return catalog.save(p);
    }

    @GetMapping(ITEM)
    Listing get(@PathVariable long id,@AuthenticationPrincipal Jwt jwt) {
        return catalog.view(catalog.visible(id,jwt));
    }

    @GetMapping(BASE+"/mine")
    @SecurityRequirement(name="bearer")
    Results<Listing> mine(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String status,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        return catalog.list(Long.valueOf(jwt.getSubject()),status,page,size);
    }

    @PutMapping(ITEM)
    @SecurityRequirement(name="bearer")
    Listing edit(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ListingInput body,
                 @RequestHeader(value="If-Match",required=false) String version) {
        var p=catalog.writable(id,jwt,version,false);
        p.edit(body);
        return catalog.save(p);
    }

    @DeleteMapping(ITEM)
    @SecurityRequirement(name="bearer")
    @ResponseStatus(NO_CONTENT)
    void withdraw(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,
                  @RequestHeader(value="If-Match",required=false) String version) {
        var p=catalog.writable(id,jwt,version,false);
        p.resubmit();
        p.status="INACTIVE";
    }

    @PatchMapping(ITEM+"/deal")
    @SecurityRequirement(name="bearer")
    Listing deal(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Deal body,
                 @RequestHeader(value="If-Match",required=false) String version) {
        return catalog.complete(catalog.writable(id,jwt,version,false),body.status());
    }

    @GetMapping(ADMIN)
    @SecurityRequirement(name="bearer")
    Results<Listing> list(@RequestParam(required=false) String status,@RequestParam(defaultValue="0") int page,
                         @RequestParam(defaultValue="20") int size) {
        return catalog.list(null,status,page,size);
    }

    @PatchMapping(ADMIN+"/{id}/moderation")
    @SecurityRequirement(name="bearer")
    Listing review(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Decision body,
                   @RequestHeader(value="If-Match",required=false) String version) {
        return catalog.moderate(catalog.writable(id,jwt,version,true),body.decision(),body.reason());
    }

    @GetMapping(ADMIN+"/stats")
    @SecurityRequirement(name="bearer")
    Map<String,Object> stats() {
        return catalog.stats();
    }

    @PostMapping(value=ITEM+"/images",consumes="multipart/form-data")
    @SecurityRequirement(name="bearer")
    @ApiResponse(responseCode="413",description="Image too large")
    @ApiResponse(responseCode="415",description="Invalid or unsupported image")
    @ResponseStatus(CREATED)
    List<ImageView> upload(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@RequestPart("files") MultipartFile[] files,
                           @RequestHeader(value="If-Match",required=false) String version) {
        return images.upload(catalog.writable(id,jwt,version,false),files);
    }

    @GetMapping(ITEM+"/images/{imageId}")
    ResponseEntity<byte[]> download(@PathVariable long id,@PathVariable long imageId,@AuthenticationPrincipal Jwt jwt) {
        catalog.visible(id,jwt);
        return images.read(id,imageId);
    }

    @DeleteMapping(ITEM+"/images/{imageId}")
    @ResponseStatus(NO_CONTENT)
    @SecurityRequirement(name="bearer")
    void delete(@PathVariable long id,@PathVariable long imageId,@AuthenticationPrincipal Jwt jwt,
                @RequestHeader(value="If-Match",required=false) String version) {
        images.remove(catalog.writable(id,jwt,version,false),imageId);
    }

    @GetMapping("/internal/v1/properties/{id}/availability")
    Map<String,Object> availability(@PathVariable long id) {
        var p=catalog.lookup(id);
        return Map.of("id",p.id,"agentId",p.agentId,"status",p.status);
    }

    @GetMapping("/internal/v1/properties/search")
    Results<Summary> search(@Valid @ModelAttribute Filters filters) { return catalog.search(filters); }
}

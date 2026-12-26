package in.estate;

import java.math.BigDecimal;
import java.util.List;
import jakarta.validation.constraints.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

record Filters(@Size(max=150) String keyword,@Size(max=100) String city,@Size(max=100) String locality,
    @Pattern(regexp="APARTMENT|VILLA|INDEPENDENT_HOUSE|COMMERCIAL|PLOT") String propertyType,
    @Pattern(regexp="SALE|RENT") String purpose,@Positive Short bhk,
    @PositiveOrZero @Digits(integer=13,fraction=2) BigDecimal minPrice,
    @PositiveOrZero @Digits(integer=13,fraction=2) BigDecimal maxPrice,
    @PositiveOrZero @Digits(integer=10,fraction=2) BigDecimal minArea,
    @PositiveOrZero @Digits(integer=10,fraction=2) BigDecimal maxArea,
    @Min(0) Integer page,@Min(1) @Max(100) Integer size,
    @Pattern(regexp="price,asc|price,desc|createdAt,desc") String sort) {
    void check() {
        if(minPrice!=null && maxPrice!=null && minPrice.compareTo(maxPrice)>0 ||
           minArea!=null && maxArea!=null && minArea.compareTo(maxArea)>0 ||
           (long)number()*limit()>Integer.MAX_VALUE) throw new ResponseStatusException(BAD_REQUEST);
    }
    int number(){return page==null?0:page;}
    int limit(){return size==null?20:size;}
}

record Summary(long id,String title,String propertyType,String purpose,String price,Short bhk,
               BigDecimal areaSqFt,String city,String locality,String coverImageUrl) {}
record Results<T>(List<T> items,int page,int size,long totalElements,int totalPages) {}

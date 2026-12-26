package in.estate;

import java.util.*;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.multipart.MultipartFile;

@ActiveProfiles("test")
@SpringBootTest(properties={"spring.cloud.discovery.enabled=false",
    "ESTATE_UPLOAD_DIR=${user.dir}/../../runtime/test-uploads"})
class CatalogIntegrationTest {
    @MockitoBean Access access;
    @Autowired PropertyController api;
    @Autowired CatalogService catalog;
    @Autowired JdbcTemplate sql;
    @Autowired org.springframework.transaction.support.TransactionTemplate transactions;
    Jwt agent=token("AGENT","41"),admin=token("ADMIN","42");
    String keyword="Test"+UUID.randomUUID();

    Jwt token(String role,String id){
        return Jwt.withTokenValue("fixture").header("alg","RS256").subject(id).claim("role",role).build();
    }
    ListingInput input(String purpose) {
        return new ListingInput(keyword,"Example","APARTMENT",purpose,BigDecimal.valueOf(5000),
            (short)2,BigDecimal.valueOf(900),"Vijayawada","Central","Test street");
    }
    @BeforeEach void enabled(){when(access.enabled(anyLong(),anyString())).thenReturn(true);}
    void fails(int code,org.junit.jupiter.api.function.Executable op) {
        assertEquals(code,assertThrows(ResponseStatusException.class,op).getStatusCode().value());
    }
    Results<Summary> search(){
        return catalog.search(new Filters(keyword,"vijayawada","Central","APARTMENT",null,(short)2,
            BigDecimal.ONE,BigDecimal.valueOf(5000),BigDecimal.ONE,null,0,5,"price,asc"));
    }
    @Test void moderationAndEvents(){
        long id=api.create(agent,input("SALE")).id();
        assertEquals("PENDING_APPROVAL",api.get(id,agent).status());
        fails(404,()->api.get(id,null));
        fails(403,()->api.edit(id,token("AGENT","43"),input("SALE"),"0"));
        fails(412,()->api.edit(id,agent,input("SALE"),"7"));
        assertEquals(0,search().totalElements());
        api.review(id,admin,new PropertyController.Decision("REJECT","Correct title"),"0");
        api.edit(id,agent,input("SALE"),"1");
        api.review(id,admin,new PropertyController.Decision("APPROVE",null),"2");
        assertEquals("AVAILABLE",api.get(id,null).status());
        assertEquals(id,search().items().getFirst().id());
        assertEquals(2,sql.queryForObject("select count(*) from event_outbox where entity_id=? and state='PENDING'",Integer.class,id));
        assertEquals("PENDING_APPROVAL",api.edit(id,agent,input("SALE"),"3").status());
    }
    @Test void moderationAndEventRollBackTogether(){
        long id=api.create(agent,input("SALE")).id();
        String count="select count(*) from event_outbox where entity_id=?";
        transactions.executeWithoutResult(tx->{
            api.review(id,admin,new PropertyController.Decision("APPROVE",null),"0");
            assertEquals(1,sql.queryForObject(count,Integer.class,id));
            assertEquals("AVAILABLE",api.get(id,agent).status());
            tx.setRollbackOnly();
        });
        assertEquals(0,sql.queryForObject(count,Integer.class,id));
        assertEquals("PENDING_APPROVAL",api.get(id,agent).status());
    }
    @Test void statsCountEveryStatus(){
        var result=api.stats();
        var counts=(Map<?,?>)result.get("byStatus");
        assertEquals(6,counts.size());
        assertEquals(result.get("total"),counts.values().stream().mapToLong(v->(Long)v).sum());
    }
    @Test void dealRules(){
        for(String purpose:List.of("SALE","RENT")){
            long id=api.create(agent,input(purpose)).id();
            api.review(id,admin,new PropertyController.Decision("APPROVE",null),"0");
            String target=purpose.equals("SALE")?"SOLD":"RENTED";
            fails(409,()->api.deal(id,agent,new PropertyController.Deal(target.equals("SOLD")?"RENTED":"SOLD"),"1"));
            assertEquals(target,api.deal(id,agent,new PropertyController.Deal(target),"1").status());
            fails(404,()->api.get(id,null));
            assertTrue(search().items().isEmpty());
        }
    }
    @Test void images() throws Exception {
        long id=api.create(agent,input("RENT")).id();
        var file=ImageStoreTest.sample("webp");
        var views=api.upload(id,agent,new MultipartFile[]{file,file,file,file,file},"0");
        long key=views.getFirst().id();
        fails(404,()->api.download(id,key,null));
        assertArrayEquals(file.getBytes(),api.download(id,key,admin).getBody());
        fails(409,()->api.upload(id,agent,new MultipartFile[]{file},"1"));
        for(int i=0;i<5;i++)api.delete(id,views.get(i).id(),agent,""+(i+1));
        fails(404,()->api.download(id,key,agent));
    }
}

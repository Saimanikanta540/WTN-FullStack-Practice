package in.estate;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.config.KafkaListenerEndpointRegistry;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.ExponentialBackOffWithMaxRetries;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
class Delivery {
    private final JsonMapper json;
    private final JdbcTemplate db;
    private final Notifications rows;

    Delivery(JsonMapper json,JdbcTemplate db,Notifications rows){
        this.json=json;
        this.db=db;
        this.rows=rows;
    }

    record Event(String id,String type,long entity,long recipient,Instant time,String title,String message){}
    static class Invalid extends RuntimeException {}

    private static long positive(JsonNode n){
        if(!n.isIntegralNumber() || !n.canConvertToLong() || n.longValue()<1) throw new Invalid();
        return n.longValue();
    }

    Event parse(String topic,String value){
        try {
            var root=json.readTree(value);
            String id=root.path("eventId").asString();
            if(!UUID.fromString(id).toString().equals(id) || positive(root.path("schemaVersion"))!=1) throw new Invalid();
            String type=root.path("eventType").asString();
            String title=switch(type){
                case "PropertyApproved" -> "Property approved";
                case "PropertyRejected" -> "Property rejected";
                case "EnquiryCreated" -> "New enquiry";
                case "EnquiryResponded" -> "Enquiry answered";
                case "VisitRequested" -> "Visit requested";
                case "VisitConfirmed" -> "Visit confirmed";
                case "VisitRejected" -> "Visit rejected";
                case "VisitCancelled" -> "Visit cancelled";
                case "VisitCompleted" -> "Visit completed";
                default -> throw new Invalid();
            };
            String kind=type.startsWith("Property")?"property":type.startsWith("Visit")?"visit":"enquiry";
            if(!topic.equals("estate."+kind+".v1")) throw new Invalid();
            var payload=root.path("payload");
            long entity=positive(root.path("entityId"));
            String message=title+" (#"+entity+")";
            if(kind.equals("property")){
                String expected=type.equals("PropertyApproved")?"AVAILABLE":"REJECTED";
                if(!expected.equals(payload.path("status").asString())) throw new Invalid();
            } else {
                message+=" for property #"+positive(payload.path("propertyId"));
                if(kind.equals("visit")) message+=" at "+Instant.parse(payload.path("startsAt").asString());
            }
            return new Event(id,type,entity,positive(root.path("recipientUserId")),
                Instant.parse(root.path("timestamp").asString()),title,message);
        } catch(RuntimeException invalid){throw new Invalid();}
    }

    @Transactional
    @KafkaListener(id="inbox",groupId="estate.notification.inbox.v1",
        topics={"estate.property.v1","estate.enquiry.v1","estate.visit.v1"})
    public void consume(ConsumerRecord<String,String> record){
        Event e=parse(record.topic(),record.value());
        db.update("""
            INSERT INTO notifications(event_id,event_type,entity_id,recipient_user_id,title,message,occurred_at,created_at)
            VALUES(?,?,?,?,?,?,?,UTC_TIMESTAMP(6)) ON DUPLICATE KEY UPDATE event_id=event_id
            """,e.id(),e.type(),e.entity(),e.recipient(),e.title(),e.message(),java.sql.Timestamp.from(e.time()));
        var n=rows.findByEventId(e.id()).orElseThrow();
        if(n.recipientUserId!=e.recipient() || n.entityId!=e.entity() || !n.eventType.equals(e.type())) throw new Invalid();
    }

    @Bean
    DefaultErrorHandler failures(KafkaTemplate<String,String> kafka,KafkaListenerEndpointRegistry registry){
        var delays=new ExponentialBackOffWithMaxRetries(3);
        delays.setInitialInterval(1000);
        delays.setMultiplier(2);
        var handler=new DefaultErrorHandler((record,ex)->{
            String key=String.valueOf(record.key());
            if(!key.matches("[1-9][0-9]{0,18}")) key=null;
            String reason=ex.getCause() instanceof Invalid?"invalid event":"processing failed";
            String report=json.writeValueAsString(Map.of("topic",record.topic(),"partition",record.partition(),
                "offset",record.offset(),"reason",reason));
            try {
                kafka.send(record.topic()+".dlt",key,report).get(7,TimeUnit.SECONDS);
            } catch(Exception unavailable){
                System.getLogger("estate.inbox").log(System.Logger.Level.ERROR,"Dead-letter unavailable, stopping inbox");
                registry.getListenerContainer("inbox").stopAbnormally(()->{});
                throw new IllegalStateException("Delivery suspended");
            }
        },delays);
        handler.addNotRetryableExceptions(Invalid.class);
        return handler;
    }
}

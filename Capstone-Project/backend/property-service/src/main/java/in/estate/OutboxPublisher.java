package in.estate;

import java.util.concurrent.TimeUnit;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
@ConditionalOnProperty(name="estate.publisher.enabled",havingValue="true",matchIfMissing=true)
class OutboxPublisher {
    private final JdbcTemplate db;
    private final KafkaTemplate<String,String> kafka;
    private static final int[] DELAYS={1,5,30};
    record Event(String id,String topic,String key,String body,int attempts){}

    OutboxPublisher(JdbcTemplate db,KafkaTemplate<String,String> kafka){
        this.db=db;
        this.kafka=kafka;
    }

    @Scheduled(fixedDelay=1000,initialDelay=3000)
    void publish(){
        var batch=db.query("""
            SELECT event_id,topic,entity_id,envelope,attempts FROM event_outbox
            WHERE state='PENDING' AND next_attempt_at<=UTC_TIMESTAMP(6)
            ORDER BY next_attempt_at,created_at LIMIT 10
            """,(rs,i)->new Event(rs.getString(1),rs.getString(2),rs.getString(3),rs.getString(4),rs.getInt(5)));
        for(Event event:batch) deliver(event);
    }

    void deliver(Event e){
        try {
            kafka.send(e.topic(),e.key(),e.body()).get(7,TimeUnit.SECONDS);
        } catch(InterruptedException interrupted){
            Thread.currentThread().interrupt();
            return;
        } catch(Exception failed){
            boolean exhausted=e.attempts()>=DELAYS.length;
            db.update("""
                UPDATE event_outbox SET attempts=attempts+1,state=?,
                next_attempt_at=TIMESTAMPADD(SECOND,?,UTC_TIMESTAMP(6))
                WHERE event_id=? AND state='PENDING' AND attempts=?
                """,exhausted?"FAILED":"PENDING",exhausted?0:DELAYS[e.attempts()],e.id(),e.attempts());
            System.getLogger("estate.outbox").log(System.Logger.Level.WARNING,
                "Unacknowledged event "+e.id()+" attempt "+(e.attempts()+1));
            return;
        }
        // A crash here can cause redelivery. The inbox enforces event ID uniqueness.
        db.update("""
            UPDATE event_outbox SET state='SENT',sent_at=UTC_TIMESTAMP(6),next_attempt_at=NULL
            WHERE event_id=? AND state='PENDING'
            """,e.id());
    }
}

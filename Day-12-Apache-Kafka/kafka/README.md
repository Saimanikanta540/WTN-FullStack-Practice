# Local Apache Kafka Setup (KRaft Mode — Windows)

- **Version:** Apache Kafka `4.2.2` (Scala `2.13`, KRaft only — no ZooKeeper, no Docker)
- **Installation location (outside Git repo):** `C:\kafka\kafka_2.13-4.2.2`
- **KRaft data directory:** `C:\kafka\data`
- **Broker listener:** `localhost:9092` · **Controller port:** `9093`
- **Topic:** `student-events` (`3` partitions, replication factor `1`)

## Scripts (`kafka/scripts/`)

| Script | Purpose |
|---|---|
| `setup-kafka.ps1` | Generates `server-kraft.properties` and formats KRaft storage **only if** `meta.properties` does not already exist |
| `start-kafka.ps1` | Starts the single-node KRaft broker |
| `stop-kafka.ps1` | Stops the local Kafka broker |
| `create-topic.ps1` | Safely creates `student-events` (`--if-not-exists`, 3 partitions, RF 1) |
| `verify-topic.ps1` | Runs `kafka-topics.bat --describe` on `student-events` |
| `inspect-consumer-group.ps1` | Inspects `marks-service-group` offsets and lag |

## Diagnostic message inspection (separate group!)

To inspect messages without altering `marks-service-group` offsets:

```powershell
C:\kafka\kafka_2.13-4.2.2\bin\windows\kafka-console-consumer.bat `
  --bootstrap-server localhost:9092 `
  --topic student-events `
  --group diagnostic-inspector-group `
  --from-beginning `
  --property print.key=true --property print.partition=true --property print.offset=true
```

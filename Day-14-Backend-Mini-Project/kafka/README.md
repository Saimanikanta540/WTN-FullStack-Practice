# Day 12 native KRaft installation

Use the existing C:\kafka\kafka_2.13-4.2.2 distribution with config\server-kraft.properties and C:\kafka\data. Broker localhost:9092 and controller localhost:9093 must be available. No Docker or ZooKeeper is needed.

From this project in PowerShell, start .\kafka\scripts\start-kafka.ps1 in its own terminal. In another, run .\kafka\scripts\verify-topic.ps1 and .\kafka\scripts\inspect-consumer-group.ps1. Use Ctrl+C in the original broker terminal only if you started it. Do not format the cluster, alter offsets or recreate the topic. The verified topic student-events has partitions 0–2 with one replica per partition.

Student publishes a UTF-8 JSON value with eventId, eventType STUDENT_REGISTERED, eventVersion 1, studentId, studentName, department and occurredAt. The key is the decimal student ID. Marks consumes as marks-service-group. Look for matching event ID, partition and offset in the [producer](../postman/results/producer.txt) and [consumer](../postman/results/consumer.txt) excerpts. No email is sent. See [recovery](../documentation/FAILURE_RECOVERY.md) for loss and replay limitations.

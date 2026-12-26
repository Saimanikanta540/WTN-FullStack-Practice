param(
  [string]$KafkaHome = "C:\kafka\kafka_2.13-4.2.2",
  [string]$BootstrapServer = "localhost:9092",
  [string]$Topic = "student-events",
  [int]$Partitions = 3,
  [int]$ReplicationFactor = 1
)
& "$KafkaHome\bin\windows\kafka-topics.bat" --create --if-not-exists `
  --bootstrap-server $BootstrapServer `
  --topic $Topic `
  --partitions $Partitions `
  --replication-factor $ReplicationFactor

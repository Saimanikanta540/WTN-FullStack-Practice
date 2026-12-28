param(
  [string]$KafkaHome = "C:\kafka\kafka_2.13-4.2.2",
  [string]$BootstrapServer = "localhost:9092",
  [string]$GroupId = "marks-service-group"
)
& "$KafkaHome\bin\windows\kafka-consumer-groups.bat" --describe --bootstrap-server $BootstrapServer --group $GroupId

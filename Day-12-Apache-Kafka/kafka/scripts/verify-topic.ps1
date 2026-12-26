param(
  [string]$KafkaHome = "C:\kafka\kafka_2.13-4.2.2",
  [string]$BootstrapServer = "localhost:9092",
  [string]$Topic = "student-events"
)
& "$KafkaHome\bin\windows\kafka-topics.bat" --describe --bootstrap-server $BootstrapServer --topic $Topic

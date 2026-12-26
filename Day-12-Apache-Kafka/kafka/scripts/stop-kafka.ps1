param(
  [string]$KafkaHome = "C:\kafka\kafka_2.13-4.2.2"
)
Write-Host "Stopping Apache Kafka broker..."
& "$KafkaHome\bin\windows\kafka-server-stop.bat"

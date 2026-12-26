param(
  [string]$KafkaHome = "C:\kafka\kafka_2.13-4.2.2"
)
$configPath = "$KafkaHome\config\server-kraft.properties"
if (-not (Test-Path $configPath)) {
  throw "Missing $configPath. Run setup-kafka.ps1 first."
}
if (-not $env:KAFKA_HEAP_OPTS) {
  # Avoids Windows 11 'wmic' removal issue in kafka-server-start.bat
  $env:KAFKA_HEAP_OPTS = "-Xmx512M -Xms256M"
}
Write-Host "Starting Apache Kafka (KRaft) on localhost:9092 (controller 9093)..."
& "$KafkaHome\bin\windows\kafka-server-start.bat" $configPath

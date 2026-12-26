param(
  [string]$KafkaHome = "C:\kafka\kafka_2.13-4.2.2",
  [string]$DataDir = "C:\kafka\data"
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path "$KafkaHome\bin\windows\kafka-storage.bat")) {
  throw "Kafka binaries not found at $KafkaHome. Extract official Apache Kafka 4.2.2 outside the Git repo first."
}

New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
$configPath = "$KafkaHome\config\server-kraft.properties"
$logDirsSlash = $DataDir -replace '\\', '/'

@"
process.roles=broker,controller
node.id=1
controller.quorum.bootstrap.servers=localhost:9093
listeners=PLAINTEXT://localhost:9092,CONTROLLER://localhost:9093
inter.broker.listener.name=PLAINTEXT
advertised.listeners=PLAINTEXT://localhost:9092
controller.listener.names=CONTROLLER
listener.security.protocol.map=CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
num.partitions=3
offsets.topic.replication.factor=1
transaction.state.log.replication.factor=1
transaction.state.log.min.isr=1
group.initial.rebalance.delay.ms=0
log.dirs=$logDirsSlash
"@ | Set-Content -Path $configPath -Encoding ASCII

if (Test-Path "$DataDir\meta.properties") {
  Write-Host "Existing KRaft metadata found at $DataDir\meta.properties - skipping format to preserve data."
} else {
  $clusterId = & "$KafkaHome\bin\windows\kafka-storage.bat" random-uuid | Select-Object -Last 1
  Write-Host "Formatting KRaft storage with clusterId=$clusterId"
  & "$KafkaHome\bin\windows\kafka-storage.bat" format --standalone -t $clusterId -c $configPath
}

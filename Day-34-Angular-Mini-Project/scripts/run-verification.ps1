param(
  [string]$FrontendUrl = "http://localhost:4200",
  [string]$BackendUrl = "http://localhost:8000"
)

$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectDir

New-Item -ItemType Directory -Force -Path "results","screenshots" | Out-Null

Write-Host "1/3 Checking backend at $BackendUrl/students..."
$be = Invoke-WebRequest -Uri "$BackendUrl/students" -UseBasicParsing -TimeoutSec 5
if ($be.StatusCode -ne 200) { throw "Backend returned status $($be.StatusCode)" }

Write-Host "2/3 Running Newman regression suite (14 requests)..."
npx --yes newman run "postman\Day-34-Angular-Mini-Project.postman_collection.json" `
  --env-var "baseUrl=$BackendUrl" `
  -r "cli,json" `
  --reporter-json-export "results\newman-report.json" 2>&1 | Tee-Object -FilePath "results\newman-output.txt"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "3/3 Running headless Chrome verification & screenshot capture..."
$env:FRONTEND_URL = $FrontendUrl
$env:BACKEND_URL = $BackendUrl
node "scripts\verify-browser.mjs"
exit $LASTEXITCODE

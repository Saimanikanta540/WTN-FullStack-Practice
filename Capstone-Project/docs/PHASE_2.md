# Phase 2 local runbook

Use PowerShell from `Capstone-Project`. The four schemas already exist locally. On a fresh MySQL 8 instance, create only `estate_auth_db`, `estate_user_db` and their `_test` counterparts with utf8mb4. Grant each service access only to its own pair, including Flyway DDL privileges. Do not run the six-schema bootstrap for Phase 2.

## Configuration

Use the environment names in [the template](../.env.example). The template is reference material and is never loaded automatically. Supply values through the IDE's private run configuration or PowerShell. Use separate, non-shared ESTATE keys. Generate once if missing with Git for Windows OpenSSL and keep the private key restricted to the operator.

```powershell
New-Item -ItemType Directory -Force runtime | Out-Null
$ssl = 'C:\Program Files\Git\usr\bin\openssl.exe'
if (!(Test-Path runtime/private.pem) -and !(Test-Path runtime/public.pem)) {
    & $ssl genrsa -out runtime/private.pem 2048
    & $ssl rsa -in runtime/private.pem -pubout -out runtime/public.pem
}
$env:EUREKA_SERVER_URL = 'http://127.0.0.1:8761/eureka/'
$env:ESTATE_JWT_PUBLIC_KEY_PATH = (Resolve-Path runtime/public.pem).Path
$env:ESTATE_JWT_ISSUER = 'estate'
$env:ESTATE_JWT_AUDIENCE = 'estate-api'
$env:ESTATE_ALLOWED_ORIGINS = 'http://localhost:5173'
```

Eureka requires no secrets. Gateway uses the block above. Auth and User also need the following values. For a full reactor build supply both database accounts, the two internal credentials and both key paths. In application terminals omit the other database account and give the private path only to Auth.

```powershell
$env:ESTATE_DB_HOST = '127.0.0.1'
$env:ESTATE_DB_PORT = '3306'
$auth = Get-Credential -Message 'Auth database'
$env:ESTATE_AUTH_DB_USER = $auth.UserName
$env:ESTATE_AUTH_DB_PASSWORD = $auth.GetNetworkCredential().Password
$user = Get-Credential -Message 'Profile database'
$env:ESTATE_USER_DB_USER = $user.UserName
$env:ESTATE_USER_DB_PASSWORD = $user.GetNetworkCredential().Password
$env:ESTATE_JWT_PRIVATE_KEY_PATH = (Resolve-Path runtime/private.pem).Path
```

Both services must receive the same pair of distinct random internal credentials, each at least 32 characters. In a common parent terminal for just these two processes generate them once, then open two child PowerShell terminals before supplying their separate DB and key settings. For a build generate a fresh pair in the build terminal.

```powershell
$env:ESTATE_AUTH_SERVICE_CREDENTIAL = [guid]::NewGuid().ToString('N')
$env:ESTATE_USER_SERVICE_CREDENTIAL = [guid]::NewGuid().ToString('N')
```

Service-specific DB variables take precedence over DB_HOST, DB_PORT, DB_USERNAME and DB_PASSWORD. Tests always use loopback port 3306 and the two test schemas. Flyway creates V1 tables and Hibernate validates them. Tests leave disposable rows with distinct identifiers.

## Build and launch

```powershell
Set-Location backend
.\mvnw.cmd -B -ntp clean verify
```

For one-time admin creation run only in the Auth terminal before launch. Use a new email and a password of at least 12 characters and at most 72 UTF-8 bytes. Existing admin credentials are retained. An existing non-admin address fails bootstrap. Omit these variables on subsequent runs and close the bootstrap terminal after use.

```powershell
$admin = Get-Credential -Message 'New ESTATE admin email and password'
$env:ESTATE_ADMIN_BOOTSTRAP = 'true'
$env:ESTATE_ADMIN_EMAIL = $admin.UserName
$env:ESTATE_ADMIN_PASSWORD = $admin.GetNetworkCredential().Password
```

Run each line in its own configured terminal from `Capstone-Project/backend`. Stop each with Ctrl+C before rebuilding on Windows.

```powershell
java -jar discovery-server/target/discovery-server-1.0.jar
java -jar auth-service/target/auth-service-1.0.jar
java -jar user-service/target/user-service-1.0.jar
java -jar api-gateway/target/api-gateway-1.0.jar
```

Check [health](http://127.0.0.1:8761/actuator/health) and [Eureka](http://127.0.0.1:8761/). Wait for three UP registrations and a registry refresh. Open [Auth Swagger](http://127.0.0.1:8081/swagger-ui/index.html) and [User Swagger](http://127.0.0.1:8082/swagger-ui/index.html). OpenAPI JSON is under `/v3/api-docs` on each service. Business requests go through port 8540.

## Behavior and limitations

- Registration saves a BCrypt hash and temporary name and phone. A failed peer call returns 202 PENDING. Login retries the same idempotent provisioning and returns 503 if still unavailable. Successful provisioning clears the temporary fields. User never reads the Auth database.
- Disabling blocks new logins. Self-service profile operations check account status on every call. RS256 JWTs are otherwise valid until expiry (600 seconds). No global revocation list. Never share the signing key with a verifier.
- Eureka and Swagger are loopback-only development interfaces without separate login. Static service credentials and HTTP are local development choices. Use transport security and access controls before deploying elsewhere.
- The local demonstration used random disposable identities. Provision your own administrator for reuse. There is no public ADMIN registration or admin disable operation.

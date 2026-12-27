# ESTATE Phase 4 collection

1. Follow the [startup guide](../docs/PHASE_4.md). Import [the v2.1 collection](Capstone-Project.postman_collection.json) into Postman. Confirm baseUrl is http://localhost:8540.
2. In a private local environment set customerEmail, customerPassword, agentEmail, agentPassword, adminEmail and adminPassword. Use fresh disposable customer and agent email addresses each run and the provisioned admin credentials. Use long alphanumeric passwords to avoid JSON escaping issues. Keep all values local.
3. Run all nineteen folders in order from Capstone-Project with the local sample PNG under backend/property-service/src/test/resources/fixtures. Keep expectOutage unset during normal runs. Registration captures customerId and agentId. Login captures customerToken, agentToken and adminToken. Do not sync these values. Clear them after execution.
4. Compare the first five folders with the [Phase 2 Newman run](phase-2-results.txt). Confirm the agent ends enabled and the security checks return the expected denials. If registration returns 202, restore the peer and log in to complete provisioning.
5. The 83-request collection passed schema validation and SDK import. Notification checks poll up to 15 more times at one-second intervals. The [Phase 4 run](phase-4-results.txt) passed all 124 assertions across 89 executions including six extra polls. Check service readiness before running. The initial customer registration returned 202 during cold startup. The [live Phase 3 run](phase-3-results.txt) passed all 44 requests and 57 assertions. Postman Desktop import and comparison against a separately maintained workspace export remain manual. Preserve all tests, folders, headers and variables when exporting and strip credential and token values.

Run Newman from Capstone-Project with a private local environment file held outside version control. Do not export a raw report containing responses or tokens.

```powershell
newman run postman/Capstone-Project.postman_collection.json -e runtime/local.postman_environment.json
newman run postman/Capstone-Project.postman_collection.json --folder "Resilience4j Verification" --env-var expectOutage=true
```

Only run the second command during the [controlled outage](../docs/PHASE_3.md). Rerun the same folder without the override after recovery.

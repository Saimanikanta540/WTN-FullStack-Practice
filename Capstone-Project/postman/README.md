# ESTATE Phase 2 collection

1. Follow the [startup guide](../docs/PHASE_2.md). Import [the v2.1 collection](Capstone-Project.postman_collection.json) into Postman. Confirm baseUrl is http://localhost:8540.
2. In a private local environment set customerEmail, customerPassword, agentEmail, agentPassword, adminEmail and adminPassword. Use fresh disposable customer and agent email addresses each run and the provisioned admin credentials. Use long alphanumeric passwords to avoid JSON escaping issues. Keep all values local.
3. Run all five folders in order. Registration captures customerId and agentId. Login captures customerToken, agentToken and adminToken. Do not sync these values. Clear them after execution.
4. Compare with the [Newman run](phase-2-results.txt). Confirm the agent ends enabled and the security checks return the expected denials. If registration returns 202, restore the peer and log in to complete provisioning.
5. The local collection passed schema validation and Newman. Postman Desktop import and comparison against a separately maintained workspace export remain manual. Preserve all tests, folders, headers and variables when exporting and strip credential and token values.

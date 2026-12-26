# Postman handoff

No ESTATE API has been implemented or tested yet. Do not create a placeholder export.

1. As endpoints become available, maintain a tested workspace collection with feature folders for identity, profiles, listings, images, search, enquiries, visits, notifications and administration. Include authorization and failure checks.
2. Use collection variable `baseUrl` with value `http://localhost:8540` and paths beginning `{{baseUrl}}/api/v1/`. Use local, unshared values for credentials and runtime tokens. Remove sensitive values from variables, headers, examples, scripts and reports.
3. Export Collection v2.1 to `Capstone-Project.postman_collection.json` here. Compare all folders, methods, URLs, headers, bodies, variables and test scripts against the latest tested workspace copy. Validate the schema and import into a clean workspace.
4. After import, verify `baseUrl`, supply local values and image fixtures, then use Collection Runner in dependency order. Verify the results against the original run. Record actual prerequisites, import and run instructions, reports and screenshot links in the [main README](../README.md).

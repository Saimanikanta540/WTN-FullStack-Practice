# HTTP contract for clients

Use http://localhost:8080/api as the application base, or http://localhost:18080/api when the alternate port is selected. Set Accept and Content-Type to application/json. All IDs are generated Long values. Save IDs from successful responses. PUT replaces the writable fields. A successful DELETE returns 204 with no JSON body. GET and PUT return 200. POST returns 201.

## Student

| Path | Methods | Contract |
| --- | --- | --- |
| /students | GET, POST | Array of students or create one |
| /students/{id} | GET, PUT, DELETE | Read, replace or delete by studentId |
| /students/name/{name} | GET | Case-insensitive substring, array |
| /students/department/{department} | GET | Case-insensitive exact department, array |
| /students/sorted | GET | sortBy defaults to studentName, direction asc |
| /students/paginated | GET | page=0, size=5, sortBy=studentId, direction=asc |
| /students/{studentId}/course/{courseId} | GET | Student fields plus course, courseServiceAvailable, fallback and message |

Supply nonblank studentName, department and valid email up to 255 characters each. Escape path values with encodeURIComponent. The response adds studentId. Earlier rows can contain null fields. Sorting accepts studentId, studentName, email or department with asc or desc. Page is zero-based, size 1–100. The page response includes content, pageNumber, pageSize, totalElements, totalPages, first and last. Standard collection reads remain arrays. Example POST and illustrative response follow.

```json
{"studentName":"Example Student","department":"CSE","email":"example-day14@example.test"}
```

```json
{"studentId":101,"studentName":"Example Student","department":"CSE","email":"example-day14@example.test"}
```

## Courses and marks

| Path | Methods | Contract |
| --- | --- | --- |
| /courses | GET, POST | List or create |
| /courses/{id} | GET, PUT, DELETE | Read, replace or delete |
| /marks | GET, POST | List or create |
| /marks/{id} | GET, PUT, DELETE | Read, replace or delete |
| /marks/student/{studentId} | GET | Marks array for a student |
| /marks/course/{courseId} | GET | Marks array for a course |
| /marks/{id}/details | GET | marksId, student object, course object and numeric marks |
| /marks/events | GET | Recent processed registrations |
| /marks/events/{eventId} | GET | One event by UUID |
| /marks/events/student/{studentId} | GET | Event array, possibly empty |

Course requires a nonblank unique courseName (150 characters maximum) and courseCode (32 maximum, normalized uppercase). Optional description has a 500-character limit. The response adds courseId.

```json
{"courseName":"Distributed Systems","courseCode":"CS401","description":"Service communication"}
```

Marks requires existing positive studentId and courseId and finite marks from 0 to 100 inclusive. The response adds marksId. Use IDs from the live creation responses in place of these examples.

```json
{"studentId":101,"courseId":21,"marks":87.5}
```

Event history returns eventId, eventType, eventVersion, studentId, studentName, department, topic, partition, offset, processedAt and status. It does not survive process restarts.

## Errors and browser integration

A business-service error has timestamp, status, error, message, path and optional fieldErrors. For example:

```json
{"timestamp":"2026-12-28T05:00:00Z","status":400,"error":"Bad Request","message":"Validation failed","path":"/students","fieldErrors":{"email":"Enter a valid email address"}}
```

Check status before decoding a body. Handle 400 invalid input, 404 missing resources, 405 unsupported methods, 409 duplicates/conflicts, 415 unsupported media, 502 upstream errors and 503 unavailable dependencies. Gateway errors can have different fields. The protected course lookup may return HTTP 200 with fallback=true, course=null and courseServiceAvailable=false. Show the message instead of rendering a course. Do not retry POST blindly after a network error.

Gateway allows localhost:4200 and localhost:5173 over HTTP for development, including preflight and JSON headers. No wildcard production origin is configured. The Angular and React clients are outside Day 14. An isolated HTTP preflight test verified both allowed origins and a denied external origin. No browser frontend is included.

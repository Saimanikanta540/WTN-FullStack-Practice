# WTN Full-Stack Practice

![Java](https://img.shields.io/badge/Java-21-007396?style=flat-square)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?style=flat-square)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logoColor=black)
![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square)

## 1. Project Overview

This repository contains 34 days of hands-on full-stack development exercises completed as part of the **Wipro TalentNext** program, progressing from Spring Boot REST APIs and microservices through React, Node.js, TypeScript, and Angular, alongside the **ESTATE** Real Estate Property Management System capstone project.

Each day is organized as a standalone folder so exercises can be explored, built, and run independently without affecting previous modules.

## 2. Technology Stack

- **Backend:** Java 21, Spring Boot 4.2, Spring Web MVC, Spring Data JPA, Hibernate, Spring Security (JWT & BCrypt in Capstone), Jakarta Bean Validation, Node.js, Springdoc OpenAPI / Swagger UI
- **Frontend:** React 19, Vite, React Router DOM, Context API, Angular 21, Angular CLI, Angular Material 21, Angular CDK, TypeScript, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS (Capstone frontend)
- **Database:** MySQL 8.0, Flyway (Capstone migrations)
- **Microservices:** Spring Cloud, Netflix Eureka Discovery Server, Spring Cloud Gateway, OpenFeign, LoadBalancer, Resilience4J, Apache Kafka
- **Testing and Development Tools:** JUnit, Mockito, MockMvc, Vitest, Postman, Newman, Maven / Maven Wrapper, npm, ESLint, Docker Compose (Capstone), Git

## 3. Day-wise Exercises

### Java, Spring Boot and Microservices — Day 01–14

| Day | Topic | Description | Project Link |
|---|---|---|---|
| 01 | Spring REST | Introduction to Spring Boot REST controllers and CRUD endpoints | [Day-01-Spring-REST](./Day-01-Spring-REST/) |
| 02 | Spring Data JPA | Persistence with Spring Data JPA repositories and MySQL | [Day-02-Spring-Data-JPA](./Day-02-Spring-Data-JPA/README.md) |
| 03 | JPA Advanced | Entity relationships, pagination, sorting, and custom queries | [Day-03-JPA-Advanced](./Day-03-JPA-Advanced/README.md) |
| 04 | Exception Handling | DTO validation, global exception handling, and structured error responses | [Day-04-Exception-Handling](./Day-04-Exception-Handling/README.md) |
| 05 | Spring Testing | Unit and integration testing with JUnit, Mockito, and MockMvc | [Day-05-Spring-Testing](./Day-05-Spring-Testing/README.md) |
| 06 | OpenAPI & Swagger | API documentation with Springdoc OpenAPI and Swagger UI | [Day-06-OpenAPI-Swagger](./Day-06-OpenAPI-Swagger/README.md) |
| 07 | Intro to Microservices | Foundational multi-service architecture concepts | [Day-07-Intro-to-Microservices](./Day-07-Intro-to-Microservices/README.md) |
| 08 | Microservices | Independent student, course, and marks Spring Boot services | [Day-08-Microservices](./Day-08-Microservices/README.md) |
| 09 | Eureka & OpenFeign | Service registration/discovery and declarative inter-service calls | [Day-09-Eureka-OpenFeign](./Day-09-Eureka-OpenFeign/README.md) |
| 10 | API Gateway | Centralized routing through Spring Cloud Gateway | [Day-10-API-Gateway](./Day-10-API-Gateway/README.md) |
| 11 | Resilience4J | Circuit breakers and fault-tolerant fallback handling | [Day-11-Resilience4J](./Day-11-Resilience4J/README.md) |
| 12 | Apache Kafka | Asynchronous event publishing and consumption across services | [Day-12-Apache-Kafka](./Day-12-Apache-Kafka/README.md) |
| 13 | GenAI Evaluation | AI-assisted API test generation, exception debugging, SQL, and code review | [Day-13-GenAI-Evaluation](./Day-13-GenAI-Evaluation/README.md) |
| 14 | Backend Mini-Project | Integrated five-app Student Management microservices backend | [Day-14-Backend-Mini-Project](./Day-14-Backend-Mini-Project/README.md) |

### React and Node.js — Day 15–23

| Day | Topic | Description | Project Link |
|---|---|---|---|
| 15 | React Components | Vite + React setup, JSX, and reusable functional components | [Day-15-React-Components](./Day-15-React-Components/README.md) |
| 16 | Props and State | Destructured props, `useState`, counter, marks calculator, and search | [Day-16-React-Props-State](./Day-16-React-Props-State/README.md) |
| 17 | Events, Refs & Lifecycle | React event handling, `useRef`, class lifecycle methods, and `useEffect` | [Day-17-React-Events-Refs-Lifecycle](./Day-17-React-Events-Refs-Lifecycle/README.md) |
| 18 | React Forms | Composable controlled and uncontrolled registration forms with validation | [Day-18-React-Forms](./Day-18-React-Forms/README.md) |
| 19 | HOC & Render Props | Reusable component logic via `withLogger` HOC and render props | [Day-19-React-HOC-Render-Props](./Day-19-React-HOC-Render-Props/README.md) |
| 20 | Context API & Router | Multi-page navigation, auth/student/course contexts, and protected routes | [Day-20-React-Context-Router](./Day-20-React-Context-Router/README.md) |
| 21 | Routing & Node.js | Nested routes, dynamic student profile URLs, and Node.js backend basics | [Day-21-React-Routing-NodeJS](./Day-21-React-Routing-NodeJS/README.md) |
| 22 | Backend Integration | React frontend integrated with the Day-14 Spring Boot microservices | [Day-22-React-Backend-Integration](./Day-22-React-Backend-Integration/README.md) |
| 23 | React Mini-Project | Consolidated EduManage full-stack React Student Management System | [Day-23-React-Mini-Project](./Day-23-React-Mini-Project/README.md) |

### TypeScript — Day 24

| Day | Topic | Description | Project Link |
|---|---|---|---|
| 24 | TypeScript Fundamentals | Strict typing, arrays, functions, classes, inheritance, interfaces, and statistics | [Day-24-TypeScript](./Day-24-TypeScript/README.md) |

### Angular — Day 25–34

| Day | Topic | Description | Project Link |
|---|---|---|---|
| 25 | Angular CLI | Standalone Angular 21 application setup and core components | [Day-25-Angular-CLI](./Day-25-Angular-CLI/README.md) |
| 26 | Data Binding | Interpolation, property binding, event binding, and `ngModel` two-way binding | [Day-26-Angular-Data-Binding](./Day-26-Angular-Data-Binding/README.md) |
| 27 | Directives & Pipes | `@if`/`@for`/`@switch`, `ngClass`/`ngStyle`, built-in pipes, and filtering | [Day-27-Angular-Directives-Pipes](./Day-27-Angular-Directives-Pipes/README.md) |
| 28 | Component Communication | Parent–child data flow using `@Input`, `@Output`, `EventEmitter`, and `StudentCard` | [Day-28-Angular-Component-Communication](./Day-28-Angular-Component-Communication/README.md) |
| 29 | Lifecycle Methods | All eight Angular lifecycle hooks with content projection and `ViewChild` | [Day-29-Angular-Lifecycle-Methods](./Day-29-Angular-Lifecycle-Methods/README.md) |
| 30 | Services & DI | Injectable `StudentService`, root dependency injection, and signals | [Day-30-Angular-Services-DI](./Day-30-Angular-Services-DI/README.md) |
| 31 | Routing & REST | Dynamic routing and `HttpClient` CRUD integration with Spring Boot and MySQL | [Day-31-Angular-Routing-REST](./Day-31-Angular-Routing-REST/README.md) |
| 32 | Angular Forms | Template-driven forms, reactive forms, validators, and backend submission | [Day-32-Angular-Forms](./Day-32-Angular-Forms/README.md) |
| 33 | Angular Material | Material dashboard, `MatSidenav`, `MatTable`, `MatPaginator`, `MatSort`, and `MatDialog` | [Day-33-Angular-Material](./Day-33-Angular-Material/README.md) |
| 34 | Angular Mini-Project | Optimized EduManage final project, zero-warning build, regression suite, and evaluation docs | [Day-34-Angular-Mini-Project](./Day-34-Angular-Mini-Project/README.md) |

## 4. Capstone Project

**[ESTATE — Real Estate Property Management System](./Capstone-Project/README.md)**

A microservices-based real estate platform enabling owners/agents to list properties for rent or sale, customers to search approved listings, submit enquiries, and schedule visits, and administrators to moderate listings and manage accounts.

- **Stack:** Java 21, Spring Boot 4.2.1, Spring Cloud 2026.0.0 (Eureka, Gateway, OpenFeign, LoadBalancer, Resilience4J), Spring Security (JWT & BCrypt), Spring Data JPA, Flyway, MySQL 8.0, Apache Kafka, React 19, Vite, Tailwind CSS, React Router DOM, Axios, Springdoc OpenAPI
- **Services:** API Gateway, Eureka Discovery Server, Auth, User, Property, Search, Enquiry, Visit, and Notification services, paired with a role-based React frontend
- **Current documented status:** Backend phases 1–4 are verified locally via Maven tests, Postman/Newman, and Kafka recovery checks. The React frontend is implemented and verified against intercepted Gateway responses; live browser end-to-end verification remains pending.

See [`Capstone-Project/README.md`](./Capstone-Project/README.md) for architecture, API contracts, startup instructions, and verification evidence.

## 5. Repository Structure

```text
WTN-FullStack-Practice/
├── Day-01-Spring-REST/
├── Day-02-Spring-Data-JPA/
├── ...
├── Day-14-Backend-Mini-Project/
├── Day-15-React-Components/
├── ...
├── Day-23-React-Mini-Project/
├── Day-24-TypeScript/
├── Day-25-Angular-CLI/
├── ...
├── Day-34-Angular-Mini-Project/
├── Capstone-Project/
│   ├── backend/
│   ├── database/
│   ├── docs/
│   ├── frontend/
│   ├── postman/
│   └── screenshots/
├── AGENTS.md
└── README.md
```

## 6. Getting Started

### Clone the Repository

```bash
git clone https://github.com/Saimanikanta540/WTN-FullStack-Practice.git
cd WTN-FullStack-Practice
```

### Prerequisites

- **Java Development Kit (JDK) 21** and Maven Wrapper (`mvnw` / `mvnw.cmd`)
- **Node.js 24+** and **npm 11+**
- **MySQL 8.0** (for database-backed Spring Boot and full-stack modules)
- **Apache Kafka** (for Day 12–14, Day 22–23, and Capstone messaging workflows)
- **Postman** or **Newman** (for running exported API collections)
- **Docker Compose** (optional, used in Capstone infrastructure validation)

### Running Projects

- **Spring Boot backend modules:** Navigate into the target module folder, configure database environment variables, and run:
  ```bash
  ./mvnw spring-boot:run        # Linux / macOS
  .\mvnw.cmd spring-boot:run    # Windows PowerShell
  ```
- **React / TypeScript / Angular modules:** Navigate into the target project (or `frontend/` subdirectory), install dependencies, and start the dev server:
  ```bash
  npm ci
  npm run dev     # React (Vite) projects
  npm start       # Angular projects (ng serve)
  ```
- **MySQL configuration:** Supply credentials through environment variables (for example, `DB_USERNAME` and `DB_PASSWORD`) rather than hardcoding secrets. Reuse existing lab schemas carefully without running destructive schema resets.
- **Postman collections:** Import the Collection v2.1 JSON file under each API project's `postman/` directory, confirm the collection-level `baseUrl` variable matches the running server port, and run requests in order.

Refer to each exercise's `README.md` for exact ports, environment variables, startup order, and module-specific instructions.

## 7. Testing

Verification evidence is stored within individual project directories:

- **Backend unit & integration tests:** JUnit, Mockito, and `MockMvc` suites runnable via `./mvnw test` / `.\mvnw.cmd test`.
- **Frontend automated tests:** Vitest component and service suites in the Angular modules (e.g., `npm run test:ci` in Day 34 with a low-memory `maxWorkers: 2` configuration).
- **Postman / Newman collections:** Exported Collection v2.1 files inside `postman/` folders for backend (Days 01–14), full-stack React (Days 21–23), REST-integrated Angular (Days 31–34), and Capstone modules.
- **Browser verification & screenshots:** Captured UI states, responsive layouts, and execution reports preserved inside each folder's `screenshots/` and `results/` directories.

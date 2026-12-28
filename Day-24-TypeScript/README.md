# Day 24 — TypeScript Fundamentals

Standalone TypeScript programming project completing all **six mandatory Wipro TypeScript Fundamentals exercises** in preparation for Angular. No React, Angular, Spring Boot, databases, or external REST APIs are used.

## Six Mandatory Wipro Exercises

| # | Exercise | Source File(s) | Status |
|---|---|---|---|
| 1 | Install TypeScript & Hello World | [hello.ts](./src/01-setup/hello.ts) | Completed |
| 2 | Variables, Arrays, Functions, Loops & Conditions | [variables.ts](./src/02-fundamentals/variables.ts), [arrays.ts](./src/02-fundamentals/arrays.ts), [functions.ts](./src/02-fundamentals/functions.ts), [loops.ts](./src/02-fundamentals/loops.ts), [conditions.ts](./src/02-fundamentals/conditions.ts) | Completed |
| 3 | `Student` Class with access modifiers & validation | [Student.ts](./src/03-classes/Student.ts), [student-demo.ts](./src/03-classes/student-demo.ts) | Completed |
| 4 | Inheritance & Polymorphism | [Person.ts](./src/04-inheritance/Person.ts), [CollegeStudent.ts](./src/04-inheritance/CollegeStudent.ts), [ScholarshipStudent.ts](./src/04-inheritance/ScholarshipStudent.ts), [inheritance-demo.ts](./src/04-inheritance/inheritance-demo.ts) | Completed |
| 5 | Interfaces & `implements` | [interfaces.ts](./src/05-interfaces/interfaces.ts) | Completed |
| 6 | Array of `Student` objects & statistics | [studentManagement.ts](./src/06-student-management/studentManagement.ts) | Completed |

## Verified Versions

- **Node.js:** `v24.14.0`
- **npm:** `11.5.2`
- **TypeScript (local devDependency):** `7.1.2`
- **`@types/node`:** `^24.0.0`

## TypeScript vs JavaScript

| Aspect | TypeScript | JavaScript |
|---|---|---|
| Type checking | Static compile-time checking (`tsc`) | Dynamic runtime typing |
| Tooling | Rich autocomplete, refactoring, strict null checks | Limited without JSDoc/TS |
| Execution | Compiled to JS before running in Node/browser | Executed directly |
| Interfaces & types | Erased at compile time (zero runtime cost) | Not natively supported |

## Project Structure

```text
Day-24-TypeScript/
├── src/
│   ├── 01-setup/hello.ts
│   ├── 02-fundamentals/
│   │   ├── variables.ts
│   │   ├── arrays.ts
│   │   ├── functions.ts
│   │   ├── loops.ts
│   │   └── conditions.ts
│   ├── 03-classes/
│   │   ├── Student.ts
│   │   └── student-demo.ts
│   ├── 04-inheritance/
│   │   ├── Person.ts
│   │   ├── CollegeStudent.ts
│   │   ├── ScholarshipStudent.ts
│   │   └── inheritance-demo.ts
│   ├── 05-interfaces/interfaces.ts
│   ├── 06-student-management/studentManagement.ts
│   ├── tests/student.test.ts
│   └── index.ts
├── results/
│   ├── execution-output.txt
│   └── test-results.txt
├── screenshots/                # 16 CLI report captures
├── package.json
├── package-lock.json
├── tsconfig.json
├── .gitignore
└── README.md
```

## `tsconfig.json` Configuration

Key strict settings:
- `target`: `"ES2022"` — emits modern JS compatible with Node.js 24
- `module` / `moduleResolution`: `"NodeNext"` — native ESM matching `"type": "module"` in `package.json`
- `rootDir`: `"src"`, `outDir`: `"dist"`
- `strict`: `true`, `noImplicitAny`: `true`, `noEmitOnError`: `true`
- `forceConsistentCasingInFileNames`: `true`, `sourceMap`: `true`

## npm Commands & Execution

```powershell
cd Day-24-TypeScript
npm ci               # Install locked local dependencies
npm run typecheck    # Run tsc --noEmit (strict check only)
npm run build        # Compile src/**/*.ts -> dist/**/*.js
npm run start        # Run compiled dist/index.js
npm run demo         # Compile and execute all 6 exercises
npm test             # Compile and run built-in node:test suite
```

## Grading Rules (Decimal-Safe)

| Marks Range | Grade | Status |
|---|---|---|
| `90 – 100` | `A+` | PASS |
| `80 – <90` | `A` | PASS |
| `70 – <80` | `B` | PASS |
| `60 – <70` | `C` | PASS |
| `40 – <60` | `D` | PASS |
| `0 – <40` | `F` | FAIL |

Values outside `0–100`, `NaN`, or `Infinity` throw a `RangeError`.

## Key Concepts Explained

- **Variables & Narrowing:** `let`, `const`, `string`, `number`, `boolean`, `null`, `undefined`, inference, union types, literal types, and narrowing `unknown` via `typeof`.
- **Arrays & Tuples:** `number[]`, `string[]`, `Array<T>`, `readonly` arrays, tuples (`[number, string, number]`), and `push`, `map`, `filter`, `find`, `reduce`.
- **Functions:** Declarations, arrow functions, optional/default/rest parameters, and `void` return type.
- **Loops:** `for`, `while`, `do-while`, `for...of` (iterates **values** — preferred for arrays), `for...in` (iterates **keys** — preferred for object properties), and `forEach()`.
- **Classes & Access Modifiers:** `public readonly studentId`, `public studentName`, `protected _department`, `private _email` / `_marks`, getters, constructor validation, and safe `updateMarks()`.
- **Inheritance & Polymorphism:** `Person` → `CollegeStudent` → `ScholarshipStudent` using `extends`, `super()`, `override getDetails()`, and polymorphic iteration over `Person[]`.
- **Interface vs Class vs Type Alias:**
  - **Interface:** Compile-time object/class contract supporting extension and `implements` (erased at runtime).
  - **Class:** Runtime blueprint creating instances with state, constructors, and methods.
  - **Type Alias:** Flexible compile-time name for unions, literals, tuples, or object shapes.

## Code Example (`Student.ts`)

```ts
public updateMarks(newMarks: number): void {
  // Validate BEFORE mutating internal state so invalid values cannot corrupt the object
  assertValidMarks(newMarks);
  this._marks = newMarks;
}
```

## Actual Verification Results

- **`npm run typecheck`:** Exit `0` (strict TypeScript `7.1.2`)
- **`npm run build`:** Exit `0` (emitted JS + sourcemaps to `dist/`)
- **`npm run start`:** Exit `0` — saved verbatim in [execution-output.txt](./results/execution-output.txt)
  - Total students: `5` · Departments: `3` · Average marks: `86.4`
  - Highest marks: `92` (`Arjun Kumar`) · Lowest marks: `76` (`Kiran Rao`)
  - Passed: `5` · Failed: `0`
- **`npm test` (`node:test`):** **5 suites, 10/10 passed, 0 failed** (`296.91ms`) — saved verbatim in [test-results.txt](./results/test-results.txt)

## Screenshot Index (16 Genuine CLI Report Captures)

> Note: Native desktop terminal screenshots are unavailable in this headless automation environment; all 16 PNGs below are genuine verbatim stdout/file captures rendered in headless Chrome.

| # | File | Description |
|---|---|---|
| 1 | [01-typescript-installation.png](./screenshots/01-typescript-installation.png) | Node.js, npm, TypeScript versions & `package.json` |
| 2 | [02-tsconfig-configuration.png](./screenshots/02-tsconfig-configuration.png) | Strict `tsconfig.json` configuration |
| 3 | [03-hello-typescript.png](./screenshots/03-hello-typescript.png) | Exercise 1 — Hello TypeScript |
| 4 | [04-variables-and-data-types.png](./screenshots/04-variables-and-data-types.png) | Exercise 2A — Variables, unions, literals & narrowing |
| 5 | [05-arrays-output.png](./screenshots/05-arrays-output.png) | Exercise 2B — Arrays, readonly & tuples |
| 6 | [06-functions-output.png](./screenshots/06-functions-output.png) | Exercise 2C — Typed functions & rest/default params |
| 7 | [07-loops-output.png](./screenshots/07-loops-output.png) | Exercise 2D — All six loop constructs |
| 8 | [08-conditions-output.png](./screenshots/08-conditions-output.png) | Exercise 2E — Decimal-safe grading rules |
| 9 | [09-student-class-output.png](./screenshots/09-student-class-output.png) | Exercise 3 — `Student` class & safe update |
| 10 | [10-inheritance-output.png](./screenshots/10-inheritance-output.png) | Exercise 4 — Inheritance & polymorphism |
| 11 | [11-interface-demonstration.png](./screenshots/11-interface-demonstration.png) | Exercise 5 — Interfaces & `implements` |
| 12 | [12-student-objects-table.png](./screenshots/12-student-objects-table.png) | Exercise 6 — `console.table()` output |
| 13 | [13-student-search-and-filter.png](./screenshots/13-student-search-and-filter.png) | Exercise 6 — Search, filter & non-mutating sort |
| 14 | [14-student-statistics.png](./screenshots/14-student-statistics.png) | Exercise 6 — Expected statistics verification |
| 15 | [15-typescript-compilation.png](./screenshots/15-typescript-compilation.png) | `tsc` compilation emitted `dist/` file list |
| 16 | [16-automated-test-results.png](./screenshots/16-automated-test-results.png) | `node:test` results (`10/10` passed) |

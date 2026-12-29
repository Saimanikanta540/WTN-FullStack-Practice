# Day 34 — Live Demonstration Guide (5–7 Minutes)

> **Note:** No demonstration video file was recorded. This guide provides the exact live walkthrough sequence and concise speaking notes for the practical evaluation.

---

## Pre-Demo Checklist
1. Confirm MySQL 8.0 (`studentdb`) is running with `DB_PASSWORD` set.
2. Start backend: `cd Day-04-Exception-Handling && .\mvnw.cmd spring-boot:run -DskipTests` (port `8000`).
3. Start frontend: `cd Day-34-Angular-Mini-Project && npm start` (port `4200`).
4. Open `http://localhost:4200/` in Chrome (desktop width `1440×900`).

---

## Walkthrough Sequence

1. **Introduce EduManage (0:20)** — *"EduManage is a full-stack Student Management System built with Angular 21, Angular Material 21, Spring Boot 4.2.1, and MySQL 8.0."*
2. **Problem statement & architecture (0:30)** — Explain why the browser talks to Spring Boot via `/api` (proxy) instead of MySQL directly, and mention the reused unmodified Day-04 backend.
3. **Dashboard overview (0:30)** — Show `/dashboard` (`MatToolbar`, `MatSidenav`, `API Connected` pill, live KPI cards, department distribution bars, pass/fail breakdown computed from real MySQL data).
4. **Student directory (0:30)** — Click **Students**; point out the 8-column `MatTable`, marks progress bars, grade/PASS-FAIL badges, and action icons.
5. **Search, filters, sorting & pagination (0:45)** — Search by name, filter by **Computer Science**, filter **Pass (≥40)**, clear filters, sort **Marks** numerically, change page size `5 → 10`, and click **Next Page**.
6. **Form validation (0:45)** — Open **Reactive Form**, click **Register Student** empty (show `mat-error`), enter an invalid email and marks `140` — emphasize **zero invalid POST requests** are sent.
7. **Create temporary student (0:30)** — Enter a fictional record (e.g., `Demo Student`, `demo.live@example.test`, `91`, `Computer Science`), submit, and show the `MatSnackBar` and server-generated ID.
8. **Student details & refresh persistence (0:30)** — Open `/students/:id`, refresh the browser (`F5`), and confirm data persists from MySQL.
9. **Reactive edit (0:30)** — Click **Edit Student**, update marks `91 → 96`, save, and show updated `96 / 100` on the details card.
10. **Material delete confirmation (0:45)** — Return to **Students**, click Delete icon → click **Cancel** (unchanged) → press **Escape** (unchanged) → open again and click **Confirm Delete** → row disappears and `MatSnackBar` confirms removal.
11. **Learning Archive & Forms Comparison (0:30)** — Open **Forms Comparison**, then **Learning Archive** to show preserved Days 25–30 demos (`StudentComponent` with optimized CSS under `4 kB`).
12. **Responsive mobile view (0:30)** — Resize DevTools to `390×844`, toggle the `MatSidenav` `over` drawer, and show zero horizontal page overflow.
13. **Verification evidence (0:45)** — Show `results/build-output.txt` (`493.03 kB` initial, **0 warnings**), `results/performance-comparison.md` (**`-18.36%`** vs Day-33), `results/test-results.txt` (**`30/30` files, `60/60` tests, `0` icon errors**), `results/newman-output.txt` (**`14` requests**), and `results/mysql-integrity-verification.txt`.
14. **Cleanup verification (0:15)** — Confirm the temporary demo student was deleted and the `12` baseline MySQL records remain unchanged.

# EduManage — 5-Minute Evaluator Demo Guide

## 0. Before Starting
- Ensure MySQL (`3306`), Kafka (`9092`), Eureka (`8761`), Student (`8081`), Course (`8082`), Marks (`8083`), API Gateway (`18080` or `8080`), and Vite (`5173`) are running.

## 1. Dashboard & Connectivity (0:00 – 0:45)
1. Open `http://localhost:5173/`.
2. Show the four live KPI cards (Total Students, Total Courses, Marks Records, Departments) and three `Connected` microservice badges.
3. Explain why no "Recent Activity" widget is fabricated (no creation timestamp column in `Student.java`).

## 2. Simulated Authentication & Protected Routes (0:45 – 1:15)
1. Click **Students** in the sidebar while signed out → redirects to `/login`.
2. Click **Use Demo Credentials** (`student@example.com` / `Student@123`) → **Login** → automatically returns to `/students`.
3. Note clearly that Demo Auth guards frontend routes only (no backend auth / no fake JWT).

## 3. Register, Persist & Search (1:15 – 2:30)
1. Click **Register Student** → submit blank to show required field errors.
2. Submit a unique fictional student (`CSE`) → navigates to `/students/{id}` with generated MySQL ID.
3. Refresh the browser (`F5`) → student persists directly from MySQL.
4. Go to **Marks & Events** → show the live `STUDENT_REGISTERED` Kafka event consumed by `marks-service-group`.
5. Open **Students** → type the name in the server-side search box (`/api/students/name/{q}`).

## 4. Update & Delete (2:30 – 3:30)
1. Open the student profile → click **Edit Student** → change department to `ECE` → **Save Changes**.
2. Click **Delete Student** → click **Cancel** (verify record stays) → click **Delete Student** → **Confirm Delete**.
3. Confirm redirect to `/students` and verify the student is gone (`GET` returns `404`).

## 5. Outage Recovery (3:30 – 4:15)
1. Stop API Gateway briefly → refresh Dashboard → show honest `Unavailable` status across KPIs and service badges (no fake fallback records).
2. Restart API Gateway → click **Refresh All** → confirm recovery to `Connected`.

## 6. Tabbed React Learning Lab (4:15 – 5:00)
1. Open **Learning Lab** in the sidebar.
2. Click through **Components & JSX**, **Props & State**, **Events & Refs**, **Lifecycle**, **Forms**, **HOC & Render Props**, and **Context & Router**.
3. Highlight that Learning Lab uses isolated sample data and never writes to MySQL.

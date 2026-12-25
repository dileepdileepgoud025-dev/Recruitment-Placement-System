# Recruitment & Placement Management System

A starter MVP using React (Vite), Spring Boot, Spring Security/JWT, Spring Data JPA and MySQL.

## Roles
- STUDENT: browse jobs, apply, view own applications.
- RECRUITER: create/manage own jobs, view applications, update application status.
- ADMIN: view basic system statistics and users.

## Requirements
- Java 21
- MySQL 8+
- Node.js 20+
- Maven Wrapper is included in a Spring Initializr project; if absent, use installed Maven.

## 1. Database
Create a database:
```sql
CREATE DATABASE placement_db;
```
Set `backend/src/main/resources/application.properties` to your MySQL username/password.

## 2. Backend
Open a terminal in `backend` and run:
```powershell
.\mvnw.cmd spring-boot:run
```
If the wrapper is not present, run `mvn spring-boot:run`.

Backend: http://localhost:8080



## 3. Frontend
Open another terminal in `frontend`:
```powershell
npm install
npm run dev
```
Frontend: http://localhost:5173

## 4. First admin account
Public registration deliberately does NOT allow ADMIN. Register a student/recruiter through the UI.
To create an admin for local development, update that user's role_id to the ADMIN row using MySQL:
```sql
SELECT * FROM roles;
SELECT user_id,email,role_id FROM users;
-- Set role_id to the ADMIN role_id returned above:
UPDATE users SET role_id = <ADMIN_ROLE_ID> WHERE email = 'your-email@example.com';
```
Then log in again to obtain a token.

## API overview
- POST `/api/auth/register` body: `{ "fullName":"...", "email":"...", "password":"...", "role":"STUDENT" }`
- POST `/api/auth/login` body: `{ "email":"...", "password":"..." }`
- GET `/api/jobs` public authenticated list
- POST `/api/jobs` recruiter
- PUT `/api/jobs/{id}` recruiter owner
- DELETE `/api/jobs/{id}` recruiter owner
- POST `/api/jobs/{id}/apply` student
- GET `/api/applications/my` student
- GET `/api/jobs/{id}/applications` recruiter owner
- PATCH `/api/applications/{id}/status` recruiter owner body `{ "status":"SHORTLISTED" }`
- POST `/api/applications/{id}/interviews` recruiter owner body `{ "scheduledAt":"2027-01-10T10:00:00", "meetingLink":"https://..." }`
- GET `/api/interviews/my` student/recruiter
- GET `/api/admin/stats` admin

## Important
This is a learning/resume MVP, not a production deployment. Before production, add email verification, password reset, audit logging, pagination, rate limiting, stronger validation, secure secret management, HTTPS, file upload scanning, and tests. Never commit real passwords or JWT secrets.

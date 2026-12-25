# Recruitment & Placement Management System

A full-stack web application designed to simplify the campus recruitment and placement process by connecting students, recruiters, and administrators through a centralized platform.

## 🚀 Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Java 21
- Spring Boot
- Spring Security
- JWT Authentication
- Spring Data JPA
- Maven

**Database & Tools**
- MySQL 8+
- Postman
- Git & GitHub
- IntelliJ IDEA / VS Code

## 👥 User Roles & Features

### 🎓 Student
- Register and log in securely.
- Browse available job opportunities.
- Search and filter jobs.
- Apply for job opportunities.
- View application status.
- Manage personal and academic profile.
- Upload and download resume (PDF).
- View scheduled interviews.

### 💼 Recruiter
- Register and log in.
- Create job opportunities.
- View applications for posted jobs.
- Shortlist or reject candidates.
- Schedule interviews.
- Manage recruitment activities.

### 🛡️ Admin
- Access the admin dashboard.
- View basic system statistics.
- Monitor platform users and activities.

## ✨ Key Features

- JWT-based authentication and authorization.
- Role-based access control.
- RESTful API architecture.
- MySQL database integration.
- Student profile management.
- Resume upload and download.
- Job search and filtering.
- Application status management.
- Interview scheduling.

## 📁 Project Structure

```text
Recruitment-Placement-System/
│
├── backend/
│   ├── src/main/java/com/placement/management/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── repository/
│   │   ├── security/
│   │   └── service/
│   ├── src/main/resources/
│   ├── pom.xml
│   └── mvnw.cmd
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── style.css
│   ├── package.json
│   └── index.html
│
├── database/
│   └── placement_db.sql
│
├── postman/
│   └── Placement-Management.postman_collection.json
│
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

- Java 21
- MySQL 8+
- Node.js 20+
- Git

### 1. Clone the repository

```bash
git clone https://github.com/dileepdileepgoud025-dev/Recruitment-Placement-System.git
```

Navigate into the project:

```bash
cd Recruitment-Placement-System/Recruitment-Placement-System
```

### 2. Database Setup

Open MySQL and execute:

```sql
CREATE DATABASE placement_db;
```

You can also use the SQL script inside the `database` folder.

Configure your database credentials in:

`backend/src/main/resources/application.properties`

Do not commit real passwords or JWT secrets.

### 3. Start the Backend

Open a terminal:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend URL:

http://localhost:8080

### 4. Start the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 🔐 Authentication & Authorization

The application uses Spring Security and JWT authentication.

- Passwords are stored using BCrypt hashing.
- JWT tokens authenticate protected API requests.
- Role-based authorization restricts access to Student, Recruiter, and Admin functionality.
- Public registration does not allow users to register as Admin.

For local development, an existing user's role can be changed to ADMIN through MySQL using the role ID in the `roles` table.

## 🧪 API Testing

The Postman collection is available at:

`postman/Placement-Management.postman_collection.json`

Import this collection into Postman to test the backend APIs.

## 🔮 Future Improvements

- Email verification and password reset.
- Advanced job recommendation system.
- Pagination and advanced filtering.
- Automated testing.
- Deployment to cloud infrastructure.
- Email notifications.
- Resume parsing and candidate matching.

## 👨‍💻 Project Information

**Project:** Recruitment & Placement Management System

**Type:** Full Stack Web Application

**Architecture:** React Frontend + Spring Boot REST API + MySQL Database

**Purpose:** Learning, practical development, and demonstration of full-stack Java development skills.

---

*This project is a learning and resume portfolio MVP. Additional security hardening, testing, and deployment configuration are required before production use.*
## 📸 Application Screenshots

### Student Dashboard
![Student Dashboard](screenshots/student-dashboard.png)

### Recruiter Dashboard
![Recruiter Dashboard](screenshots/recruiter-dashboard.png)

### Student Profile
![Student Profile](screenshots/student-profile.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)
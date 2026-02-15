# BookHub

> A modern, full-stack Library Management System connecting communities through books.

**BookHub** is a comprehensive application designed to streamline library operations. It features secure user authentication, role-based access control (Admin/User), and a dynamic catalog for borrowing and reserving books.

---

## Tech Stack

This project utilizes a robust monolithic architecture with a decoupled frontend and backend.

### **Backend (Spring Boot)**
* **Core:** Java 21, Spring Boot 3
* **Security:** Spring Security 6, JWT (Stateless Authentication)
* **Data:** Spring Data JPA, Hibernate, SQL Server (Prod), H2 (Test)
* **Tools:** Lombok, Gradle, Bean Validation

### **Frontend (Angular)**
* **Framework:** Angular 19 (Standalone Components)
* **Styling:** SCSS / CSS
* **Architecture:** Reactive Forms, Signals, Proxy Configuration

---

## Project Structure

This repository is a **Monorepo** containing both the client and server applications:

* `backend/` - The Spring Boot API server.
* `frontend/` - The Angular Single Page Application (SPA).

---

## Getting Started

Follow these instructions to run the full stack locally.

### Prerequisites
* **Java JDK 21** or higher
* **Node.js** (v18 or higher) & **NPM**
* **Git**

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/book-hub.git](https://github.com/YOUR_USERNAME/book-hub.git)
cd book-hub
```

### 2. Start the Backend Server
Open a terminal, navigate to the backend folder, and run the app:
```bash
cd backend
# Linux/Mac
./gradlew bootRun

# Windows
.\gradlew.bat bootRun
```
The API will be available at http://localhost:8080

### 3. Start the Frontend Client
Open a new terminal tab, navigate to the frontend folder, install dependencies, and serve:
```bash
cd frontend
npm install
ng serve --proxy-config proxy.conf.json
```
The application will be accessible at http://localhost:4200


---

## Key Features
Secure Auth: JWT-based login and registration system.

Role Management: Distinct interfaces for Administrators and standard Users.

Book Catalog: Browsing, searching, and filtering capabilities.

Borrowing System: Workflow to borrow and return books with availability tracking.

---

## Running Tests
Backend (JUnit/Mockito):
```bash
cd backend
./gradlew test
```

Frontend (Karma/Jasmine):
```bash
cd frontend
ng test
```











> *"Documentation specific to the Java API. For the global project overview, see the root README."*

# BookHub – Backend

Backend for the **BookHub** application, a community library system.
This is a secure **REST API** that handles the management of users, roles, books, reservations, and borrowing records.

## Technical Stack

* **Java 21**
* **Spring Boot 3** (Web, Data JPA, Security)
* **Security:** JWT (JSON Web Token) & Spring Security
* **Tools:** Lombok, Bean Validation, Gradle
* **Database:**
    * SQL Server (Production)
    * H2 (Tests)

## Architecture

The application follows a **Layered Architecture**:
* Controller
* Service
* Repository
* Entity
* DTO
* Security

## Configuration

Sensitive variables (database credentials, JWT secrets) are defined in a local **`.env`** file.

## Getting Started

### Development Startup
To run the application in development mode:
```bash
./gradlew bootRun
```
The API will be available at: http://localhost:8080

### Build
To build the project:
```bash
./gradlew clean build
```

### Tests
To run the unit and integration tests:
```bash
./gradlew test
```













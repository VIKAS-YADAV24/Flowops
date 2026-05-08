# FlowOps — Business Process Workflow Automation System

A full-stack workflow automation platform built with **Spring Boot 3** (Java 21) and **React 18** (TypeScript).

---

## 🏗 Architecture

```
workflow-system/
├── backend/          # Spring Boot 3 REST API
│   └── src/main/java/com/workflow/
│       ├── config/        # Security, WebSocket, DataSeeder
│       ├── controller/    # Auth, Workflow, Task, Notification, User
│       ├── dto/           # Request/Response DTOs
│       ├── entity/        # JPA Entities
│       ├── repository/    # Spring Data JPA Repositories
│       ├── security/      # JWT utils, UserDetails, AuthFilter
│       └── service/       # Business logic
└── frontend/         # React 18 + TypeScript SPA
    └── src/
        ├── components/    # Layout, WorkflowCard, Badges
        ├── context/       # AuthContext (JWT state)
        ├── pages/         # Dashboard, Workflows, Tasks, Analytics, Notifications
        └── services/      # API fetch layer
```

---

## ✨ Features

| Feature | Details |
|---|---|
| **Authentication** | JWT login/register, BCrypt passwords, role-based access |
| **RBAC** | ADMIN · MANAGER · EMPLOYEE · VIEWER with Spring Security `@PreAuthorize` |
| **Workflows** | Create, manage, status transitions, completion tracking |
| **Tasks** | Kanban board + list view, priority, assignee, due dates |
| **Approvals** | Managers can approve/reject pending workflows inline |
| **Analytics** | Donut charts, bar charts, completion rate, activity heatmap |
| **Notifications** | Real-time WebSocket push + persistent, mark-as-read |
| **Real-time** | STOMP over SockJS WebSocket for live notification delivery |

---

## 🚀 Quick Start

### Prerequisites
- Java 21+
- Maven 3.8+
- Node.js 18+ & npm

### 1. Backend

```bash
cd backend
mvn spring-boot:run
```

Backend starts on **http://localhost:8080**

If you see `Port 8080 was already in use`, either stop the existing process or run backend on another port:

```bash
cd backend
SERVER_PORT=8081 mvn spring-boot:run
```

H2 Console: **http://localhost:8080/h2-console**
- JDBC URL: `jdbc:h2:mem:workflowdb`
- Username: `sa` / Password: *(empty)*

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

Frontend starts on **http://localhost:3000**
(The `"proxy": "http://localhost:8080"` in package.json proxies all `/api` calls to the backend.)

### 3. API Smoke Test (quick functional check)

Run this after backend startup to verify login and key API endpoints:

```bash
./scripts/smoke-test.sh
```

Optional base URL override:

```bash
./scripts/smoke-test.sh http://localhost:8081
```

---

## 🔐 Demo Credentials

| Role     | Username  | Password    | Permissions |
|----------|-----------|-------------|-------------|
| Admin    | `admin`   | `admin123`  | Full access, user management |
| Manager  | `manager` | `manager123`| Create/manage workflows, approve |
| Employee | `john`    | `john123`   | View assigned tasks/workflows |
| Employee | `sarah`   | `sarah123`  | View assigned tasks/workflows |
| Viewer   | `viewer`  | `viewer123` | Read-only access |

---

## 🌐 API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login → JWT token |
| POST | `/api/auth/register` | Register new user |
| GET  | `/api/auth/me` | Current user info |

### Workflows
| Method | Path | Auth Required |
|--------|------|---------------|
| GET | `/api/workflows` | Any |
| GET | `/api/workflows/{id}` | Any |
| POST | `/api/workflows` | EMPLOYEE+ |
| PATCH | `/api/workflows/{id}/status` | MANAGER+ |
| DELETE | `/api/workflows/{id}` | ADMIN |
| GET | `/api/workflows/analytics` | Any |

### Tasks
| Method | Path | Auth Required |
|--------|------|---------------|
| GET | `/api/tasks` | Any (filtered by role) |
| POST | `/api/tasks` | Any |
| PATCH | `/api/tasks/{id}/status` | Any |

### Notifications
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notifications` | All user notifications |
| GET | `/api/notifications/unread-count` | Unread badge count |
| PATCH | `/api/notifications/{id}/read` | Mark single read |
| PATCH | `/api/notifications/mark-all-read` | Mark all read |

### Users
| Method | Path | Auth Required |
|--------|------|---------------|
| GET | `/api/users` | MANAGER+ |
| GET | `/api/users/me` | Any |
| PATCH | `/api/users/me` | Any |

---

## 🔄 Workflow Status Machine

```
DRAFT → ACTIVE → IN_PROGRESS → PENDING_APPROVAL → COMPLETED
                     ↓                ↓
                  ON_HOLD          REJECTED → IN_PROGRESS
                     ↓
                 CANCELLED
```

---

## 📦 Tech Stack

**Backend**
- Spring Boot 3.2 / Java 21
- Spring Security 6 + JWT (JJWT 0.11)
- Spring Data JPA + H2 (swap for PostgreSQL in prod)
- Spring WebSocket (STOMP)
- Lombok, Bean Validation

**Frontend**
- React 18 + TypeScript
- React Router v6
- Fetch API (native, no axios dependency)
- CSS Variables theming (dark mode)
- Syne + DM Sans fonts (Google Fonts)

---

## 🛠 Production Setup

### Switch to PostgreSQL
In `application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/workflowdb
spring.datasource.username=postgres
spring.datasource.password=yourpassword
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
```

Add to `pom.xml`:
```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```

### Build for Production
```bash
# Build frontend
cd frontend && npm run build

# Copy build to Spring Boot static folder
cp -r build/ ../backend/src/main/resources/static/

# Package backend JAR (serves frontend too)
cd ../backend && mvn clean package -DskipTests
java -jar target/workflow-system-1.0.0.jar
```

---

## 📁 Key Files Reference

| File | Purpose |
|------|---------|
| `SecurityConfig.java` | CORS, JWT filter chain, role guards |
| `JwtUtils.java` | Token generation & validation |
| `DataSeeder.java` | Demo data on startup |
| `WorkflowService.java` | Core business logic |
| `NotificationService.java` | Push via WebSocket + persist |
| `AuthContext.tsx` | React JWT state management |
| `api.ts` | All REST calls with auth header |
| `index.css` | Full design system (CSS variables) |

# Task Management System

A full-stack task management application with a React frontend and Spring Boot backend REST API. 
Built with OAuth2/Keycloak authentication, Apache Kafka event streaming, MongoDB persistence, 
Spring WebFlux reactive programming, and Docker containerization.

---

## Tech Stack

### Backend
- **Java 21**
- **Spring Boot 4** with **Spring WebFlux** (reactive, non-blocking I/O)
- **Spring Security** with **OAuth2 Resource Server** (JWT validation)
- **MongoDB 7.0** (reactive drivers)
- **Apache Kafka 7.5.0** - event-driven architecture
- **Maven** - build tool
- **Docker** & **Docker Compose** - containerization

### Frontend
- **React 19** with **Vite**
- **react-oauth2-code-pkce** - OAuth2 PKCE authentication
- **react-router-dom** - client-side routing and protected routes
- **Axios** - HTTP client
- **Vitest** - unit testing

### Authentication & Identity
- **Keycloak 26.5.7** - OpenID Connect / OAuth2 identity provider
- **Realm roles** - ADMIN, USER-based access control
- **JWT tokens** - secure API communication

---

## Prerequisites

### Running with Docker (Recommended)
- **Docker Desktop** or **Rancher Desktop** (with container runtime support)

### Running Locally (Without Docker)
- **Java 21+**
- **Maven 3.9+** (or use included `mvnw` wrapper)
- **Node.js 22+** and **npm** (for React frontend)
- **MongoDB 7.0+** running on `localhost:27017`
- **Apache Kafka 7.5.0+** with Zookeeper, running on `localhost:9092`
- **Keycloak 26.5.7** running on `localhost:8443`

---

## Project Structure

```
task-management-system/                          # Backend Spring Boot application
├── src/main/java/org/example/taskmanagementsystem/
│   ├── controller/                # REST API endpoints (@RestController, WebFlux Mono/Flux)
│   ├── dto/                       # Request/response DTOs (CreateTaskRequest, UpdateTaskRequest, TaskDto)
│   ├── exception/                 # Global exception handling (TaskNotFoundException)
│   ├── kafka/                     # Kafka producer (TaskEventProducer) and consumer
│   ├── mapper/                    # Object mapping (TaskMapper)
│   ├── model/                     # MongoDB document models (Task, Counter)
│   ├── repository/                # Reactive MongoDB repositories (TaskRepository)
│   ├── security/                  # Security configuration
│   │   ├── SecurityConfig.java               # OAuth2 JWT validation, CORS, role-based authorization
│   │   └── KeycloakJwtAuthenticationConverter.java # JWT → Spring Security principal conversion
│   ├── service/                   # Business logic
│   │   ├── TaskService.java       # Service interface
│   │   └── impl/TaskServiceImpl.java  # Task operations, ownership checks
│   ├── util/                      # Enums (TaskStatus, TaskPriority)
│   └── TaskManagementSystemApplication.java  # Spring Boot main entry point
├── src/main/resources/
│   ├── application.properties     # MongoDB, Kafka, Keycloak config
├── keycloak/import/               # Keycloak realm configuration
│   └── realm-export.json          # Pre-configured realm with USER, ADMIN roles
├── nginx.conf                     # Nginx reverse proxy config
├── docker-compose.yml             # Multi-container orchestration
└── Dockerfile                     # Spring Boot application container

task-management-system-react/                   # Frontend React application
├── src/
│   ├── App.jsx                    # Main app router and protected route wrapper
│   ├── main.jsx                   # React entry point with AuthContext setup
│   ├── api/
│   │   └── taskApi.js             # Axios service for OAuth2-authenticated API calls
│   ├── auth/                      # Authentication & authorization
│   │   ├── authConfig.js          # Keycloak OAuth2 configuration (PKCE)
│   │   ├── permission.js          # Role & ownership permission checks
│   │   └── ProtectedRoute.jsx     # Route guard requiring USER or ADMIN role
│   ├── components/                # Reusable UI components
│   │   └── PriorityBadge.jsx      # Visual priority indicator
│   ├── constants/                 # Priority, status, column configs
│   ├── layouts/
│   │   └── AppLayout.jsx          # Main layout with navigation
│   ├── pages/                     # Full page components
│   │   ├── home/HomePage.jsx      # List and manage tasks with kanban columns
│   │   ├── createTask/CreateTaskPage.jsx  # Create new task form
│   │   ├── taskDetails/TaskDetailsPage.jsx # View/edit single task, ownership check
│   │   ├── forbidden/ForbiddenPage.jsx    # 403 access denied page
│   │   └── notFoundPage/NotFoundPage.jsx  # 404 error page
│   ├── tests/                     # Vitest unit tests for components
│   └── utils/
│       └── formatDate.jsx         # Utility functions
├── public/                        # Static assets
├── nginx.conf                     # Production Nginx configuration for React SPA
├── Dockerfile                     # Node.js build + Nginx production server
├── vite.config.js                 # Vite build configuration
├── eslint.config.js               # ESLint configuration
├── package.json                   # Dependencies and build scripts
└── index.html                     # HTML entry point
```

---

## Architecture Overview

```
┌────────────────────────────────────────────────────────────────────────┐
│                         React Frontend (Port 5173)                      │
│  ├─ OAuth2 PKCE flow with Keycloak                                     │
│  ├─ Protected Routes (ProtectedRoute.jsx)                              │
│  ├─ Role-based UI (USER, ADMIN)                                        │
│  └─ Axios interceptors for JWT token injection                         │
└────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌────────────────────────────────────────────────────────────────────────┐
│                    Nginx Reverse Proxy (Port 5173)                      │
│                  (Running React SPA + serving static)                   │
└────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌────────────────────────────────────────────────────────────────────────┐
│                   Spring Boot Backend (Port 8080)                       │
│  ├─ Spring WebFlux (Reactive, non-blocking)                            │
│  ├─ Spring Security + OAuth2 Resource Server                           │
│  ├─ JWT token validation (from Keycloak)                               │
│  ├─ Role-based authorization (@hasAnyRole)                             │
│  ├─ Ownership-based authorization (createdBy check)                    │
│  ├─ REST API: /api/tasks/* (protected endpoints)                       │
│  └─ CORS: Allows localhost:5173                                        │
└────────────────────────────────────────────────────────────────────────┘
                                    ↓
        ┌───────────────────────────┼───────────────────────────┐
        ↓                           ↓                           ↓
┌────────────────┐         ┌─────────────────┐         ┌────────────────┐
│  Keycloak      │         │  MongoDB        │         │  Apache Kafka  │
│  (Port 8443)   │         │  (Port 27017)   │         │  (Port 9092)   │
│                │         │                 │         │                │
│ Realm:         │         │ Collection:     │         │ Topic:         │
│ internship-    │         │ task-management │         │ task-events    │
│ task-realm     │         │                 │         │                │
│                │         │ Auth:           │         │ Event types:   │
│ Roles:         │         │ (no auth)       │         │ TASK_CREATED   │
│ - USER         │         │                 │         │ TASK_UPDATED   │
│ - ADMIN        │         │ No explicit     │         │ TASK_DELETED   │
│                │         │ indexes defined │         │                │
│ Clients:       │         │                 │         │ Consumer group:│
│ - task-        │         │                 │         │ task-group     │
│   frontend     │         │                 │         │                │
│ - task-backend │         │                 │         │                │
└────────────────┘         └─────────────────┘         └────────────────┘
```

---

## Authentication & Authorization

### Overview

This application uses **OAuth2 / OpenID Connect (OIDC)** with **Keycloak** for secure authentication and role-based authorization.

#### Frontend Flow (React)
1. User visits `http://localhost:5173`
2. `ProtectedRoute` checks for valid OAuth2 token
3. If no token exists → redirect to Keycloak login page
4. User logs in with username & password
5. Keycloak redirects back with authorization code (PKCE flow)
6. React exchanges code for **JWT access token** and **refresh token**
7. JWT is stored in memory (not localStorage for security)
8. All API requests include JWT in `Authorization: Bearer {token}` header
9. If token expires, refresh token is used to obtain new token
10. Roles (USER, ADMIN) are extracted from JWT's `realm_access.roles` claim

#### Backend Flow (Spring Boot)
1. Incoming request to `/api/tasks/**` must include valid JWT
2. Spring Security validates JWT signature against Keycloak's public keys
3. `KeycloakJwtAuthenticationConverter` extracts username and realm roles
4. Converts Keycloak roles to Spring `GrantedAuthority` objects (e.g., `ROLE_USER`, `ROLE_ADMIN`)
5. `SecurityConfig` allows access only if user has `ROLE_USER` or `ROLE_ADMIN`
6. Controller method receives `@AuthenticationPrincipal Jwt jwt`
7. Service layer can check ownership: `task.createdBy == jwt.getClaimAsString("preferred_username")`

### Keycloak Realm Configuration

**Realm Name:** `internship-task-realm`
- **Access Token Lifespan:** 30 minutes (1800 seconds)
- **Offline Token Lifespan:** 30 days
- **SSO Session Idle Timeout:** 30 minutes

**Roles (Realm-level):**
| Role    |                            Description                               |
|---------|----------------------------------------------------------------------|
| `USER`  | Standard user - can create, read, update own tasks; delete own tasks |
| `ADMIN` | Administrator - can create, read, update, delete ANY task            |

**Client Configuration:**

#### Frontend Client (`task-frontend`)
- **Client ID:** `task-frontend`
- **Client Type:** Public (no client secret - PKCE flow)
- **Valid Redirect URIs:** `http://localhost:5173`
- **Post Logout Redirect URIs:** `http://localhost:5173`
- **Web Origins:** `http://localhost:5173`
- **Protocol:** OpenID Connect (OIDC)

#### Backend Client (`task-backend`)
- **Client ID:** `task-backend`
- **Client Type:** Confidential (has client secret)
- **Client Secret:** Auto-generated (stored securely)
- **Valid Redirect URIs:** `/*`
- **Web Origins:** `/*`
- **Protocol:** OpenID Connect (OIDC)
- **Service Account:** Enabled (for backend-to-backend communication)
- **Direct Access Grants:** Enabled (for resource owner password flow if needed)

### Credentials for Testing

During local development, use Keycloak admin console:
- **Admin Console:** `http://localhost:8443/admin` (when running locally)
- **Admin Username:** `admin`
- **Admin Password:** `admin`
- **Realm:** `internship-task-realm`

Pre-configured test users (in realm-export.json):
- **No pre-configured users** - Create users manually in Keycloak admin console
- Assign `USER` or `ADMIN` roles as needed for testing
- Example: Create user `testuser` with password `password` and assign `USER` role

(Create additional users in Keycloak admin console as needed)

---

## Protected Routes & Frontend Security

### ProtectedRoute Component

Located at `src/auth/ProtectedRoute.jsx`, this component wraps protected pages:

```jsx
export function ProtectedRoute() {
    const { token, tokenData, loginInProgress, logIn } = useContext(AuthContext);

    if (loginInProgress) return <div>Loading...</div>;
    if (!token || !tokenData) {
        logIn(); // Redirect to Keycloak login
        return <div>Redirecting to login...</div>;
    }

    const roles = tokenData?.realm_access?.roles ?? [];
    if (!canAccessApp(roles)) return <Navigate to="/forbidden" />;

    return <Outlet />;
}
```

**Functionality:**
- Checks if user is authenticated (has valid token)
- Extracts realm roles from JWT's `realm_access` claim
- Calls `canAccessApp(roles)` to verify user has USER or ADMIN role
- If no roles → redirects to `/forbidden` page
- If authenticated with valid roles → allows access to nested routes

### App Routing

Protected routes in `src/App.jsx`:

```jsx
<Route element={<ProtectedRoute/>}>
    <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/create-task" element={<CreateTaskPage />} />
        <Route path="/tasks/:taskId" element={<TaskDetailsPage />} />
        <Route path="*" element={<NotFoundPage />} />
    </Route>
</Route>
```

**Access Control:**
- `/` (HomePage) - requires USER or ADMIN role
- `/create-task` (CreateTaskPage) - requires USER or ADMIN role
- `/tasks/:taskId` (TaskDetailsPage) - requires USER or ADMIN role; page checks ownership
- `/forbidden` - publicly accessible (shown when user lacks required roles)

### Permission Checks

Helper functions in `src/auth/permission.js`:

```javascript
// Check if owner or admin
export const isOwnerOrAdmin = (roles, username, task) => {
    const isAdmin = roles.includes(ROLES.ADMIN);
    const isOwner = task?.createdBy === username;
    return isAdmin || isOwner;
};

// Check if user can access app
export const canAccessApp = (roles) => {
    return roles.includes(ROLES.USER) || roles.includes(ROLES.ADMIN);
};
```

**Usage in Components:**
- TaskDetailsPage checks `isOwnerOrAdmin()` before showing edit/delete buttons
- CreateTaskPage uses authenticated username from `tokenData.preferred_username`
- HomePage displays tasks but only allows modification of owned tasks (for regular users)

---

## Ownership Restriction & Backend Authorization

### Task Ownership Model

Each task document in MongoDB includes:

```json
{
  "taskId": "TASK-0001",
  "title": "Sample Task",
  "description": "Task desc",
  "status": "PENDING",
  "priority": "HIGH",
  "dueDate": "2026-03-20",
  "createdAt": "2026-03-16T10:00:00",
  "updatedAt": "2026-03-16T10:00:00",
  "createdBy": "john",
  "updatedBy": "john",
}
```

### Update & Delete Authorization

In `TaskServiceImpl`, both `updateTask()` and `deleteTask()` call `checkOwnershipOrAdmin()`:

```java
private void checkOwnershipOrAdmin(Task task, Jwt jwt) {
    String username = jwt.getClaimAsString("preferred_username");
    
    // Extract ADMIN role from Keycloak realm_access
    boolean isAdmin = false;
    Map<String, Object> realmAccess = jwt.getClaim("realm_access");
    if (realmAccess != null && realmAccess.get("roles") instanceof Collection<?> roles) {
        isAdmin = roles.contains("ADMIN");
    }
    
    // Allow if ADMIN or task owner
    if (!isAdmin && !username.equals(task.getCreatedBy())) {
        throw new ResponseStatusException(
            HttpStatus.FORBIDDEN, 
            "You are not allowed to modify this task"
        );
    }
}
```

**Authorization Rules:**
- **Create (`POST /api/tasks`)** - Any authenticated USER or ADMIN
- **Read All (`GET /api/tasks`)** - Any authenticated USER or ADMIN
- **Read One (`GET /api/tasks/{taskId}`)** - Any authenticated USER or ADMIN
- **Update (`PUT /api/tasks/{taskId}`)** - Only ADMIN or task creator (createdBy)
- **Delete (`DELETE /api/tasks/{taskId}`)** - Only ADMIN or task creator (createdBy)

**Response if not authorized:**
```json
{
  "status": 403,
  "error": "Forbidden",
  "message": "You are not allowed to modify this task",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "path": "/api/tasks/TASK-0001"
}
```

---

## Running with Docker

### 1. Clone and Navigate to Project

```bash
git clone git@gitlab-ssh.endava.com:Shir-Cheng.Ng/task-management-system.git
cd task-management-system
```

### 2. Build and Start All Services

```bash
docker-compose up --build
```

This command:
- Builds the Spring Boot backend (Java 21 → compiled JAR)
- Builds the React frontend (Node.js → static files + Nginx server)
- Starts all 6 containers in dependency order:
  1. **Zookeeper** - Kafka coordination
  2. **Kafka** - Event streaming (waits for Zookeeper health check)
  3. **MongoDB** - Database
  4. **Keycloak** - Identity provider (imports realm config from `keycloak/import/realm-export.json`)
  5. **Spring Boot** - REST API (waits for MongoDB, Kafka, Keycloak)
  6. **React** - Frontend (Nginx serves SPA)

**Startup time:** ~30-60 seconds for all services to be healthy

### 3. Access the Application

#### Frontend
- **URL:** `http://localhost:5173`
- **Served by:** Nginx container (React SPA)

#### Backend REST API
- **URL:** `http://localhost:8080`
- **Endpoints:** `http://localhost:8080/api/tasks`

#### Keycloak Admin Console
- **URL:** `http://localhost:8443/admin`
- **Realm:** `internship-task-realm`
- **Admin Username:** `admin`
- **Admin Password:** `admin`

#### MongoDB (Direct Access)
- **Connection String:** `mongodb://localhost:27017/task-management`
- **Database:** `task-management`
- **Credentials:** None (default Docker setup, no authentication)

#### Kafka (View Topics & Messages)
```bash
# List topics
docker exec kafka kafka-topics --list --bootstrap-server localhost:9092

# View messages in task-events topic
docker exec kafka kafka-console-consumer --bootstrap-server localhost:9092 \
    --topic task-events --from-beginning
```

### 4. Stop and Clean Up

```bash
# Stop all containers (volumes preserved)
docker-compose down

# Stop and delete all data (volumes removed)
docker-compose down -v
```

### Docker Compose Services

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| `task-management-system` | Custom (Spring Boot) | 8080 | REST API backend |
| `keycloak` | `quay.io/keycloak/keycloak:26.5.7` | 8443 | Identity provider & auth |
| `mongo` | `mongo:7.0` | 27017 | Document database |
| `zookeeper` | `confluentinc/cp-zookeeper:7.5.0` | 2181 | Kafka coordination |
| `kafka` | `confluentinc/cp-kafka:7.5.0` | 9092 | Event streaming |
| `react-app` | Custom (Node.js + Nginx) | 5173 | React frontend |

### Networking

All containers connect to a custom Docker bridge network named `task-network`:
- Backend can reach Keycloak as `http://keycloak:8080` (Docker DNS)
- Backend can reach MongoDB as `mongodb://mongo:27017` (Docker DNS)
- Services use container names for internal communication
- External clients use `localhost` with published ports

---

---

## API Endpoints

All endpoints require **OAuth2 JWT authentication** (except public endpoints like login).

**Base URL:** `http://localhost:8080/api`

| Method | Endpoint | Auth | Description | Returns |
|--------|----------|------|-------------|---------|
| POST | `/tasks` | USER, ADMIN | Create a new task | 202 Accepted |
| GET | `/tasks` | USER, ADMIN | Get all tasks (no filtering by owner) | 200 OK |
| GET | `/tasks/{taskId}` | USER, ADMIN | Get task by taskId | 200 OK |
| PUT | `/tasks/{taskId}` | OWNER or ADMIN | Update a task | 202 Accepted |
| DELETE | `/tasks/{taskId}` | OWNER or ADMIN | Delete a task | 202 Accepted |

**Authentication Header:**
```
Authorization: Bearer {access_token}
```

(React app automatically injects token in all requests via `api/taskApi.js`)

---

## API Request/Response Examples

### POST /api/tasks — Create Task

**Request:** (required fields)
```json
{
  "title": "Prepare internship report",
  "description": "Complete weekly internship summary",
  "priority": "HIGH",
  "dueDate": "2026-03-20"
}
```

**Response:** `202 Accepted`
```
Create task event sent to Kafka
```

Backend processes:
1. Generates next taskId (e.g., TASK-0001)
2. Publishes TASK_CREATED event to Kafka
3. Event consumer saves task to MongoDB with `createdBy` = authenticated username
4. Returns 202 immediately (async processing)

---

### GET /api/tasks — Get All Tasks

**Response:** `200 OK`
```json
[
  {
    "id": "67d6f1a2b3c4d5e6f7a8b9c0",
    "taskId": "TASK-0001",
    "title": "Prepare internship report",
    "description": "Complete weekly internship summary",
    "status": "PENDING",
    "priority": "HIGH",
    "dueDate": "2026-03-20",
    "createdAt": "2026-03-16T10:00:00",
    "updatedAt": "2026-03-16T10:00:00",
    "createdBy": "john",
    "updatedBy": "john"
  },
  {
    "id": "67d6f1a2b3c4d5e6f7a8b9c1",
    "taskId": "TASK-0002",
    "title": "Code review",
    "description": "Review pull requests",
    "status": "IN_PROGRESS",
    "priority": "MEDIUM",
    "dueDate": "2026-03-18",
    "createdAt": "2026-03-16T11:00:00",
    "updatedAt": "2026-03-16T14:30:00",
    "createdBy": "jane",
    "updatedBy": "jane"
  }
]
```

**Note:** All authenticated users see all tasks (no owner-based filtering on read). 
Frontend applies UI filtering to only show edit/delete buttons for owned tasks.

---

### GET /api/tasks/{taskId} — Get Task by ID

**Request URL:**
```
GET /api/tasks/TASK-0001
```

**Response:** `200 OK`
```json
{
  "id": "67d6f1a2b3c4d5e6f7a8b9c0",
  "taskId": "TASK-0001",
  "title": "Prepare internship report",
  "description": "Complete weekly internship summary",
  "status": "PENDING",
  "priority": "HIGH",
  "dueDate": "2026-03-20",
  "createdAt": "2026-03-16T10:00:00",
  "updatedAt": "2026-03-16T10:00:00",
  "createdBy": "john",
  "updatedBy": "john"
}
```

---

### PUT /api/tasks/{taskId} — Update Task

**Permission:** Only task creator or ADMIN can update.

**Request:**
```
PUT /api/tasks/TASK-0001
Authorization: Bearer {token}

{
  "title": "Prepare internship report - Updated",
  "description": "Complete weekly internship summary with more details",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "dueDate": "2026-03-25"
}
```

**Response:** `202 Accepted`
```
Update task event sent to Kafka
```

**If not owner (and not ADMIN):** `403 Forbidden`
```json
{
  "status": 403,
  "error": "Forbidden",
  "message": "You are not allowed to modify this task",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "path": "/api/tasks/TASK-0001"
}
```

---

### DELETE /api/tasks/{taskId} — Delete Task

**Permission:** Only task creator or ADMIN can delete.

**Request:**
```
DELETE /api/tasks/TASK-0001
Authorization: Bearer {token}
```

**Response:** `202 Accepted`
```
Delete task event sent to Kafka
```

**If task not found:** `404 Not Found`
```json
{
  "path": "/api/tasks/TASK-0003",
  "error": "Not Found",
  "message": "Task not found",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "status": 404
}
```

---

## Task Data Model

| Field | Type | Required | Rules | Example |
|-------|------|----------|-------|---------|
| `id` | String (MongoDB ObjectId) | Auto | Unique per task | `67d6f1a2b3c4d5e6f7a8b9c0` |
| `taskId` | String | Auto | Format: TASK-XXXX, unique sequence | `TASK-0001` |
| `title` | String | Yes | 1-255 chars, alphanumeric + spaces | `"Prepare report"` |
| `description` | String | Yes | Non-empty | `"Complete summary"` |
| `status` | Enum | Yes | PENDING, IN_PROGRESS, COMPLETED | `"PENDING"` |
| `priority` | Enum | Yes | LOW, MEDIUM, HIGH | `"HIGH"` |
| `dueDate` | LocalDate | Yes | Today or future (yyyy-MM-dd) | `"2026-03-20"` |
| `createdAt` | LocalDateTime | Auto | ISO 8601 format | `"2026-03-16T10:00:00"` |
| `updatedAt` | LocalDateTime | Auto | Updated on modification | `"2026-03-16T14:30:00"` |
| `createdBy` | String | Auto | Username from JWT | `"john"` |
| `updatedBy` | String | Auto | Username from JWT | `"jane"` |

---

## Validation Rules

Input validation occurs at the REST controller layer (Spring's `@Valid` with JSR-303 annotations):

| Field | Validation | Error Code |
|-------|-----------|-----------|
| `title` | Non-empty, alphanumeric + spaces only | 400 Bad Request |
| `description` | Non-empty | 400 Bad Request |
| `status` | Must match enum: PENDING, IN_PROGRESS, COMPLETED | 400 Bad Request |
| `priority` | Must match enum: LOW, MEDIUM, HIGH | 400 Bad Request |
| `dueDate` | Valid date format (yyyy-MM-dd), today or future | 400 Bad Request |

**Example validation error:**
```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Invalid request body",
  "errors": [
    {
      "field": "dueDate",
      "message": "must be a future date"
    }
  ],
  "timestamp": "2026-03-31T13:47:27.102654337",
  "path": "/api/tasks"
}
```

---

## Error Responses

The backend uses a global exception handler to return consistent error responses.

| Exception | Status | Meaning |
|-----------|--------|---------|
| `WebExchangeBindException` | 400 | Bean validation fails on request field (WebFlux equivalent of `MethodArgumentNotValidException`) |
| `ServerWebInputException` | 400 | Malformed JSON or invalid enum value in request body (WebFlux equivalent of `HttpMessageNotReadableException`) |
| `TaskNotFoundException` | 404 | Task with given taskId does not exist |
| `ResponseStatusException(FORBIDDEN)` | 403 | User is authenticated but not authorized (not user/ owner and not ADMIN) |
| `ResponseStatusException(UNAUTHORIZED)` | 401 | Missing or invalid JWT token |
| `Exception` (uncaught) | 500 | Internal Server Error — unexpected error |

**Example error responses:**

**401 Unauthorized (missing/invalid token):**
```json
{
  "status": 401,
  "error": "Unauthorized",
  "message": "Missing or invalid JWT token",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "path": "/api/tasks"
}
```

**403 Forbidden (not owner/ADMIN):**
```json
{
  "status": 403,
  "error": "Forbidden",
  "message": "You are not allowed to modify this task",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "path": "/api/tasks/TASK-0001"
}
```

**404 Not Found:**
```json
{
  "status": 404,
  "error": "Not Found",
  "message": "Task not found",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "path": "/api/tasks/TASK-0003"
}
```

**400 Bad Request (validation):**
```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "WebExchangeBindException: Validation failed",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "path": "/api/tasks"
}
```

---

## Kafka Event-Driven Architecture

### Overview

The application uses **Apache Kafka** for event-driven task lifecycle management.
Every create, update, or delete operation publishes an event asynchronously.

**Topic:** `task-events`
**Consumer Group:** `task-group`
**Partitions:** 1 (default Docker setup)

### Event Flow

```
1. User action (POST/PUT/DELETE)
   ↓
2. Spring controller receives request
   ↓
3. Service generates event (TASK_CREATED, TASK_UPDATED, TASK_DELETED)
   ↓
4. TaskEventProducer publishes to Kafka topic "task-events"
   ↓
5. HTTP 202 Accepted returned to client (async)
   ↓
6. Kafka consumer (TaskEventConsumer) receives event
   ↓
7. Event consumer saves/updates/deletes task in MongoDB
   ↓
8. Console logs confirm: "User {username} {type} task {taskId}"
```

### Kafka Event Schema

**Event JSON:**
```json
{
  "eventType": "TASK_CREATED",
  "taskId": "TASK-0001",
  "title": "Prepare internship report",
  "description": "Complete weekly internship summary",
  "status": "PENDING",
  "priority": "HIGH",
  "dueDate": "2026-03-20",
  "timestamp": "2026-03-16T10:00:00",
  "username": "john"
}
```

**Event Types:**
- `TASK_CREATED` - New task created
- `TASK_UPDATED` - Existing task modified
- `TASK_DELETED` - Task removed

### Console Log Examples

When running Docker:
```
[Spring Boot Container]
2026-03-16 10:00:00 INFO  TaskEventProducer     : Published Kafka Event: TASK_CREATED for TASK-0001
2026-03-16 10:00:01 INFO  TaskEventConsumer     : Received Kafka Event: TASK_CREATED for TASK-0001
2026-03-16 10:00:01 INFO  TaskEventConsumer     : Task saved to DB: TASK-0001

2026-03-16 10:05:00 INFO  TaskEventProducer     : Published Kafka Event: TASK_UPDATED for TASK-0001
2026-03-16 10:05:01 INFO  TaskEventConsumer     : Received Kafka Event: TASK_UPDATED for TASK-0001
2026-03-16 10:05:01 INFO  TaskEventConsumer     : Task updated in DB: TASK-0001

2026-03-16 10:10:00 INFO  TaskEventProducer     : Published Kafka Event: TASK_DELETED for TASK-0001
2026-03-16 10:10:01 INFO  TaskEventConsumer     : Received Kafka Event: TASK_DELETED for TASK-0001
2026-03-16 10:10:01 INFO  TaskEventConsumer     : Task deleted from DB: TASK-0001
```

### Viewing Kafka Messages

#### From Docker

```bash
# Access Kafka container and consume from beginning
docker exec kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic task-events \
  --from-beginning
```

#### Example Output

```json
{"eventType":"TASK_CREATED","taskId":"TASK-0001","title":"Prepare internship report","description":"Complete weekly internship summary","status":"PENDING","priority":"HIGH","dueDate":"2026-03-20","timestamp":"2026-03-16T10:00:00","username":"john"}
{"eventType":"TASK_UPDATED","taskId":"TASK-0001","title":"Prepare internship report","description":"Complete weekly internship summary - Updated","status":"IN_PROGRESS","priority":"HIGH","dueDate":"2026-03-25","timestamp":"2026-03-16T10:05:00","username":"john"}
{"eventType":"TASK_DELETED","taskId":"TASK-0001","title":"Prepare internship report","description":"Complete weekly internship summary - Updated","status":"IN_PROGRESS","priority":"HIGH","dueDate":"2026-03-25","timestamp":"2026-03-16T10:10:00","username":"john"}
```

---

## Development & Testing

### Backend Testing

Unit tests for Spring Boot services:

```bash
cd task-management-system
mvn test
```

Tests verify:
- Task CRUD operations
- Ownership authorization logic
- Kafka event publishing
- Exception handling

### Frontend Testing

Unit and integration tests for React components:

```bash
cd task-management-system-react
npm test                  # Run tests (Watch mode)
npm run test:coverage     # Run with coverage report
npm run test:ui           # Run with Vitest UI
```

Tests verify:
- Component rendering
- Authentication flow (mocked)
- Protected route behavior
- API integration (mocked)

### Manual Testing with Postman

Import the provided Postman collection:
```
APITestCollection/task-management-system-keycloak.postman_collection.json
```

Configure environment:
```
APITestCollection/task-management-system-env.postman_environment.json
```

Pre-configured requests:
- Keycloak token endpoint (obtain JWT)
- Create task (with valid token)
- Get all tasks
- Get single task
- Update task (ownership check)
- Delete task (ownership check)

---

## Troubleshooting

### "Connection refused" errors

**Problem:** Backend cannot connect to MongoDB, Kafka, or Keycloak

**Solution:**
- Verify Docker services are running: `docker ps`
- Wait 30-60 seconds for all services to become healthy
- Check service logs: `docker logs <service-name>`
- Verify environment variables in `application.properties`

---

### "Invalid token" or "401 Unauthorized"

**Problem:** API requests return 401

**Possible causes:**
1. Token expired (max 30 minutes)
   - Solution: Refresh token in React app
2. Keycloak URL mismatch
   - Solution: Verify `spring.security.oauth2.resourceserver.jwt.issuer-uri` matches Keycloak URL
3. Invalid JWT in Postman
   - Solution: Obtain fresh token from Keycloak token endpoint
4. Missing Authorization header
   - Solution: Ensure `Authorization: Bearer {token}` included in request

---

### "Forbidden" (403) error on task update

**Problem:** User gets 403 when updating their own task

**Cause:** Not the task owner (or not ADMIN)

**Solution:**
- Verify `createdBy` field in MongoDB matches authenticated username
- Check JWT token contains expected username in `preferred_username` claim
- For admin testing, assign ADMIN role to user in Keycloak

---

### React app won't load / blank page

**Problem:** `http://localhost:5173` shows blank

**Possible causes:**
1. Frontend build failed
   - Solution: Check Docker logs: `docker logs react-app`
2. Vite dev server not running
   - Solution: Run `npm run dev` in `task-management-system-react/`
3. Backend API not reachable
   - Solution: Verify backend running on port 8080

---

### Keycloak realm not importing

**Problem:** Realm configuration not loaded at startup

**Cause:** Volume mount issue or missing `realm-export.json`

**Solution:**
1. Verify file exists: `keycloak/import/realm-export.json`
2. Check Docker volume mount in `docker-compose.yml`:
   ```yaml
   volumes:
     - ./keycloak/import:/opt/keycloak/data/import
   ```
3. Recreate container: `docker-compose down && docker-compose up --build`

---

### Kafka consumer lag

**Problem:** Tasks not saved to MongoDB after Kafka event published

**Cause:** Consumer not running or misconfigured

**Solution:**
1. Check consumer logs: `docker logs task-management-system | grep "Received Kafka Event"`
2. Verify topic exists: `docker exec kafka kafka-topics --list --bootstrap-server localhost:9092`
3. Check group offset: `docker exec kafka kafka-consumer-groups --describe --group task-group --bootstrap-server localhost:9092`

---

## Configuration Reference

### Environment Variables

**Backend (application.properties):**
```properties
# MongoDB
SPRING_DATA_MONGODB_URI=mongodb://localhost:27017/task-management

# Kafka
SPRING_KAFKA_BOOTSTRAP_SERVERS=localhost:9092

# Keycloak OAuth2
SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUER_URI=http://localhost:8443/realms/internship-task-realm
SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_JWK_SET_URI=http://keycloak:8080/realms/internship-task-realm/protocol/openid-connect/certs
```

**Frontend (authConfig.js):**
```javascript
export const authConfig = {
    clientId: 'task-frontend',
    authorizationEndpoint: 'http://localhost:8443/realms/internship-task-realm/protocol/openid-connect/auth',
    tokenEndpoint: 'http://localhost:8443/realms/internship-task-realm/protocol/openid-connect/token',
    redirectUri: 'http://localhost:5173',
    scope: 'openid profile offline_access',
    logoutEndpoint: "http://localhost:8443/realms/internship-task-realm/protocol/openid-connect/logout",
    logoutRedirect: "http://localhost:5173",
    autoRefresh: true
}
```

**Docker Network:**
- Backend → Keycloak: `http://keycloak:8080/realms/internship-task-realm` (container DNS)
- Frontend → Keycloak: `http://localhost:8443/realms/internship-task-realm` (external)

---

## Deliverables

- Source code repository (Git)
- `README.md` (this file) - comprehensive setup, architecture, and API documentation
- Docker Compose configuration - complete multi-container stack
- Backend: Spring Boot REST API with Spring Security + OAuth2/Keycloak integration
- Frontend: React SPA with OAuth2 PKCE authentication and protected routes
- Database: MongoDB with reactive drivers
- Event streaming: Apache Kafka for asynchronous task processing
- Authentication: Keycloak with pre-configured realm, roles, and OIDC client
- Authorization: Role-based (USER, ADMIN) + ownership-based task restrictions
- Unit tests: Vitest for React components, JUnit for Spring services
- Postman collection: API testing with pre-configured requests and environment
- Security: OAuth2 PKCE, JWT validation, CORS, input validation, exception handling
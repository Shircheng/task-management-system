# Task Management System

A backend REST API for managing tasks built with Spring Boot, Apache Kafka, Docker and MongoDB 
using Event-Driven Architecture (EDA) and Reactive Programming.

---

## Tech Stack

- **Java 21**
- **Spring Boot 4**
- **Spring WebFlux** - reactive programming(Netty)
- **MongoDB** - data persistence (Reactive)
- **Apache Kafka** - event streaming
- **Docker** - containerization
- **Maven** - build tool

---

## Prerequisites

Make sure the following are installed before running the application:
### Running with Docker (Recommended)
- **Rancher Desktop** 

### Running Locally
- **Java 21+**
- **Maven** (or use included `mvnw` wrapper)
- **MongoDB** running on `localhost:27017`
- **Apache Kafka** running on `localhost:9092`

---

## Project Structure

```
src/main/java/org/example/taskmanagementsystem/
├── controller/        # REST API endpoints (WebFlux)
├── dto/               # Request and response objects
├── exception/         # Global exception handling
├── kafka/             # Kafka producer and consumer
├── mapper/            # Object mapping (TaskMapper)
├── model/             # MongoDB document models
├── repository/        # Reactive MongoDB repositories
├── service/           # Business logic
│   └── impl/
└── util/              # Enums (TaskStatus, TaskPriority)
```

---

## Running with Docker

### 1. Clone the repository

```bash
git clone git@gitlab-ssh.endava.com:Shir-Cheng.Ng/task-management-system.git
cd task-management-system
```

### 2. Build and start all services
```bash
docker-compose up --build
```

This starts 4 containers:
- `task-management-system` — Spring Boot app (port 8080)
- `mongodb` — MongoDB (port 27017)
- `kafka` — Apache Kafka (port 9092)
- `zookeeper` — Zookeeper (internal only)

### 3. Stop all services

```bash
docker-compose down
```

### 4. Stop and remove all data

```bash
docker-compose down -v
```

The API will be available at: `http://localhost:8080`

---

## Running Locally (Without Docker)
### 1. Start MongoDB

Make sure MongoDB is running on: `localhost:27017`

### 2. Start Apache Kafka

Open two separate terminals using administrator:

**Terminal 1 — Start Zookeeper:**
```bash
C:\kafka\kafka_2.12-3.5.2\bin\windows\zookeeper-server-start.bat C:\kafka\kafka_2.12-3.5.2\config\zookeeper.properties
```

**Terminal 2 — Start Kafka:**
```bash
C:\kafka\kafka_2.12-3.5.2\bin\windows\kafka-server-start.bat C:\kafka\kafka_2.12-3.5.2\config\server.properties
```

> Tip: Move Kafka to `C:\kafka\` to avoid Windows path length errors.

### 3. Run the application

#### Mark `src/main/java` as Sources Root in IntelliJ (if `Main` not found)

1. Open the Project tool window in IntelliJ.
2. Right-click the `task-management-system/src/main/java` folder.
3. Choose `Mark Directory as` → `Sources Root`.
4. Rebuild the project (Build → Rebuild Project).

This ensures IntelliJ finds the `Main` entry point and compiles sources correctly.


#### Run the project

run `Main` directly from IntelliJ by creating a Run Configuration with `Main` as the main class.


The API will be available at: `http://localhost:8080`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/tasks` | Create a new task |
| GET | `/tasks` | Get all tasks |
| GET | `/tasks/{taskId}` | Get task by ID |
| PUT | `/tasks/{taskId}` | Update a task |
| DELETE | `/tasks/{taskId}` | Delete a task |

---

## Sample Request

**POST** `/tasks` — Create Task

```json
{
  "title": "Prepare internship report",
  "description": "Complete weekly internship summary",
  "priority": "HIGH",
  "dueDate": "2026-03-20"
}
```

**Response `202 Accepted`:**
```
Create task event sent to Kafka
```

---

### GET `/tasks` — Get All Tasks

**Response `200 OK`:**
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
    "updatedAt": "2026-03-16T10:00:00"
  }
]
```

---
## Task Data Model

| Field | Type | Description |
|-------|------|-------------|
| `taskId` | String | Auto-generated (e.g. TASK-0001) |
| `title` | String | Task title (alphanumeric, required) |
| `description` | String | Task description (required) |
| `status` | Enum | `PENDING`, `IN_PROGRESS`, `COMPLETED` |
| `priority` | Enum | `LOW`, `MEDIUM`, `HIGH` |
| `dueDate` | LocalDate | Format: `yyyy-MM-dd` (today or future) |
| `createdAt` | LocalDateTime | Auto-set on creation |
| `updatedAt` | LocalDateTime | Auto-updated on modification |

---

## Validation Rules

| Field | Rule |
|-------|------|
| `title` | Must not be empty, alphanumeric with spaces only |
| `description` | Must not be empty |
| `status` | Must be `PENDING`, `IN_PROGRESS`, or `COMPLETED` |
| `priority` | Must be `LOW`, `MEDIUM`, or `HIGH` |
| `dueDate` | Required, must be today or in the future (`yyyy-MM-dd`) |

---

## Error Responses

| Exception                  | Status  | Meaning                                                                                                        |
|----------------------------|---------|----------------------------------------------------------------------------------------------------------------|
| `WebExchangeBindException` | `400`   | Bean validation fails on a request field (WebFlux equivalent of `MethodArgumentNotValidException`)             |
| `ServerWebInputException`  | `400`   | Malformed request body or invalid enum value in JSON (WebFlux equivalent of `HttpMessageNotReadableException`) |
| `TaskNotFoundException`    | `404`   | Task does not exist                                                                                            |
| `Exception`                | `500`   | Internal Server Error — unexpected error                                                                       |



**Example error response:**

```json
{
  "path": "/tasks/TASK-0003",
  "error": "Not Found",
  "message": "Task not found",
  "timestamp": "2026-03-31T13:47:27.102654337",
  "status": 404
}
```

---

## Kafka Events

A Kafka event is published to the `task-events` topic whenever a task is created, updated, or deleted.

**Example event:**
```json
{
  "eventType": "TASK_CREATED",
  "taskId": "TASK-0001",
  "title": "Prepare internship report",
  "description": "Complete weekly internship summary",
  "status": "PENDING",
  "priority": "HIGH",
  "dueDate": "2026-03-20",
  "timestamp": "2026-03-16T10:00:00"
}
```

**Event types:** `TASK_CREATED`, `TASK_UPDATED`, `TASK_DELETED`

**Console log example:**
```
Published Kafka Event: TASK_CREATED for TASK-0001
Received Kafka Event: TASK_CREATED for TASK-0001
Task saved to DB: TASK-0001
```

---

## Event Flow

```
POST /tasks
      ↓
Service generates TASK-0001
      ↓
Publishes TASK_CREATED event to Kafka         ← 202 returned to client
      ↓
Consumer receives TASK_CREATED event (async)
      ↓
Task saved to MongoDB
```

---
## Viewing Kafka Messages

### From Docker Kafka

```bash
cd "C:\Users\sng\task-management-system\task-management-system"
docker exec -it kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic task-events --from-beginning
```

### From Local Kafka

```bash
cd C:\kafka\kafka_2.12-3.5.2
bin\windows\kafka-console-consumer.bat --bootstrap-server localhost:9092 --topic task-events --from-beginning
```

**Example output:**
```json
{"eventType":"TASK_CREATED","taskId":"TASK-0001","title":"Prepare internship report","description":"Complete weekly internship summary","status":"PENDING","priority":"HIGH","dueDate":"2026-03-20","timestamp":"2026-03-16T10:00:00"}
{"eventType":"TASK_UPDATED","taskId":"TASK-0001","title":"Prepare internship report","description":"Complete weekly internship summary","status":"IN_PROGRESS","priority":"HIGH","dueDate":"2026-03-20","timestamp":"2026-03-16T10:05:00"}
{"eventType":"TASK_DELETED","taskId":"TASK-0001","title":"Prepare internship report","description":"Complete weekly internship summary","status":"IN_PROGRESS","priority":"HIGH","dueDate":"2026-03-20","timestamp":"2026-03-16T10:10:00"}
```

---

## Deliverables

- Source code repository
- `README.md` (this file)
- Postman API collection
- Screenshots of MongoDB data
- Logs showing Kafka producer and consumer output
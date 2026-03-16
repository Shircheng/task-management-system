# Task Management System

A backend REST API for managing tasks built with Spring Boot, Apache Kafka, and MongoDB.

---

## Tech Stack

- **Java 21**
- **Spring Boot 4**
- **MongoDB** — data persistence
- **Apache Kafka** — event streaming
- **Maven** — build tool

---

## Prerequisites

Make sure the following are installed before running the application:

- Java 21+
- Maven (or use the included `mvnw` wrapper)
- MongoDB (running on `localhost:27017`)
- Apache Kafka (running on `localhost:9092`)

---

## Project Structure

```
src/main/java/org/example/taskmanagementsystem/
├── controller/        # REST API endpoints
├── dto/               # Request and response objects
├── exception/         # Global exception handling
├── kafka/             # Kafka producer and consumer
├── mapper/            # Object mapping (TaskMapper)
├── model/             # MongoDB document models
├── repository/        # MongoDB repositories
├── service/           # Business logic
│   └── impl/
└── util/              # Enums (TaskStatus, TaskPriority)
```

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone git@gitlab-ssh.endava.com:Shir-Cheng.Ng/task-management-system.git
cd task-management-system
```

### 2. Start MongoDB

Make sure MongoDB is running on the default port: `localhost:27017`

### 3. Start Apache Kafka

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

### 4. Configure `application.properties`

The file is located at `src/main/resources/application.properties`:

```properties
spring.application.name=task-management-system

# MongoDB
spring.mongodb.host=localhost
spring.mongodb.port=27017
spring.mongodb.database=task-management

# Kafka
spring.kafka.bootstrap-servers=localhost:9092

# Producer
spring.kafka.producer.key-serializer=org.apache.kafka.common.serialization.StringSerializer
spring.kafka.producer.value-serializer=org.springframework.kafka.support.serializer.JsonSerializer

# Consumer
spring.kafka.consumer.group-id=task-group
spring.kafka.consumer.auto-offset-reset=earliest
spring.kafka.consumer.key-deserializer=org.apache.kafka.common.serialization.StringDeserializer
spring.kafka.consumer.value-deserializer=org.springframework.kafka.support.serializer.JsonDeserializer
spring.kafka.consumer.properties.spring.json.trusted.packages=*
```

### 5. Run the application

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

**POST** `/tasks`

```json
{
  "title": "Prepare internship report",
  "description": "Complete weekly internship summary",
  "priority": "HIGH",
  "dueDate": "2026-03-20"
}
```

**Response 201 Created:**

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
  "updatedAt": "2026-03-16T10:00:00"
}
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

| Status | Meaning |
|--------|---------|
| `400` | Bad Request — invalid input or validation failure |
| `404` | Not Found — task does not exist |
| `500` | Internal Server Error — unexpected error |

**Example error response:**

```json
{
  "timestamp": "2026-03-16T10:20:00",
  "status": 404,
  "error": "Not Found",
  "message": "Task not found: TASK-0001",
  "path": "/tasks/TASK-0001"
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
  "timestamp": "2026-03-16T10:00:00"
}
```

**Event types:** `TASK_CREATED`, `TASK_UPDATED`, `TASK_DELETED`

**Console log example:**

```
Published Kafka Event: TASK_CREATED for TASK-0001
Received Kafka Event: TASK_CREATED for TASK-0001
```

---

## Deliverables

- Source code repository
- `README.md` (this file)
- Postman API collection
- Screenshots of MongoDB data
- Logs showing Kafka producer and consumer output
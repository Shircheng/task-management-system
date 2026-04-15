package org.example.taskmanagementsystem.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.taskmanagementsystem.dto.CreateTaskRequest;
import org.example.taskmanagementsystem.dto.TaskDto;
import org.example.taskmanagementsystem.dto.UpdateTaskRequest;
import org.example.taskmanagementsystem.exception.TaskNotFoundException;
import org.example.taskmanagementsystem.kafka.TaskEvent;
import org.example.taskmanagementsystem.kafka.TaskEventProducer;
import org.example.taskmanagementsystem.mapper.TaskMapper;
import org.example.taskmanagementsystem.model.Task;
import org.example.taskmanagementsystem.repository.TaskRepository;
import org.example.taskmanagementsystem.service.SequenceService;
import org.example.taskmanagementsystem.service.TaskService;
import org.example.taskmanagementsystem.util.TaskStatus;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j

public class TaskServiceImpl implements TaskService {
    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;
    private final SequenceService sequenceService;
    private final TaskEventProducer taskEventProducer;

    @Override
    public Mono<Void> createTask(CreateTaskRequest request, String username) {
        log.info("Creating task: {}", request);

        return sequenceService.generateTaskId()
                .flatMap(taskId -> {
                    taskEventProducer.publish(new TaskEvent(
                            "TASK_CREATED", taskId,
                            request.getTitle(), request.getDescription(),
                            TaskStatus.PENDING, request.getPriority(),
                            request.getDueDate(), LocalDateTime.now(),
                            username
                    ));
                    return Mono.empty();
                });
    }

    @Override
    public Flux<TaskDto> getAllTasks() {
        log.info("Fetching all tasks");
        return taskRepository.findAll()
                .map(taskMapper::toDto);
    }

    @Override
    public Mono<TaskDto> getTaskByTaskId(String taskId) {
        log.info("Fetching task by taskId: {}", taskId);
        return taskRepository.findByTaskId(taskId)
                .switchIfEmpty(Mono.error(new TaskNotFoundException("Task not found")))
                .map(taskMapper::toDto);
    }

    @Override
    public Mono<Void> updateTask(String taskId, UpdateTaskRequest request, Jwt jwt) {
        log.info("Updating task with taskId: {}", taskId);
        return taskRepository.findByTaskId(taskId)
                .switchIfEmpty(Mono.error(new TaskNotFoundException("Task not found")))
                .flatMap(task -> {
                    checkOwnershipOrAdmin(task, jwt);
                    taskMapper.update(request, task);
                    String username = jwt.getClaimAsString("preferred_username");
                    taskEventProducer.publish(
                            new TaskEvent(
                                    "TASK_UPDATED", taskId, task.getTitle(), task.getDescription(),
                                    task.getStatus(), task.getPriority(), task.getDueDate(), LocalDateTime.now(),
                                    username
                            )
                    );
                    return Mono.empty();
                });
    }

    @Override
    public Mono<Void> deleteTask(String taskId, Jwt jwt) {
        log.info("Deleting task with taskId: {}", taskId);
        return taskRepository.findByTaskId(taskId)
                .switchIfEmpty(Mono.error(new TaskNotFoundException("Task not found")))
                .flatMap(task -> {
                    checkOwnershipOrAdmin(task, jwt);
                    String username = jwt.getClaimAsString("preferred_username");
                    taskEventProducer.publish(
                            new TaskEvent(
                                    "TASK_DELETED", taskId, task.getTitle(), task.getDescription(),
                                    task.getStatus(), task.getPriority(), task.getDueDate(), LocalDateTime.now(),
                                    username
                            )
                    );
                    return Mono.empty();
                });
    }

    private void checkOwnershipOrAdmin(Task task, Jwt jwt) {
        String username = jwt.getClaimAsString("preferred_username");

        // Extract Keycloak roles safely
        boolean isAdmin = false;
        Map<String, Object> realmAccess = jwt.getClaim("realm_access");
        if (realmAccess != null && realmAccess.get("roles") instanceof Collection<?> roles) {
            isAdmin = roles.contains("ADMIN");
        }

        // If not Admin and not the Creator, throw Forbidden
        if (!isAdmin && !username.equals(task.getCreatedBy())) {
            log.warn("Access denied for user {} on task {}", username, task.getTaskId());
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not allowed to modify this task");
        }
    }
}

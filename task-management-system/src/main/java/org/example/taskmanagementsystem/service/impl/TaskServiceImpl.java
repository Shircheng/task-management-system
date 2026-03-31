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
import org.example.taskmanagementsystem.repository.TaskRepository;
import org.example.taskmanagementsystem.service.SequenceService;
import org.example.taskmanagementsystem.service.TaskService;
import org.example.taskmanagementsystem.util.TaskStatus;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j

public class TaskServiceImpl implements TaskService {
    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;
    private final SequenceService sequenceService;
    private final TaskEventProducer taskEventProducer;

    @Override
    public Mono<Void> createTask(CreateTaskRequest request) {
        log.info("Creating task: {}", request);

        return sequenceService.generateTaskId()
                .flatMap(taskId -> {
                    taskEventProducer.publish(new TaskEvent(
                            "TASK_CREATED", taskId,
                            request.getTitle(), request.getDescription(),
                            TaskStatus.PENDING, request.getPriority(),
                            request.getDueDate(), LocalDateTime.now()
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
    public Mono<Void> updateTask(String taskId, UpdateTaskRequest request) {
        log.info("Updating task with taskId: {}", taskId);
        return taskRepository.findByTaskId(taskId)
                .switchIfEmpty(Mono.error(new TaskNotFoundException("Task not found")))
                .flatMap(task -> {
                    taskMapper.update(request, task);
                    taskEventProducer.publish(
                            new TaskEvent(
                                    "TASK_UPDATED", taskId, task.getTitle(), task.getDescription(),
                                    task.getStatus(), task.getPriority(), task.getDueDate(), LocalDateTime.now()
                            )
                    );
                    return Mono.empty();
                });
    }

    @Override
    public Mono<Void> deleteTask(String taskId) {
        log.info("Deleting task with taskId: {}", taskId);
        return taskRepository.findByTaskId(taskId)
                .switchIfEmpty(Mono.error(new TaskNotFoundException("Task not found")))
                .flatMap(task -> {
                    taskEventProducer.publish(
                            new TaskEvent(
                                    "TASK_DELETED", taskId, task.getTitle(), task.getDescription(),
                                    task.getStatus(), task.getPriority(), task.getDueDate(), LocalDateTime.now()
                            )
                    );
                    return Mono.empty();
                });
    }
}

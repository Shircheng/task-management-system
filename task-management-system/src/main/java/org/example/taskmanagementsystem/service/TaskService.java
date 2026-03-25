package org.example.taskmanagementsystem.service;

import org.example.taskmanagementsystem.dto.CreateTaskRequest;
import org.example.taskmanagementsystem.dto.TaskDto;
import org.example.taskmanagementsystem.dto.UpdateTaskRequest;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface TaskService {
    Mono<Void> createTask(CreateTaskRequest request);
    Flux<TaskDto> getAllTasks();
    Mono<TaskDto> getTaskByTaskId(String taskId);
    Mono<Void> updateTask(String taskId, UpdateTaskRequest request);
    Mono<Void> deleteTask(String taskId);
}

package org.example.taskmanagementsystem.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.taskmanagementsystem.dto.CreateTaskRequest;
import org.example.taskmanagementsystem.dto.TaskDto;
import org.example.taskmanagementsystem.dto.UpdateTaskRequest;
import org.example.taskmanagementsystem.service.TaskService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/tasks")
@RequiredArgsConstructor
public class TaskController {
    private final TaskService taskService;

    @PostMapping
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Mono<String> createTask(
            @Valid @RequestBody CreateTaskRequest createTaskRequest) {
        return taskService.createTask(createTaskRequest).thenReturn("Create task event sent to Kafka");
    }

    @GetMapping
    public Flux<TaskDto> getAllTasks() {
        return taskService.getAllTasks();
    }

    @GetMapping("/{taskId}")
    public Mono<TaskDto> getTaskById(@PathVariable String taskId) {
        return taskService.getTaskByTaskId(taskId);
    }

    @PutMapping("/{taskId}")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Mono<String> updateTask(
            @PathVariable String taskId,
            @Valid @RequestBody UpdateTaskRequest updateTaskRequest) {
        return taskService.updateTask(taskId, updateTaskRequest)
                .thenReturn("Update task event sent to Kafka");
    }

    @DeleteMapping("/{taskId}")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public Mono<String> deleteTask(@PathVariable String taskId) {
        return taskService.deleteTask(taskId)
                .thenReturn("Delete task event sent to Kafka");
    }
}

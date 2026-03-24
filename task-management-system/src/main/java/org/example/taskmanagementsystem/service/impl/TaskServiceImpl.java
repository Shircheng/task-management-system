package org.example.taskmanagementsystem.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.taskmanagementsystem.dto.CreateTaskRequest;
import org.example.taskmanagementsystem.dto.TaskDto;
import org.example.taskmanagementsystem.dto.UpdateTaskRequest;
import org.example.taskmanagementsystem.exception.NotFoundException;
import org.example.taskmanagementsystem.kafka.TaskEvent;
import org.example.taskmanagementsystem.kafka.TaskEventProducer;
import org.example.taskmanagementsystem.mapper.TaskMapper;
import org.example.taskmanagementsystem.model.Task;
import org.example.taskmanagementsystem.repository.TaskRepository;
import org.example.taskmanagementsystem.service.SequenceService;
import org.example.taskmanagementsystem.service.TaskService;
import org.example.taskmanagementsystem.util.TaskStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j

public class TaskServiceImpl implements TaskService {
    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;
    private final SequenceService sequenceService;
    private final TaskEventProducer taskEventProducer;

    @Override
    public void createTask(CreateTaskRequest request) {
        log.info("Creating task: {}", request);

        String taskId = sequenceService.generateTaskId();

        taskEventProducer.publish(
                new TaskEvent(
                "TASK_CREATED", taskId, request.getTitle(), request.getDescription(),
                        TaskStatus.PENDING, request.getPriority(), request.getDueDate(), LocalDateTime.now()
                        ));
    }

    @Override
    public List<TaskDto> getAllTasks() {
        log.info("Fetching all tasks");
        return taskRepository.findAll()
                .stream()
                .map(taskMapper::toDto)
                .toList();
    }

    @Override
    public TaskDto getTaskByTaskId(String taskId) {
        log.info("Fetching task by taskId: {}", taskId);
        Task task = taskRepository.findByTaskId(taskId).orElseThrow(() -> new NotFoundException("Task not found"));
        return taskMapper.toDto(task);
    }

    @Override
    public void updateTask(String taskId, UpdateTaskRequest request) {
        log.info("Updating task with taskId: {}", taskId);
        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new NotFoundException("Task not found"));

        taskMapper.update(request, task);

        taskEventProducer.publish(
                new TaskEvent(
                        "TASK_UPDATED", taskId, task.getTitle(), task.getDescription(),
                        task.getStatus(), task.getPriority(), task.getDueDate(), LocalDateTime.now()));

    }

    @Override
    public void deleteTask(String taskId) {
        log.info("Deleting task with taskId: {}", taskId);
        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new NotFoundException("Task not found"));

        taskEventProducer.publish(
                new TaskEvent(
                        "TASK_DELETED", taskId, task.getTitle(), task.getDescription(),
                        task.getStatus(), task.getPriority(), task.getDueDate(), LocalDateTime.now()));
    }
}

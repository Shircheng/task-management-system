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
    public TaskDto createTask(CreateTaskRequest request) {
        log.info("Creating task: {}", request);

        Task task = taskMapper.toEntity(request);
        String taskId = sequenceService.generateTaskId();
        task.setTaskId(taskId);
        task.setStatus(TaskStatus.PENDING);

        Task savedTask = taskRepository.save(task);
        log.info("Task created: {}", savedTask);

        taskEventProducer.publish(new TaskEvent("TASK_CREATED", savedTask.getTaskId(), savedTask.getTitle(), LocalDateTime.now()));

        return taskMapper.toDto(savedTask);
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
    public TaskDto updateTask(String taskId, UpdateTaskRequest request) {
        log.info("Updating task with taskId: {}", taskId);
        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new NotFoundException("Task not found"));

        taskMapper.update(request, task);
        Task updatedTask = taskRepository.save(task);

        taskEventProducer.publish(new TaskEvent("TASK_UPDATED", updatedTask.getTaskId(), updatedTask.getTitle(), LocalDateTime.now()));

        return taskMapper.toDto(updatedTask);
    }

    @Override
    public void deleteTask(String taskId) {
        log.info("Deleting task with taskId: {}", taskId);
        Task task = taskRepository.findByTaskId(taskId)
                .orElseThrow(() -> new NotFoundException("Task not found"));
        taskRepository.delete(task);

        taskEventProducer.publish(new TaskEvent("TASK_DELETED", taskId, task.getTitle(), LocalDateTime.now()));
    }
}

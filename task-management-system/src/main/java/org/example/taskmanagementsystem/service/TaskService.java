package org.example.taskmanagementsystem.service;

import org.example.taskmanagementsystem.dto.CreateTaskRequest;
import org.example.taskmanagementsystem.dto.TaskDto;
import org.example.taskmanagementsystem.dto.UpdateTaskRequest;

import java.util.List;

public interface TaskService {
    void createTask(CreateTaskRequest request);
    List<TaskDto> getAllTasks();
    TaskDto getTaskByTaskId(String taskId);
    void updateTask(String taskId, UpdateTaskRequest request);
    void deleteTask(String taskId);
}

package org.example.taskmanagementsystem.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.taskmanagementsystem.exception.NotFoundException;
import org.example.taskmanagementsystem.mapper.TaskMapper;
import org.example.taskmanagementsystem.model.Task;
import org.example.taskmanagementsystem.repository.TaskRepository;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class TaskEventConsumer {
    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;

    @KafkaListener(topics = "task-events", groupId = "task-group")
    public void consume(TaskEvent event) {
        try{
            log.info("Received Kafka Event: {} for {}", event.getEventType(), event.getTaskId());

            switch (event.getEventType()) {
                case "TASK_CREATED" -> handleCreate(event);
                case "TASK_UPDATED" -> handleUpdate(event);
                case "TASK_DELETED" -> handleDelete(event);
                default -> log.error("Unknown event type: {}", event.getEventType());
            }

        } catch (Exception e) {
            log.error("Failed to process Kafka event: {}", e.getMessage());
        }
    }

    private void handleCreate(TaskEvent event) {
        Task task = taskMapper.toEntity(event);

        taskRepository.save(task);
        log.info("Task saved to DB: {}", task);
    }

    private void handleUpdate(TaskEvent event) {
        Task task = taskRepository.findByTaskId(event.getTaskId())
                .orElseThrow(() -> new NotFoundException("Task not found: " + event.getTaskId()));

        taskMapper.update(event, task);

        taskRepository.save(task);
        log.info("Task updated in DB: {}", task);
    }

    private void handleDelete(TaskEvent event) {
        Task task = taskRepository.findByTaskId(event.getTaskId())
                .orElseThrow(() -> new NotFoundException("Task not found: " + event.getTaskId()));

        taskRepository.delete(task);

        log.info("Task deleted from DB: {}", task);
    }
}

package org.example.taskmanagementsystem.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.taskmanagementsystem.exception.TaskNotFoundException;
import org.example.taskmanagementsystem.mapper.TaskMapper;
import org.example.taskmanagementsystem.model.Task;
import org.example.taskmanagementsystem.repository.TaskRepository;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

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
                case "TASK_CREATED" -> handleCreate(event).subscribe();
                case "TASK_UPDATED" -> handleUpdate(event).subscribe();
                case "TASK_DELETED" -> handleDelete(event).subscribe();
                default -> log.error("Unknown event type: {}", event.getEventType());
            }

        } catch (Exception e) {
            log.error("Failed to process Kafka event: {}", e.getMessage());
        }
    }

    private Mono<Void> handleCreate(TaskEvent event) {
        Task task = taskMapper.toEntity(event);
        task.setCreatedBy(event.getUsername());
        task.setUpdatedBy(event.getUsername());

        return taskRepository.save(task)
                .doOnSuccess(t -> {
                    log.info("Task saved to DB: {}", task);
                    log.info("User {} created task {}", event.getUsername(), event.getTaskId());
                })
                .then();
    }

    private Mono<Void> handleUpdate(TaskEvent event) {
        return taskRepository.findByTaskId(event.getTaskId())
                .switchIfEmpty(Mono.error(new TaskNotFoundException("Task not found: " + event.getTaskId())))
                .flatMap(task -> {
                    taskMapper.update(event, task);
                    task.setUpdatedBy(event.getUsername());
                    return taskRepository.save(task);
                })
                .doOnSuccess(t -> {
                    log.info("Task updated in DB: {}", t);
                    log.info("User {} updated task {}", event.getUsername(), event.getTaskId());
                })
                .then();
    }

    private Mono<Void> handleDelete(TaskEvent event) {
        return taskRepository.findByTaskId(event.getTaskId())
                .switchIfEmpty(Mono.error(new TaskNotFoundException("Task not found: " + event.getTaskId())))
                .flatMap(task ->
                        taskRepository.delete(task)
                        .doOnSuccess(v -> {
                            log.info("Task deleted from DB: {} by user: {}",
                                    task.getTaskId(), event.getUsername());
                            log.info("User {} deleted task {}", event.getUsername(), event.getTaskId());
                        })
                );
    }
}

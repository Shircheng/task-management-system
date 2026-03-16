package org.example.taskmanagementsystem.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class TaskEventConsumer {
    @KafkaListener(topics = "task-events", groupId = "task-group")
    public void consume(TaskEvent event) {
        log.info("Received Kafka Event: {} for {}", event.getEventType(), event.getTaskId());
    }
}

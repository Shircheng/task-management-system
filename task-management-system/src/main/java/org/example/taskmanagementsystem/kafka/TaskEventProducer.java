package org.example.taskmanagementsystem.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class TaskEventProducer {
    private static final String TOPIC = "task-events";
    private final KafkaTemplate<String, TaskEvent> kafkaTemplate;

    public void publish(TaskEvent event) {
        try {
            kafkaTemplate.send(TOPIC, event.getTaskId(), event);
            log.info("Published Kafka Event: {} for {}", event.getEventType(), event.getTaskId());
        } catch (Exception e) {
            log.error("Failed to publish Kafka event: {}", e.getMessage());
        }
    }
}

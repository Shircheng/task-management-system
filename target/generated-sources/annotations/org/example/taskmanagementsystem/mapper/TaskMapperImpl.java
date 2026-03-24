package org.example.taskmanagementsystem.mapper;

import java.time.ZoneOffset;
import java.util.Date;
import javax.annotation.processing.Generated;
import org.example.taskmanagementsystem.dto.TaskDto;
import org.example.taskmanagementsystem.dto.UpdateTaskRequest;
import org.example.taskmanagementsystem.kafka.TaskEvent;
import org.example.taskmanagementsystem.model.Task;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-03-23T19:38:37+0800",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 25.0.2 (Oracle Corporation)"
)
@Component
public class TaskMapperImpl implements TaskMapper {

    @Override
    public TaskDto toDto(Task task) {
        if ( task == null ) {
            return null;
        }

        TaskDto taskDto = new TaskDto();

        taskDto.setId( task.getId() );
        taskDto.setTaskId( task.getTaskId() );
        taskDto.setTitle( task.getTitle() );
        taskDto.setDescription( task.getDescription() );
        taskDto.setStatus( task.getStatus() );
        taskDto.setPriority( task.getPriority() );
        taskDto.setDueDate( task.getDueDate() );
        if ( task.getCreatedAt() != null ) {
            taskDto.setCreatedAt( Date.from( task.getCreatedAt().toInstant( ZoneOffset.UTC ) ) );
        }
        if ( task.getUpdatedAt() != null ) {
            taskDto.setUpdatedAt( Date.from( task.getUpdatedAt().toInstant( ZoneOffset.UTC ) ) );
        }

        return taskDto;
    }

    @Override
    public Task toEntity(TaskEvent taskEvent) {
        if ( taskEvent == null ) {
            return null;
        }

        Task task = new Task();

        task.setTaskId( taskEvent.getTaskId() );
        task.setTitle( taskEvent.getTitle() );
        task.setDescription( taskEvent.getDescription() );
        task.setStatus( taskEvent.getStatus() );
        task.setPriority( taskEvent.getPriority() );
        task.setDueDate( taskEvent.getDueDate() );

        return task;
    }

    @Override
    public void update(UpdateTaskRequest request, Task task) {
        if ( request == null ) {
            return;
        }

        if ( request.getTitle() != null ) {
            task.setTitle( request.getTitle() );
        }
        if ( request.getDescription() != null ) {
            task.setDescription( request.getDescription() );
        }
        if ( request.getStatus() != null ) {
            task.setStatus( request.getStatus() );
        }
        if ( request.getPriority() != null ) {
            task.setPriority( request.getPriority() );
        }
        if ( request.getDueDate() != null ) {
            task.setDueDate( request.getDueDate() );
        }
    }

    @Override
    public void update(TaskEvent event, Task task) {
        if ( event == null ) {
            return;
        }

        task.setTitle( event.getTitle() );
        task.setDescription( event.getDescription() );
        task.setStatus( event.getStatus() );
        task.setPriority( event.getPriority() );
        task.setDueDate( event.getDueDate() );
    }
}

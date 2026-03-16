package org.example.taskmanagementsystem.mapper;

import org.example.taskmanagementsystem.dto.CreateTaskRequest;
import org.example.taskmanagementsystem.dto.TaskDto;
import org.example.taskmanagementsystem.dto.UpdateTaskRequest;
import org.example.taskmanagementsystem.model.Task;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface TaskMapper {
    TaskDto toDto(Task task);

    Task toEntity(CreateTaskRequest createTaskRequest);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "taskId", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void update(UpdateTaskRequest request, @MappingTarget Task task);
}

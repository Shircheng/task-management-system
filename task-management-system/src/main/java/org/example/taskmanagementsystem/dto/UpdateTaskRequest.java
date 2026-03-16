package org.example.taskmanagementsystem.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.taskmanagementsystem.util.TaskPriority;
import org.example.taskmanagementsystem.util.TaskStatus;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateTaskRequest {
    @Pattern(regexp = "^[a-zA-Z0-9][a-zA-Z0-9 ]*$", message = "Title must be alphanumeric")
    private String title;

    @Pattern(regexp = "^[a-zA-Z0-9][a-zA-Z0-9 ]*$", message = "Description must be alphanumeric")
    private String description;

    private TaskStatus status;

    private TaskPriority priority;

    @FutureOrPresent(message = "Due date must be today or in the future")
    private LocalDate dueDate;
}

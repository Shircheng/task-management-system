package org.example.taskmanagementsystem.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.taskmanagementsystem.util.TaskPriority;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateTaskRequest {
    @NotBlank(message = "Title must not be empty")
    @Pattern(regexp = "^[a-zA-Z0-9][a-zA-Z0-9 ]*$", message = "Title must be alphanumeric")
    private String title;

    @NotBlank(message = "Description must not be empty")
    @Pattern(regexp = "^[a-zA-Z0-9][a-zA-Z0-9 ]*$", message = "Description must be alphanumeric")
    private String description;

    @NotNull(message = "Priority must not be empty")
    private TaskPriority priority;

    @NotNull(message = "Due date must not be empty")
    @FutureOrPresent(message = "Due date must be today or in the future")
    private LocalDate dueDate;
}


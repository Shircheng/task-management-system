package org.example.taskmanagementsystem.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.support.WebExchangeBindException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.ServerWebInputException;
import tools.jackson.databind.exc.InvalidFormatException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(WebExchangeBindException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(
            WebExchangeBindException ex, ServerWebExchange request) {

        String path = request.getRequest().getPath().value();

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult()
                .getFieldErrors()
                .forEach(error -> errors.putIfAbsent(error.getField(), error.getDefaultMessage()));

        log.error("Validation failed at [{}] — {} error(s): {}", path, errors.size(), errors);

        return buildResponseWithErrors(HttpStatus.BAD_REQUEST, "Validation failed", errors, request.getRequest().getPath().value());
    }

    @ExceptionHandler(ServerWebInputException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidEnum(
            ServerWebInputException ex, ServerWebExchange request) {

        String path = request.getRequest().getPath().value();
        String message = "Invalid request body";

        Throwable cause = ex.getCause();
        while (cause != null) {
            if (cause instanceof InvalidFormatException invalidFormat) {
                String fieldName = "unknown";
                if (invalidFormat.getPath() != null && !invalidFormat.getPath().isEmpty()) {
                    fieldName = invalidFormat.getPath().getFirst().getPropertyName();
                }

                Object invalidValue = invalidFormat.getValue();
                Class<?> targetType = invalidFormat.getTargetType();

                if (targetType != null && targetType.isEnum()) {
                    // Handle invalid enum (status, priority)
                    String allowedValues = Arrays.stream(targetType.getEnumConstants())
                            .map(Object::toString)
                            .collect(Collectors.joining(", "));
                    message = "Invalid value '" + invalidValue + "' for field '" + fieldName + "'. Allowed values: " + allowedValues;

                } else if (targetType == LocalDate.class) {
                    // Handle invalid date format
                    message = "Invalid date format for field '" + fieldName + "': '" + invalidValue + "'. Expected format: yyyy-MM-dd";
                }
            }
            cause = cause.getCause();
        }

        log.error("Invalid request body at [{}] — {}", path, message);

        return buildResponse(HttpStatus.BAD_REQUEST, message, request.getRequest().getPath().value());
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatusException(
            ResponseStatusException ex, ServerWebExchange request) {
        String path = request.getRequest().getPath().value();
        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());

        String message = ex.getReason() != null ? ex.getReason() : "An error occurred";

        // Custom logging based on the status code
        if (status == HttpStatus.FORBIDDEN) {
            log.warn("Forbidden access attempt at {}: {}", path, message);
        } else if (status == HttpStatus.UNAUTHORIZED) {
            log.warn("Unauthorized access attempt at {}: {}", path, message);
        } else {
            log.error("Response status exception at {}: {}", path, message);
        }

        return buildResponse(status, message, path);
    }

    @ExceptionHandler(TaskNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFoundException(
            TaskNotFoundException ex, ServerWebExchange request) {
        log.error("Not Found Exception: {}", ex.getMessage());
        return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request.getRequest().getPath().value());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleException(
            Exception ex, ServerWebExchange request) {
        log.error("Unexpected error: {}", ex.getMessage());
        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR, ex.getMessage(), request.getRequest().getPath().value());
    }

    private ResponseEntity<Map<String, Object>> buildResponse(
            HttpStatus status, String message, String path) {

        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", LocalDateTime.now());
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        body.put("path", path);

        return ResponseEntity.status(status).body(body);
    }

    private ResponseEntity<Map<String, Object>> buildResponseWithErrors(
            HttpStatus status, String message, Map<String, String> errors, String path) {

        Map<String, Object> body = new HashMap<>();
        body.put("timestamp", LocalDateTime.now());
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        body.put("errors", errors);
        body.put("path", path);

        return ResponseEntity.status(status).body(body);
    }
}

package org.example.taskmanagementsystem.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.support.WebExchangeBindException;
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

        log.error("Validation error at {} : {}", request.getRequest().getPath().value(), ex.getMessage());

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult()
                .getFieldErrors()
                .forEach(error -> errors.putIfAbsent(error.getField(), error.getDefaultMessage()));

        return buildResponseWithErrors(HttpStatus.BAD_REQUEST, "Validation failed", errors, request.getRequest().getPath().value());
    }

    @ExceptionHandler(ServerWebInputException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidEnum(
            ServerWebInputException ex, ServerWebExchange request) {

        log.error("Invalid request body at {} : {}", request.getRequest().getPath().value(), ex.getMessage());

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

        return buildResponse(HttpStatus.BAD_REQUEST, message, request.getRequest().getPath().value());
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFoundException(
            NotFoundException ex, ServerWebExchange request) {
        log.error("Not Found Exception: {}", ex.getMessage());
        return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request.getRequest().getPath().value());
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<Map<String, Object>> handleBadRequestException(
            BadRequestException ex, ServerWebExchange request) {
        log.error("Bad Request Exception: {}", ex.getMessage());
        return buildResponse(HttpStatus.BAD_REQUEST, ex.getMessage(), request.getRequest().getPath().value());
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

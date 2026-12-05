
package com.jsp.hospital_management.exception;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {

	// Handle validation errors from @Valid
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, String>> handleValidationErrors(MethodArgumentNotValidException ex) {

		Map<String, String> errors = new HashMap<>();

		for (FieldError error : ex.getBindingResult().getFieldErrors()) {
			errors.put(error.getField(), error.getDefaultMessage());
		}

		return ResponseEntity.badRequest().body(errors);
	}

	// Handle ResponseStatusException
	@ExceptionHandler(ResponseStatusException.class)
	public ResponseEntity<Map<String, String>> handleResponseStatusException(ResponseStatusException ex) {

		Map<String, String> error = new HashMap<>();

		error.put("status", String.valueOf(ex.getStatusCode().value()));
		error.put("message", ex.getReason() != null ? ex.getReason() : "Request failed");

		return ResponseEntity.status(ex.getStatusCode()).body(error);
	}

	// Handle malformed JSON
	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<Map<String, String>> handleInvalidJson(HttpMessageNotReadableException ex) {

		Map<String, String> error = new HashMap<>();

		error.put("status", "400");
		error.put("message", "Invalid request body or JSON format");

		return ResponseEntity.badRequest().body(error);
	}

	// Handle incorrect parameter types
	@ExceptionHandler(MethodArgumentTypeMismatchException.class)
	public ResponseEntity<Map<String, String>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {

		Map<String, String> error = new HashMap<>();

		error.put("status", "400");
		error.put("message", "Invalid value for parameter: " + ex.getName());

		return ResponseEntity.badRequest().body(error);
	}

	// Handle access denied
	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<Map<String, Object>> handleAccessDenied(AccessDeniedException ex) {

		Map<String, Object> response = new HashMap<>();

		response.put("status", 403);
		response.put("message", "You are not authorized to perform this action");

		return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
	}

	// Handle unexpected errors
	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, String>> handleGeneralException(Exception ex) {

		Map<String, String> error = new HashMap<>();

		error.put("status", "500");
		error.put("message", "Internal server error");

		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
	}
}

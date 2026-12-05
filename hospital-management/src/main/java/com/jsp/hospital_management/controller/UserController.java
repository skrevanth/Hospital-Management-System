
package com.jsp.hospital_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.hospital_management.Dto.DoctorRegistrationRequestDto;
import com.jsp.hospital_management.Dto.ForgotPasswordRequestDto;
import com.jsp.hospital_management.Dto.ForgotPasswordResetRequestDto;
import com.jsp.hospital_management.Dto.LoginDto;
import com.jsp.hospital_management.Dto.UserRequestDto;
import com.jsp.hospital_management.Dto.UserResponseDto;
import com.jsp.hospital_management.mapper.UserMapper;
import com.jsp.hospital_management.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/users")
public class UserController {

	private final UserService userService;

	public UserController(UserService userService) {
		this.userService = userService;
	}

	// Register user
	@PostMapping("/register")
	public ResponseEntity<?> register(@Valid @RequestBody UserRequestDto dto) {
		return ResponseEntity.ok(userService.register(dto));
	}

	// Doctor registration
	@PostMapping("/register-doctor")
	public ResponseEntity<UserResponseDto> registerDoctor(@Valid @RequestBody DoctorRegistrationRequestDto dto) {

		return ResponseEntity.status(HttpStatus.CREATED).body(userService.registerDoctor(dto));
	}

	// Login user
	@PostMapping("/login")
	public ResponseEntity<?> login(@Valid @RequestBody LoginDto loginDto) {
		return ResponseEntity.ok(userService.login(loginDto));
	}

	// Check whether email is registered
	@PostMapping("/forgot-password/check-email")
	public ResponseEntity<?> checkEmail(@Valid @RequestBody ForgotPasswordRequestDto dto) {

		boolean exists = userService.emailExists(dto.getEmail());

		if (!exists) {
			return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Email is not registered");
		}

		return ResponseEntity.ok("Email verified. You can enter a new password.");
	}

	// Reset password
	@PutMapping("/forgot-password/reset")
	public ResponseEntity<?> resetPassword(@Valid @RequestBody ForgotPasswordResetRequestDto dto) {

		userService.resetPassword(dto.getEmail(), dto.getNewPassword());

		return ResponseEntity.ok("Password updated successfully");
	}

	// Get all users - ADMIN only
	@GetMapping("/getUsers")
	public ResponseEntity<List<UserResponseDto>> getAllUsers() {

		List<UserResponseDto> users = userService.getAllUsers().stream().map(UserMapper::toDto).toList();

		return ResponseEntity.ok(users);
	}
	

}

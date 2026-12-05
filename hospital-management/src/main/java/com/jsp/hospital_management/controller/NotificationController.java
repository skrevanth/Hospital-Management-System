
package com.jsp.hospital_management.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.NotificationRequestDto;
import com.jsp.hospital_management.Dto.NotificationResponseDto;
import com.jsp.hospital_management.entity.Notification;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.NotificationMapper;
import com.jsp.hospital_management.service.NotificationService;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

	@Autowired
	private NotificationService notificationService;

	// Create notification
	@PostMapping
	public ResponseEntity<NotificationResponseDto> createNotification(@RequestBody NotificationRequestDto dto) {

		Notification notification = notificationService.createNotification(dto);

		return new ResponseEntity<>(NotificationMapper.toDto(notification), HttpStatus.CREATED);
	}

	// Get doctor's notifications
	@GetMapping("/doctor/{doctorId}")
	public ResponseEntity<List<NotificationResponseDto>> getDoctorNotifications(@PathVariable Long doctorId,
			@AuthenticationPrincipal User loggedInUser) {

		List<Notification> notifications = notificationService.getDoctorNotifications(doctorId, loggedInUser.getId());

		List<NotificationResponseDto> response = notifications.stream().map(NotificationMapper::toDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(response);
	}

	// Get patient's notifications
	@GetMapping("/patient/{patientId}")
	public ResponseEntity<List<NotificationResponseDto>> getPatientNotifications(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		List<Notification> notifications = notificationService.getPatientNotifications(patientId, loggedInUser.getId());

		List<NotificationResponseDto> response = notifications.stream().map(NotificationMapper::toDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(response);
	}

	// Get doctor's unread notifications
	@GetMapping("/doctor/{doctorId}/unread")
	public ResponseEntity<List<NotificationResponseDto>> getUnreadDoctorNotifications(@PathVariable Long doctorId,
			@AuthenticationPrincipal User loggedInUser) {

		List<Notification> notifications = notificationService.getUnreadDoctorNotifications(doctorId,
				loggedInUser.getId());

		List<NotificationResponseDto> response = notifications.stream().map(NotificationMapper::toDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(response);
	}

	// Get patient's unread notifications
	@GetMapping("/patient/{patientId}/unread")
	public ResponseEntity<List<NotificationResponseDto>> getUnreadPatientNotifications(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		List<Notification> notifications = notificationService.getUnreadPatientNotifications(patientId,
				loggedInUser.getId());

		List<NotificationResponseDto> response = notifications.stream().map(NotificationMapper::toDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(response);
	}

	// Mark notification as read
	@PutMapping("/{notificationId}/read")
	public ResponseEntity<NotificationResponseDto> markAsRead(@PathVariable Long notificationId,
			@AuthenticationPrincipal User loggedInUser) {

		Notification notification = notificationService.markAsRead(notificationId, loggedInUser.getId());

		return ResponseEntity.ok(NotificationMapper.toDto(notification));
	}
}

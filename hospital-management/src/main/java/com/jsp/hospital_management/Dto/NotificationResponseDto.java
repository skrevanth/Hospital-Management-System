
package com.jsp.hospital_management.Dto;

import java.time.LocalDateTime;

public class NotificationResponseDto {

	private Long notificationId;
	private String title;
	private String message;
	private String notificationType;
	private LocalDateTime createdAt;
	private boolean readStatus;
	private Long userId;

	public NotificationResponseDto() {
	}

	public NotificationResponseDto(Long notificationId, String title, String message, String notificationType,
			LocalDateTime createdAt, boolean readStatus, Long userId) {

		this.notificationId = notificationId;
		this.title = title;
		this.message = message;
		this.notificationType = notificationType;
		this.createdAt = createdAt;
		this.readStatus = readStatus;
		this.userId = userId;
	}

	public Long getNotificationId() {
		return notificationId;
	}

	public void setNotificationId(Long notificationId) {
		this.notificationId = notificationId;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public String getNotificationType() {
		return notificationType;
	}

	public void setNotificationType(String notificationType) {
		this.notificationType = notificationType;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public boolean isReadStatus() {
		return readStatus;
	}

	public void setReadStatus(boolean readStatus) {
		this.readStatus = readStatus;
	}

	public Long getUserId() {
		return userId;
	}

	public void setUserId(Long userId) {
		this.userId = userId;
	}
}

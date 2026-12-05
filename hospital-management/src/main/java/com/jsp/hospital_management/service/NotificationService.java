
package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.NotificationRequestDto;
import com.jsp.hospital_management.entity.Notification;

public interface NotificationService {

	Notification createNotification(NotificationRequestDto dto);

	List<Notification> getDoctorNotifications(Long doctorId, Long loggedInUserId);

	List<Notification> getPatientNotifications(Long patientId, Long loggedInUserId);

	List<Notification> getUnreadDoctorNotifications(Long doctorId, Long loggedInUserId);

	List<Notification> getUnreadPatientNotifications(Long patientId, Long loggedInUserId);

	Notification markAsRead(Long notificationId, Long loggedInUserId);
}


package com.jsp.hospital_management.serviceimpl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.NotificationRequestDto;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.entity.Notification;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.repository.NotificationRepository;

import com.jsp.hospital_management.service.NotificationService;

@Service
public class NotificationServiceImpl implements NotificationService {

	@Autowired
	private NotificationRepository notificationRepository;

//	@Autowired
//	private UserRepository userRepository;

	@Autowired
	private DoctorRepository doctorRepository;

	@Autowired
	private PatientRepository patientRepository;

	// Create notification
	@Override
	public Notification createNotification(NotificationRequestDto dto) {

		if ((dto.getDoctorId() == null && dto.getPatientId() == null)
				|| (dto.getDoctorId() != null && dto.getPatientId() != null)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide either doctorId or patientId");
		}

		User user;

		if (dto.getDoctorId() != null) {

			Doctor doctor = doctorRepository.findById(dto.getDoctorId())
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

			user = doctor.getUser();

		} else {

			Patient patient = patientRepository.findById(dto.getPatientId())
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));

			user = patient.getUser();
		}

		if (user == null) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Recipient user account not found");
		}

		Notification notification = new Notification();
		notification.setTitle(dto.getTitle());
		notification.setMessage(dto.getMessage());
		notification.setNotificationType(dto.getNotificationType());
		notification.setCreatedAt(LocalDateTime.now());
		notification.setReadStatus(false);
		notification.setUser(user);

		return notificationRepository.save(notification);
	}

	// Get doctor's notifications
	@Override
	public List<Notification> getDoctorNotifications(Long doctorId, Long loggedInUserId) {

		Doctor doctor = doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		if (doctor.getUser() == null || !Objects.equals(doctor.getUser().getId(), loggedInUserId)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot access another doctor's notifications");
		}

		return notificationRepository.findByUser(doctor.getUser());
	}

	// Get patient's notifications
	@Override
	public List<Notification> getPatientNotifications(Long patientId, Long loggedInUserId) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));

		if (patient.getUser() == null || !Objects.equals(patient.getUser().getId(), loggedInUserId)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You cannot access another patient's notifications");
		}

		return notificationRepository.findByUser(patient.getUser());
	}

	// Get doctor's unread notifications
	@Override
	public List<Notification> getUnreadDoctorNotifications(Long doctorId, Long loggedInUserId) {

		Doctor doctor = doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		if (doctor.getUser() == null || !Objects.equals(doctor.getUser().getId(), loggedInUserId)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot access another doctor's notifications");
		}

		return notificationRepository.findByUserAndReadStatusFalse(doctor.getUser());
	}

	// Get patient's unread notifications
	@Override
	public List<Notification> getUnreadPatientNotifications(Long patientId, Long loggedInUserId) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));

		if (patient.getUser() == null || !Objects.equals(patient.getUser().getId(), loggedInUserId)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You cannot access another patient's notifications");
		}

		return notificationRepository.findByUserAndReadStatusFalse(patient.getUser());
	}

	// Mark notification as read
	@Override
	public Notification markAsRead(Long notificationId, Long loggedInUserId) {

		Notification notification = notificationRepository.findById(notificationId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));

		if (notification.getUser() == null || !Objects.equals(notification.getUser().getId(), loggedInUserId)) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot update another user's notification");
		}

		notification.setReadStatus(true);

		return notificationRepository.save(notification);
	}
}


package com.jsp.hospital_management.serviceimpl;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.AppointmentRequestDto;
import com.jsp.hospital_management.Dto.NotificationRequestDto;
import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.DoctorAvailability;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.enums.AppointamentStatus;
import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.DoctorAvailabilityRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.service.AppointmentService;
import com.jsp.hospital_management.service.NotificationService;

@Service
public class AppointmentServiceImpl implements AppointmentService {

	private final AppointmentRepository appointmentRepository;
	private final DoctorRepository doctorRepository;
	private final PatientRepository patientRepository;
	private final DoctorAvailabilityRepository doctorAvailabilityRepository;
	private final NotificationService notificationService;

	public AppointmentServiceImpl(AppointmentRepository appointmentRepository, DoctorRepository doctorRepository,
			PatientRepository patientRepository, DoctorAvailabilityRepository doctorAvailabilityRepository,
			NotificationService notificationService) {

		this.appointmentRepository = appointmentRepository;
		this.doctorRepository = doctorRepository;
		this.patientRepository = patientRepository;
		this.doctorAvailabilityRepository = doctorAvailabilityRepository;
		this.notificationService = notificationService;
	}

	// BOOK APPOINTMENT
	@Override
	@Transactional
	public Appointment bookAppointment(AppointmentRequestDto dto, Long patientUserId) {

		validateRequest(dto);

		Doctor doctor = doctorRepository.findById(dto.getDoctorId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		Patient patient = patientRepository.findByUser_Id(patientUserId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

		LocalDate appointmentDate = dto.getAppointmentDate();
		LocalTime appointmentTime = dto.getAppointmentTime();

		validateDateAndTime(appointmentDate, appointmentTime);

		validateDoctorAvailability(doctor.getDoctorId(), appointmentDate, appointmentTime);

		List<Appointment> existingAppointments = appointmentRepository
				.findByDoctor_DoctorIdAndAppointmentDateAndAppointmentTime(doctor.getDoctorId(), appointmentDate,
						appointmentTime);

		boolean alreadyBooked = existingAppointments.stream()
				.anyMatch(appointment -> appointment.getStatus() != AppointamentStatus.CANCELLED);

		if (alreadyBooked) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This appointment slot is already booked");
		}

		Appointment appointment = new Appointment();

		appointment.setAppointmentDate(appointmentDate);
		appointment.setAppointmentTime(appointmentTime);
		appointment.setDoctor(doctor);
		appointment.setPatient(patient);
		appointment.setStatus(AppointamentStatus.BOOKED);

		Appointment savedAppointment = appointmentRepository.save(appointment);

		// NOTIFY DOCTOR
		NotificationRequestDto notification = new NotificationRequestDto();

		notification.setDoctorId(doctor.getDoctorId());
		notification.setTitle("New Appointment");

		notification.setMessage("You have received a new appointment from " + patient.getUser().getEmail() + " on "
				+ appointmentDate + " at " + appointmentTime);

		notification.setNotificationType("APPOINTMENT");

		notificationService.createNotification(notification);

		return savedAppointment;
	}

	// GET APPOINTMENTS BY DOCTOR
	@Override
	@Transactional(readOnly = true)
	public List<Appointment> getAppointmentsByDoctorId(Long doctorId) {

		return appointmentRepository.findByDoctor_DoctorId(doctorId);
	}

	// GET APPOINTMENTS BY PATIENT
	@Override
	@Transactional(readOnly = true)
	public List<Appointment> getAppointmentsByPatientId(Long patientId) {

		return appointmentRepository.findByPatient_PatientId(patientId);
	}

	// GET ALL APPOINTMENTS - ADMIN
	@Override
	@Transactional(readOnly = true)
	public List<Appointment> getAllAppointments() {

		return appointmentRepository.findAll().stream()
				.sorted((a, b) -> Long.compare(a.getAppointmentId(), b.getAppointmentId())).toList();
	}

	// GET BOOKED SLOTS BY DOCTOR AND DATE
	@Override
	@Transactional(readOnly = true)
	public List<LocalTime> getBookedSlotsByDoctorAndDate(Long doctorId, LocalDate date) {

		List<Appointment> appointments = appointmentRepository.findByDoctor_DoctorIdAndAppointmentDate(doctorId, date);

		return appointments.stream()
				.filter(appointment -> appointment.getStatus() == AppointamentStatus.BOOKED
						|| appointment.getStatus() == AppointamentStatus.CONFIRMED)
				.map(Appointment::getAppointmentTime).toList();
	}

	// UPDATE APPOINTMENT STATUS
	@Override
	@Transactional
	public Appointment updateStatus(Long appointmentId, AppointamentStatus newStatus) {

		if (newStatus == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment status is required");
		}

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		AppointamentStatus currentStatus = appointment.getStatus();

		if (currentStatus == newStatus) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment already has this status");
		}

		boolean validTransition = false;

		if (currentStatus == AppointamentStatus.BOOKED) {

			validTransition = newStatus == AppointamentStatus.CONFIRMED || newStatus == AppointamentStatus.CANCELLED;

		} else if (currentStatus == AppointamentStatus.CONFIRMED) {

			validTransition = newStatus == AppointamentStatus.COMPLETED || newStatus == AppointamentStatus.CANCELLED;
		}

		if (!validTransition) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid appointment status transition");
		}

		appointment.setStatus(newStatus);

		Appointment updatedAppointment = appointmentRepository.save(appointment);

		// NOTIFY PATIENT
		NotificationRequestDto notification = new NotificationRequestDto();

		notification.setPatientId(appointment.getPatient().getPatientId());

		switch (newStatus) {

		case CONFIRMED:

			notification.setTitle("Appointment Confirmed");

			notification.setMessage("Your appointment has been confirmed for " + appointment.getAppointmentDate()
					+ " at " + appointment.getAppointmentTime());

			break;

		case CANCELLED:

			notification.setTitle("Appointment Cancelled");

			notification.setMessage(
					"Your appointment scheduled for " + appointment.getAppointmentDate() + " has been cancelled.");

			break;

		case COMPLETED:

			notification.setTitle("Appointment Completed");

			notification.setMessage("Your appointment on " + appointment.getAppointmentDate() + " has been completed.");

			break;

		default:
			return updatedAppointment;
		}

		notification.setNotificationType("APPOINTMENT");

		notificationService.createNotification(notification);

		return updatedAppointment;
	}

	// RESCHEDULE APPOINTMENT
	@Override
	@Transactional
	public Appointment rescheduleAppointment(Long appointmentId, AppointmentRequestDto dto) {

		validateRequest(dto);

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if (appointment.getStatus() == AppointamentStatus.COMPLETED
				|| appointment.getStatus() == AppointamentStatus.CANCELLED) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Completed or cancelled appointments cannot be rescheduled");
		}

		// PREVENT DOCTOR CHANGE
		if (!Objects.equals(appointment.getDoctor().getDoctorId(), dto.getDoctorId())) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Doctor cannot be changed while rescheduling");
		}

		LocalDate newDate = dto.getAppointmentDate();
		LocalTime newTime = dto.getAppointmentTime();

		validateDateAndTime(newDate, newTime);

		validateDoctorAvailability(appointment.getDoctor().getDoctorId(), newDate, newTime);

		List<Appointment> existingAppointments = appointmentRepository
				.findByDoctor_DoctorIdAndAppointmentDateAndAppointmentTime(appointment.getDoctor().getDoctorId(),
						newDate, newTime);

		boolean alreadyBooked = existingAppointments.stream()
				.anyMatch(existing -> !Objects.equals(existing.getAppointmentId(), appointmentId)
						&& existing.getStatus() != AppointamentStatus.CANCELLED);

		if (alreadyBooked) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This appointment slot is already booked");
		}

		appointment.setAppointmentDate(newDate);
		appointment.setAppointmentTime(newTime);

		return appointmentRepository.save(appointment);
	}

	// COMMON REQUEST VALIDATION
	private void validateRequest(AppointmentRequestDto dto) {

		if (dto == null || dto.getDoctorId() == null || dto.getAppointmentDate() == null
				|| dto.getAppointmentTime() == null) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Doctor ID, appointment date and appointment time are required");
		}
	}

	// VALIDATE DATE AND TIME
	private void validateDateAndTime(LocalDate appointmentDate, LocalTime appointmentTime) {

		LocalDate today = LocalDate.now();
		LocalTime now = LocalTime.now();

		if (appointmentDate.isBefore(today)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Past dates are not allowed");
		}

		if (appointmentDate.equals(today) && !appointmentTime.isAfter(now)) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Past appointment times are not allowed");
		}
	}

	// VALIDATE DOCTOR AVAILABILITY AND SLOT
	private void validateDoctorAvailability(Long doctorId, LocalDate appointmentDate, LocalTime appointmentTime) {

		DayOfWeek day = appointmentDate.getDayOfWeek();

		DoctorAvailability availability = doctorAvailabilityRepository.findByDoctor_DoctorIdAndDayOfWeek(doctorId, day)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
						"Doctor is not available on this day"));

		if (!availability.isAvailable()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Doctor is not available on this day");
		}

		if (availability.getStartTime() == null || availability.getEndTime() == null
				|| availability.getSlotDuration() <= 0) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Doctor availability configuration is invalid");
		}

		LocalTime slotEnd = appointmentTime.plusMinutes(availability.getSlotDuration());

		if (appointmentTime.isBefore(availability.getStartTime()) || slotEnd.isAfter(availability.getEndTime())) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Appointment time is outside doctor's working hours");
		}

		long minutes = Duration.between(availability.getStartTime(), appointmentTime).toMinutes();

		if (minutes < 0 || minutes % availability.getSlotDuration() != 0) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid appointment slot");
		}
	}
}


package com.jsp.hospital_management.serviceimpl;

import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.NotificationRequestDto;
import com.jsp.hospital_management.Dto.PrescriptionRequestDto;
import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.entity.Prescription;
import com.jsp.hospital_management.enums.AppointamentStatus;
import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.repository.PrescriptionRepository;
import com.jsp.hospital_management.service.NotificationService;
import com.jsp.hospital_management.service.PrescriptionService;

@Service
public class PrescriptionServiceImpl implements PrescriptionService {

	private final PrescriptionRepository prescriptionRepository;
	private final AppointmentRepository appointmentRepository;
	private final DoctorRepository doctorRepository;
	private final PatientRepository patientRepository;
	private final NotificationService notificationService;

	public PrescriptionServiceImpl(PrescriptionRepository prescriptionRepository,
			AppointmentRepository appointmentRepository, DoctorRepository doctorRepository,
			PatientRepository patientRepository, NotificationService notificationService) {

		this.prescriptionRepository = prescriptionRepository;
		this.appointmentRepository = appointmentRepository;
		this.doctorRepository = doctorRepository;
		this.patientRepository = patientRepository;
		this.notificationService = notificationService;
	}

	@Override
	public Prescription savePrescription(PrescriptionRequestDto dto, Long doctorUserId) {

		Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

		Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		// Verify doctor ownership
		if (!Objects.equals(appointment.getDoctor().getDoctorId(), doctor.getDoctorId())) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You cannot create a prescription for another doctor's appointment");
		}

		// Allow prescription only for completed appointments
		if (appointment.getStatus() != AppointamentStatus.COMPLETED) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Prescription can only be created for completed appointments");
		}

		// Prevent duplicate prescriptions
		boolean prescriptionExists = prescriptionRepository.findByAppointment_AppointmentId(dto.getAppointmentId())
				.isPresent();

		if (prescriptionExists) {

			throw new ResponseStatusException(HttpStatus.CONFLICT, "Prescription already exists for this appointment");
		}

		// Create prescription
		Prescription prescription = new Prescription();

		prescription.setDiagnosis(dto.getDiagnosis());
		prescription.setMedicines(dto.getMedicines());
		prescription.setInstructions(dto.getInstructions());
		prescription.setAppointment(appointment);

		// Save prescription
		Prescription savedPrescription = prescriptionRepository.save(prescription);

		// Automatically notify patient
		NotificationRequestDto notification = new NotificationRequestDto();

		notification.setPatientId(appointment.getPatient().getPatientId());

		notification.setTitle("New Prescription Available");

		notification.setMessage(
				"Your doctor " + doctor.getUser().getName() + " has created a prescription for your appointment on "
						+ appointment.getAppointmentDate() + ". Please check your prescription.");

		notification.setNotificationType("PRESCRIPTION");

		notificationService.createNotification(notification);

		return savedPrescription;
	}

	@Override
	public Prescription getPrescriptionByAppointmentId(Long appointmentId, Long userId, String role) {

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if ("PATIENT".equalsIgnoreCase(role)) {

			Patient patient = patientRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

			if (!Objects.equals(appointment.getPatient().getPatientId(), patient.getPatientId())) {

				throw new ResponseStatusException(HttpStatus.FORBIDDEN,
						"You cannot access another patient's prescription");
			}

		} else if ("DOCTOR".equalsIgnoreCase(role)) {

			Doctor doctor = doctorRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

			if (!Objects.equals(appointment.getDoctor().getDoctorId(), doctor.getDoctorId())) {

				throw new ResponseStatusException(HttpStatus.FORBIDDEN,
						"You cannot access another doctor's prescription");
			}

		} else {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to access prescriptions");
		}

		return prescriptionRepository.findByAppointment_AppointmentId(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Prescription not found"));
	}
}

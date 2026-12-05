
package com.jsp.hospital_management.serviceimpl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.PatientAppointmentResponseDto;
import com.jsp.hospital_management.Dto.PatientDashboardResponseDto;
import com.jsp.hospital_management.Dto.PatientMedicalHistoryResponseDto;
import com.jsp.hospital_management.Dto.PatientMedicalRecordResponseDto;
import com.jsp.hospital_management.Dto.PatientPrescriptionResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileUpdateDto;
import com.jsp.hospital_management.Dto.NotificationRequestDto;

import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.entity.MedicalHistory;
import com.jsp.hospital_management.entity.MedicalRecord;
import com.jsp.hospital_management.entity.Patient;

import com.jsp.hospital_management.enums.AppointamentStatus;

import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.MedicalHistoryRepository;
import com.jsp.hospital_management.repository.MedicalRecordRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.repository.PrescriptionRepository;

import com.jsp.hospital_management.service.PatientDashboardService;
import com.jsp.hospital_management.service.NotificationService;

@Service
public class PatientDashboardServiceImpl implements PatientDashboardService {

	private final AppointmentRepository appointmentRepository;
	private final PatientRepository patientRepository;
	private final MedicalHistoryRepository medicalHistoryRepository;
	private final MedicalRecordRepository medicalRecordRepository;
	private final PrescriptionRepository prescriptionRepository;
	private final NotificationService notificationService;

	public PatientDashboardServiceImpl(AppointmentRepository appointmentRepository, PatientRepository patientRepository,
			MedicalHistoryRepository medicalHistoryRepository, MedicalRecordRepository medicalRecordRepository,
			PrescriptionRepository prescriptionRepository, NotificationService notificationService) {

		this.appointmentRepository = appointmentRepository;
		this.patientRepository = patientRepository;
		this.medicalHistoryRepository = medicalHistoryRepository;
		this.medicalRecordRepository = medicalRecordRepository;
		this.prescriptionRepository = prescriptionRepository;
		this.notificationService = notificationService;
	}

	// 1. Patient Dashboard Summary
	@Override
	public PatientDashboardResponseDto getPatientDashboard(Long patientId) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new RuntimeException("Patient not found"));

		long total = appointmentRepository.countByPatient_PatientId(patientId);

		long booked = appointmentRepository.countByPatient_PatientIdAndStatus(patientId, AppointamentStatus.BOOKED);

		long confirmed = appointmentRepository.countByPatient_PatientIdAndStatus(patientId,
				AppointamentStatus.CONFIRMED);

		long completed = appointmentRepository.countByPatient_PatientIdAndStatus(patientId,
				AppointamentStatus.COMPLETED);

		long cancelled = appointmentRepository.countByPatient_PatientIdAndStatus(patientId,
				AppointamentStatus.CANCELLED);

		return new PatientDashboardResponseDto(patient.getPatientId(), patient.getUser().getName(), total, booked,
				confirmed, completed, cancelled);
	}

	// 2. Get Patient Appointments
	@Override
	public List<PatientAppointmentResponseDto> getPatientAppointments(Long patientId) {

		patientRepository.findById(patientId).orElseThrow(() -> new RuntimeException("Patient not found"));

		List<Appointment> appointments = appointmentRepository.findByPatient_PatientId(patientId);

		return appointments.stream()
				.map(appointment -> new PatientAppointmentResponseDto(appointment.getAppointmentId(),
						appointment.getDoctor().getDoctorId(), appointment.getDoctor().getUser().getName(),
						appointment.getDoctor().getSpecialization(), appointment.getAppointmentDate(),
						appointment.getAppointmentTime(), appointment.getStatus()))
				.toList();
	}

	// 3. Get Patient Profile
	@Override
	public PatientProfileResponseDto getPatientProfile(Long patientId) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new RuntimeException("Patient not found"));

		return new PatientProfileResponseDto(patient.getPatientId(), patient.getUser().getName(),
				patient.getUser().getEmail(), patient.getUser().getPhone(), patient.getAge(), patient.getGender(),
				patient.getBloodGroup(), patient.getAddress());
	}

	// 4. Update Patient Profile
	@Override
	public PatientProfileResponseDto updatePatientProfile(Long patientId, PatientProfileUpdateDto dto) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new RuntimeException("Patient not found"));

		patient.setAge(dto.getAge());
		patient.setGender(dto.getGender());
		patient.setBloodGroup(dto.getBloodGroup());
		patient.setAddress(dto.getAddress());

		Patient updatedPatient = patientRepository.save(patient);

		return new PatientProfileResponseDto(updatedPatient.getPatientId(), updatedPatient.getUser().getName(),
				updatedPatient.getUser().getEmail(), updatedPatient.getUser().getPhone(), updatedPatient.getAge(),
				updatedPatient.getGender(), updatedPatient.getBloodGroup(), updatedPatient.getAddress());
	}

	// 5. Cancel Patient Appointment
	@Override
	public PatientAppointmentResponseDto cancelPatientAppointment(Long patientId, Long appointmentId) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new RuntimeException("Patient not found"));

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new RuntimeException("Appointment not found"));

		if (!appointment.getPatient().getPatientId().equals(patient.getPatientId())) {
			throw new RuntimeException("This appointment does not belong to this patient");
		}

		if (appointment.getStatus() != AppointamentStatus.BOOKED
				&& appointment.getStatus() != AppointamentStatus.CONFIRMED) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This appointment cannot be cancelled");
		}

		appointment.setStatus(AppointamentStatus.CANCELLED);

		Appointment cancelledAppointment = appointmentRepository.save(appointment);

		// Automatically notify doctor
		NotificationRequestDto notification = new NotificationRequestDto();

		notification.setDoctorId(cancelledAppointment.getDoctor().getDoctorId());

		notification.setTitle("Appointment Cancelled");

		notification.setMessage("Patient " + patient.getUser().getName()
				+ " has cancelled the appointment scheduled for " + cancelledAppointment.getAppointmentDate() + " at "
				+ cancelledAppointment.getAppointmentTime());

		notification.setNotificationType("APPOINTMENT");

		notificationService.createNotification(notification);

		return new PatientAppointmentResponseDto(cancelledAppointment.getAppointmentId(),
				cancelledAppointment.getDoctor().getDoctorId(), cancelledAppointment.getDoctor().getUser().getName(),
				cancelledAppointment.getDoctor().getSpecialization(), cancelledAppointment.getAppointmentDate(),
				cancelledAppointment.getAppointmentTime(), cancelledAppointment.getStatus());
	}

	// 6. Get Patient Medical History
	@Override
	public List<PatientMedicalHistoryResponseDto> getPatientMedicalHistory(Long patientId) {

		patientRepository.findById(patientId).orElseThrow(() -> new RuntimeException("Patient not found"));

		List<MedicalHistory> histories = medicalHistoryRepository.findByPatient_PatientId(patientId);

		return histories.stream()
				.map(history -> new PatientMedicalHistoryResponseDto(history.getHistoryId(), history.getConditionName(),
						history.getDescription(), history.getTreatment(), history.getAllergies(),
						history.getDiagnosisDate()))
				.toList();
	}

	// 7. Get Patient Medical Records
	@Override
	public List<PatientMedicalRecordResponseDto> getPatientMedicalRecords(Long patientId) {

		patientRepository.findById(patientId).orElseThrow(() -> new RuntimeException("Patient not found"));

		List<MedicalRecord> records = medicalRecordRepository.findByPatient_PatientId(patientId);

		return records.stream()
				.map(record -> new PatientMedicalRecordResponseDto(record.getRecordId(), record.getRecordName(),
						record.getRecordType(), record.getDescription(), record.getFileUrl(), record.getRecordDate()))
				.toList();
	}

	// 8. Get Patient Prescriptions
	@Override
	public List<PatientPrescriptionResponseDto> getPatientPrescriptions(Long patientId) {

		patientRepository.findById(patientId).orElseThrow(() -> new RuntimeException("Patient not found"));

		List<Appointment> appointments = appointmentRepository.findByPatient_PatientId(patientId);

		return appointments.stream()
				.map(appointment -> prescriptionRepository
						.findByAppointment_AppointmentId(appointment.getAppointmentId()))
				.filter(java.util.Optional::isPresent).map(java.util.Optional::get)
				.map(prescription -> new PatientPrescriptionResponseDto(prescription.getPrescriptionId(),
						prescription.getAppointment().getAppointmentId(), prescription.getDiagnosis(),
						prescription.getMedicines(), prescription.getInstructions()))
				.toList();
	}
}

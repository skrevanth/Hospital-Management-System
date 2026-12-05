
package com.jsp.hospital_management.serviceimpl;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.DoctorAppointmentResponseDto;
import com.jsp.hospital_management.Dto.DoctorAppointmentStatusUpdateDto;
import com.jsp.hospital_management.Dto.DoctorDashboardResponseDto;
import com.jsp.hospital_management.Dto.DoctorPatientResponseDto;
import com.jsp.hospital_management.Dto.DoctorProfileResponseDto;
import com.jsp.hospital_management.Dto.DoctorProfileUpdateDto;
import com.jsp.hospital_management.Dto.PrescriptionRequestDto;

import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.MedicalHistory;
import com.jsp.hospital_management.entity.MedicalRecord;
import com.jsp.hospital_management.entity.Prescription;

import com.jsp.hospital_management.enums.AppointamentStatus;

import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.MedicalHistoryRepository;
import com.jsp.hospital_management.repository.MedicalRecordRepository;

import com.jsp.hospital_management.service.DoctorDashboardService;
import com.jsp.hospital_management.service.PrescriptionService;

@Service
public class DoctorDashboardServiceImpl implements DoctorDashboardService {

	private final AppointmentRepository appointmentRepository;
	private final DoctorRepository doctorRepository;
	private final MedicalHistoryRepository medicalHistoryRepository;
	private final MedicalRecordRepository medicalRecordRepository;
	private final PrescriptionService prescriptionService;

	public DoctorDashboardServiceImpl(AppointmentRepository appointmentRepository, DoctorRepository doctorRepository,
			MedicalHistoryRepository medicalHistoryRepository, MedicalRecordRepository medicalRecordRepository,
			PrescriptionService prescriptionService) {

		this.appointmentRepository = appointmentRepository;
		this.doctorRepository = doctorRepository;
		this.medicalHistoryRepository = medicalHistoryRepository;
		this.medicalRecordRepository = medicalRecordRepository;
		this.prescriptionService = prescriptionService;
	}

	@Override
	public DoctorDashboardResponseDto getDoctorDashboard(Long doctorId) {

		Doctor doctor = doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		long total = appointmentRepository.countByDoctor_DoctorId(doctorId);
		long booked = appointmentRepository.countByDoctor_DoctorIdAndStatus(doctorId, AppointamentStatus.BOOKED);
		long confirmed = appointmentRepository.countByDoctor_DoctorIdAndStatus(doctorId, AppointamentStatus.CONFIRMED);
		long completed = appointmentRepository.countByDoctor_DoctorIdAndStatus(doctorId, AppointamentStatus.COMPLETED);
		long cancelled = appointmentRepository.countByDoctor_DoctorIdAndStatus(doctorId, AppointamentStatus.CANCELLED);

		return new DoctorDashboardResponseDto(doctor.getDoctorId(), doctor.getUser().getName(),
				doctor.getSpecialization(), total, booked, confirmed, completed, cancelled);
	}

	@Override
	public List<DoctorAppointmentResponseDto> getDoctorAppointments(Long doctorId) {

		doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		List<Appointment> appointments = appointmentRepository.findByDoctor_DoctorId(doctorId);

		return appointments.stream()
				.map(appointment -> new DoctorAppointmentResponseDto(appointment.getAppointmentId(),
						appointment.getPatient().getPatientId(), appointment.getPatient().getUser().getName(),
						appointment.getPatient().getUser().getEmail(), appointment.getPatient().getUser().getPhone(),
						appointment.getAppointmentDate(), appointment.getAppointmentTime(), appointment.getStatus()))
				.toList();
	}

	@Override
	public DoctorAppointmentResponseDto updateAppointmentStatus(Long doctorId, Long appointmentId,
			DoctorAppointmentStatusUpdateDto dto) {

		doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if (!Objects.equals(appointment.getDoctor().getDoctorId(), doctorId)) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This appointment does not belong to this doctor");
		}

		AppointamentStatus currentStatus = appointment.getStatus();
		AppointamentStatus newStatus = dto.getStatus();

		if (newStatus == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment status is required");
		}

		if (currentStatus == newStatus) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment already has this status");
		}

		if (currentStatus == AppointamentStatus.BOOKED && newStatus != AppointamentStatus.CONFIRMED
				&& newStatus != AppointamentStatus.CANCELLED) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status transition");
		}

		if (currentStatus == AppointamentStatus.CONFIRMED && newStatus != AppointamentStatus.COMPLETED
				&& newStatus != AppointamentStatus.CANCELLED) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status transition");
		}

		if (currentStatus == AppointamentStatus.COMPLETED || currentStatus == AppointamentStatus.CANCELLED) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Appointment cannot be updated");
		}

		appointment.setStatus(newStatus);

		Appointment updatedAppointment = appointmentRepository.save(appointment);

		return new DoctorAppointmentResponseDto(updatedAppointment.getAppointmentId(),
				updatedAppointment.getPatient().getPatientId(), updatedAppointment.getPatient().getUser().getName(),
				updatedAppointment.getPatient().getUser().getEmail(),
				updatedAppointment.getPatient().getUser().getPhone(), updatedAppointment.getAppointmentDate(),
				updatedAppointment.getAppointmentTime(), updatedAppointment.getStatus());
	}

	@Override
	public List<DoctorPatientResponseDto> getDoctorPatients(Long doctorId) {

		doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		List<Appointment> appointments = appointmentRepository.findByDoctor_DoctorId(doctorId);

		return appointments.stream().map(Appointment::getPatient).distinct()
				.map(patient -> new DoctorPatientResponseDto(patient.getPatientId(), patient.getUser().getName(),
						patient.getUser().getEmail(), patient.getUser().getPhone(), patient.getAge(),
						patient.getGender(), patient.getBloodGroup()))
				.toList();
	}

	@Override
	public List<MedicalHistory> getPatientMedicalHistory(Long doctorId, Long patientId) {

		doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		boolean hasAppointment = appointmentRepository.findByDoctor_DoctorId(doctorId).stream()
				.anyMatch(appointment -> Objects.equals(appointment.getPatient().getPatientId(), patientId));

		if (!hasAppointment) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"This patient does not have an appointment with this doctor");
		}

		return medicalHistoryRepository.findByPatient_PatientId(patientId);
	}

	@Override
	public List<MedicalRecord> getPatientMedicalRecords(Long doctorId, Long patientId) {

		doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		boolean hasAppointment = appointmentRepository.findByDoctor_DoctorId(doctorId).stream()
				.anyMatch(appointment -> Objects.equals(appointment.getPatient().getPatientId(), patientId));

		if (!hasAppointment) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"This patient does not have an appointment with this doctor");
		}

		return medicalRecordRepository.findByPatient_PatientId(patientId);
	}

	@Override
	public Prescription createDoctorPrescription(Long doctorId, PrescriptionRequestDto dto) {

		Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if (!Objects.equals(appointment.getDoctor().getDoctorId(), doctorId)) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This appointment does not belong to this doctor");
		}

		Long doctorUserId = appointment.getDoctor().getUser().getId();

		return prescriptionService.savePrescription(dto, doctorUserId);
	}

	@Override
	public Prescription getDoctorPrescription(Long doctorId, Long appointmentId) {

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if (!Objects.equals(appointment.getDoctor().getDoctorId(), doctorId)) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This appointment does not belong to this doctor");
		}

		Long doctorUserId = appointment.getDoctor().getUser().getId();

		return prescriptionService.getPrescriptionByAppointmentId(appointmentId, doctorUserId, "DOCTOR");
	}

	@Override
	public DoctorProfileResponseDto getDoctorProfile(Long doctorId) {

		Doctor doctor = doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		DoctorProfileResponseDto dto = new DoctorProfileResponseDto();

		dto.setDoctorId(doctor.getDoctorId());
		dto.setName(doctor.getUser().getName());
		dto.setEmail(doctor.getUser().getEmail());
		dto.setPhone(doctor.getUser().getPhone());
		dto.setSpecialization(doctor.getSpecialization());
		dto.setExperience(doctor.getExperience());
		dto.setConsultationFee(doctor.getConsultationFee());

		return dto;
	}

	@Override
	public DoctorProfileResponseDto updateDoctorProfile(Long doctorId, DoctorProfileUpdateDto dto) {

		Doctor doctor = doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));

		if (dto == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profile data is required");
		}

		if (dto.getSpecialization() == null || dto.getSpecialization().isBlank()) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Specialization is required");
		}

		if (dto.getExperience() < 0 || dto.getExperience() > 60) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Experience must be between 0 and 60 years");
		}

		if (dto.getConsultationFee() == null || dto.getConsultationFee().compareTo(BigDecimal.ZERO) <= 0) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Consultation fee must be greater than zero");
		}

		doctor.setSpecialization(dto.getSpecialization().trim());
		doctor.setExperience(dto.getExperience());
		doctor.setConsultationFee(dto.getConsultationFee());

		doctorRepository.save(doctor);

		return getDoctorProfile(doctorId);
	}
	
	@Override
	public Long getDoctorIdByUserId(Long userId) {

	    Doctor doctor = doctorRepository.findByUser_Id(userId)
	            .orElseThrow(() -> new ResponseStatusException(
	                    HttpStatus.NOT_FOUND,
	                    "Doctor profile not found for this user"
	            ));

	    return doctor.getDoctorId();
	}

}

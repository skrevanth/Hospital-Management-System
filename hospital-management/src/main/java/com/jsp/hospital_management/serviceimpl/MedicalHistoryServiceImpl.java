
package com.jsp.hospital_management.serviceimpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.MedicalHistoryRequestDto;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.MedicalHistory;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.MedicalHistoryRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.service.MedicalHistoryService;

@Service
public class MedicalHistoryServiceImpl implements MedicalHistoryService {

	@Autowired
	private MedicalHistoryRepository historyRepository;

	@Autowired
	private PatientRepository patientRepository;

	@Autowired
	private DoctorRepository doctorRepository;

	@Autowired
	private AppointmentRepository appointmentRepository;

	@Override
	public MedicalHistory addMedicalHistory(MedicalHistoryRequestDto dto, Long doctorUserId) {

		Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

		Patient patient = patientRepository.findById(dto.getPatientId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));

		// Verify that this doctor has an appointment with this patient
		boolean authorized = appointmentRepository.findByDoctor_DoctorId(doctor.getDoctorId()).stream()
				.anyMatch(appointment -> appointment.getPatient().getPatientId().equals(patient.getPatientId())
						&& appointment.getStatus() != null && !appointment.getStatus().name().equals("CANCELLED"));

		if (!authorized) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You are not authorized to add medical history for this patient");
		}

		MedicalHistory history = new MedicalHistory();

		history.setConditionName(dto.getConditionName());
		history.setDescription(dto.getDescription());
		history.setTreatment(dto.getTreatment());
		history.setAllergies(dto.getAllergies());
		history.setDiagnosisDate(dto.getDiagnosisDate());
		history.setPatient(patient);

		return historyRepository.save(history);
	}

	@Override
	public List<MedicalHistory> getMedicalHistoryByPatientId(Long patientId, Long userId, String role) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));

		if ("PATIENT".equalsIgnoreCase(role)) {

			Patient loggedInPatient = patientRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

			if (!loggedInPatient.getPatientId().equals(patientId)) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN,
						"You cannot access another patient's medical history");
			}

		} else if ("DOCTOR".equalsIgnoreCase(role)) {

			Doctor doctor = doctorRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

			boolean authorized = appointmentRepository.findByDoctor_DoctorId(doctor.getDoctorId()).stream()
					.anyMatch(appointment -> appointment.getPatient().getPatientId().equals(patientId)
							&& appointment.getStatus() != null && !appointment.getStatus().name().equals("CANCELLED"));

			if (!authorized) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN,
						"You are not authorized to view this patient's medical history");
			}

		} else {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to access medical history");
		}

		return historyRepository.findByPatient_PatientId(patientId);
	}
}

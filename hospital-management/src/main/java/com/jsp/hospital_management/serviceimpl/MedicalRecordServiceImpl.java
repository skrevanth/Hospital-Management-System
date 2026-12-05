
package com.jsp.hospital_management.serviceimpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.MedicalRecordRequestDto;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.MedicalRecord;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.MedicalRecordRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.service.MedicalRecordService;

@Service
public class MedicalRecordServiceImpl implements MedicalRecordService {

	@Autowired
	private MedicalRecordRepository recordRepository;

	@Autowired
	private PatientRepository patientRepository;

	@Autowired
	private DoctorRepository doctorRepository;

	@Autowired
	private AppointmentRepository appointmentRepository;

	@Override
	public MedicalRecord addMedicalRecord(MedicalRecordRequestDto dto, Long doctorUserId) {

		Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

		Patient patient = patientRepository.findById(dto.getPatientId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));

		verifyDoctorPatientAccess(doctor, patient.getPatientId());

		MedicalRecord record = new MedicalRecord();

		record.setRecordName(dto.getRecordName());
		record.setRecordType(dto.getRecordType());
		record.setDescription(dto.getDescription());
		record.setFileUrl(dto.getFileUrl());
		record.setRecordDate(dto.getRecordDate());
		record.setPatient(patient);

		return recordRepository.save(record);
	}

	@Override
	public List<MedicalRecord> getRecordsByPatientId(Long patientId, Long userId, String role) {

		Patient patient = patientRepository.findById(patientId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient not found"));

		verifyPatientAccess(patientId, userId, role);

		return recordRepository.findByPatient_PatientId(patient.getPatientId());
	}

	@Override
	public MedicalRecord getRecordById(Long recordId, Long userId, String role) {

		MedicalRecord record = recordRepository.findById(recordId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Medical record not found"));

		verifyPatientAccess(record.getPatient().getPatientId(), userId, role);

		return record;
	}

	private void verifyPatientAccess(Long patientId, Long userId, String role) {

		if ("PATIENT".equalsIgnoreCase(role)) {

			Patient loggedInPatient = patientRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

			if (!loggedInPatient.getPatientId().equals(patientId)) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN,
						"You cannot access another patient's medical records");
			}

		} else if ("DOCTOR".equalsIgnoreCase(role)) {

			Doctor doctor = doctorRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

			verifyDoctorPatientAccess(doctor, patientId);

		} else {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to access medical records");
		}
	}

	private void verifyDoctorPatientAccess(Doctor doctor, Long patientId) {

		boolean authorized = appointmentRepository.findByDoctor_DoctorId(doctor.getDoctorId()).stream()
				.anyMatch(appointment -> appointment.getPatient().getPatientId().equals(patientId)
						&& appointment.getStatus() != null && !appointment.getStatus().name().equals("CANCELLED"));

		if (!authorized) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You are not authorized to access this patient's medical records");
		}
	}
}

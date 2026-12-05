
package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.PatientRequestDto;
import com.jsp.hospital_management.Dto.PatientProfileResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileUpdateDto;
import com.jsp.hospital_management.entity.Patient;

public interface PatientService {

	Patient savePatient(PatientRequestDto patientRequestDto, Long userId);

	PatientProfileResponseDto getPatientProfile(Long userId);

	PatientProfileResponseDto updatePatientProfile(Long userId, PatientProfileUpdateDto dto);

	// Admin: Get all registered patient profiles
	List<PatientProfileResponseDto> getAllPatientsForAdmin();
}

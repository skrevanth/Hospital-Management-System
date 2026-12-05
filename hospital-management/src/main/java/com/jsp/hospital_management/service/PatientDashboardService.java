
package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.PatientAppointmentResponseDto;
import com.jsp.hospital_management.Dto.PatientDashboardResponseDto;
import com.jsp.hospital_management.Dto.PatientMedicalHistoryResponseDto;
import com.jsp.hospital_management.Dto.PatientMedicalRecordResponseDto;
import com.jsp.hospital_management.Dto.PatientPrescriptionResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileUpdateDto;

public interface PatientDashboardService {

	PatientDashboardResponseDto getPatientDashboard(Long patientId);

	List<PatientAppointmentResponseDto> getPatientAppointments(Long patientId);

	PatientProfileResponseDto getPatientProfile(Long patientId);

	PatientProfileResponseDto updatePatientProfile(Long patientId, PatientProfileUpdateDto dto);

	PatientAppointmentResponseDto cancelPatientAppointment(Long patientId, Long appointmentId);
	
	List<PatientMedicalHistoryResponseDto> getPatientMedicalHistory(Long patientId);
	
	List<PatientMedicalRecordResponseDto> getPatientMedicalRecords(Long patientId);
	
	List<PatientPrescriptionResponseDto> getPatientPrescriptions(Long patientId);

}

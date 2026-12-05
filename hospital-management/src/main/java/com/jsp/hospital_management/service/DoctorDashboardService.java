package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.DoctorAppointmentResponseDto;
import com.jsp.hospital_management.Dto.DoctorAppointmentStatusUpdateDto;
import com.jsp.hospital_management.Dto.DoctorDashboardResponseDto;
import com.jsp.hospital_management.Dto.DoctorPatientResponseDto;
import com.jsp.hospital_management.Dto.DoctorProfileResponseDto;
import com.jsp.hospital_management.Dto.DoctorProfileUpdateDto;
import com.jsp.hospital_management.Dto.PrescriptionRequestDto;
import com.jsp.hospital_management.entity.MedicalHistory;
import com.jsp.hospital_management.entity.MedicalRecord;
import com.jsp.hospital_management.entity.Prescription;

public interface DoctorDashboardService {

	DoctorDashboardResponseDto getDoctorDashboard(Long doctorId);

	List<DoctorAppointmentResponseDto> getDoctorAppointments(Long doctorId);

	DoctorAppointmentResponseDto updateAppointmentStatus(Long doctorId, Long appointmentId,
			DoctorAppointmentStatusUpdateDto dto);

	List<DoctorPatientResponseDto> getDoctorPatients(Long doctorId);

	List<MedicalHistory> getPatientMedicalHistory(Long doctorId, Long patientId);

	List<MedicalRecord> getPatientMedicalRecords(Long doctorId, Long patientId);

	Prescription createDoctorPrescription(Long doctorId, PrescriptionRequestDto dto);

	Prescription getDoctorPrescription(Long doctorId, Long appointmentId);

	DoctorProfileResponseDto getDoctorProfile(Long doctorId);

	DoctorProfileResponseDto updateDoctorProfile(Long doctorId, DoctorProfileUpdateDto dto);
	
	Long getDoctorIdByUserId(Long userId);
}
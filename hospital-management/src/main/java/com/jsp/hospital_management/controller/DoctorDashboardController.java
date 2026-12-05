
package com.jsp.hospital_management.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.DoctorAppointmentResponseDto;
import com.jsp.hospital_management.Dto.DoctorAppointmentStatusUpdateDto;
import com.jsp.hospital_management.Dto.DoctorDashboardResponseDto;
import com.jsp.hospital_management.Dto.DoctorPatientResponseDto;
import com.jsp.hospital_management.Dto.DoctorProfileResponseDto;
import com.jsp.hospital_management.Dto.DoctorProfileUpdateDto;
import com.jsp.hospital_management.Dto.MedicalHistoryResponseDto;
import com.jsp.hospital_management.Dto.MedicalRecordResponseDto;
import com.jsp.hospital_management.Dto.PrescriptionRequestDto;
import com.jsp.hospital_management.Dto.PrescriptionResponseDto;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.MedicalHistoryMapper;
import com.jsp.hospital_management.mapper.MedicalRecordMapper;
import com.jsp.hospital_management.mapper.PrescriptionMapper;
import com.jsp.hospital_management.security.ResourceOwnershipService;
import com.jsp.hospital_management.service.DoctorDashboardService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/doctor/dashboard")
public class DoctorDashboardController {

	private final DoctorDashboardService doctorDashboardService;
	private final ResourceOwnershipService ownershipService;

	public DoctorDashboardController(DoctorDashboardService doctorDashboardService,
			ResourceOwnershipService ownershipService) {

		this.doctorDashboardService = doctorDashboardService;
		this.ownershipService = ownershipService;
	}

	@GetMapping("/{doctorId}")
	public DoctorDashboardResponseDto getDoctorDashboard(@PathVariable Long doctorId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.getDoctorDashboard(doctorId);
	}

	@GetMapping("/{doctorId}/appointments")
	public List<DoctorAppointmentResponseDto> getDoctorAppointments(@PathVariable Long doctorId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.getDoctorAppointments(doctorId);
	}

	@PutMapping("/{doctorId}/appointments/{appointmentId}/status")
	public DoctorAppointmentResponseDto updateAppointmentStatus(@PathVariable Long doctorId,
			@PathVariable Long appointmentId, @Valid @RequestBody DoctorAppointmentStatusUpdateDto dto,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.updateAppointmentStatus(doctorId, appointmentId, dto);
	}

	@GetMapping("/{doctorId}/patients")
	public List<DoctorPatientResponseDto> getDoctorPatients(@PathVariable Long doctorId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.getDoctorPatients(doctorId);
	}

	@GetMapping("/{doctorId}/patients/{patientId}/medical-history")
	public List<MedicalHistoryResponseDto> getPatientMedicalHistory(@PathVariable Long doctorId,
			@PathVariable Long patientId, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.getPatientMedicalHistory(doctorId, patientId).stream()
				.map(MedicalHistoryMapper::toDto).toList();
	}

	@GetMapping("/{doctorId}/patients/{patientId}/medical-records")
	public List<MedicalRecordResponseDto> getPatientMedicalRecords(@PathVariable Long doctorId,
			@PathVariable Long patientId, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.getPatientMedicalRecords(doctorId, patientId).stream()
				.map(MedicalRecordMapper::toDto).toList();
	}

	@PostMapping("/{doctorId}/appointments/prescription")
	public PrescriptionResponseDto createDoctorPrescription(@PathVariable Long doctorId,
			@Valid @RequestBody PrescriptionRequestDto dto, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return PrescriptionMapper.toDto(doctorDashboardService.createDoctorPrescription(doctorId, dto));
	}

	@GetMapping("/{doctorId}/appointments/{appointmentId}/prescription")
	public PrescriptionResponseDto getDoctorPrescription(@PathVariable Long doctorId, @PathVariable Long appointmentId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return PrescriptionMapper.toDto(doctorDashboardService.getDoctorPrescription(doctorId, appointmentId));
	}

	@GetMapping("/{doctorId}/profile")
	public DoctorProfileResponseDto getDoctorProfile(@PathVariable Long doctorId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.getDoctorProfile(doctorId);
	}

	@PutMapping("/{doctorId}/profile")
	public DoctorProfileResponseDto updateDoctorProfile(@PathVariable Long doctorId,
			@Valid @RequestBody DoctorProfileUpdateDto dto, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		return doctorDashboardService.updateDoctorProfile(doctorId, dto);
	}

	@GetMapping("/me/doctor-id")
	public Long getLoggedInDoctorId(@AuthenticationPrincipal User loggedInUser) {

		return doctorDashboardService.getDoctorIdByUserId(loggedInUser.getId());
	}
}

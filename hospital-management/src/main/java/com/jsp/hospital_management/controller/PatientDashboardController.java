
package com.jsp.hospital_management.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.hospital_management.Dto.PatientAppointmentResponseDto;
import com.jsp.hospital_management.Dto.PatientDashboardResponseDto;
import com.jsp.hospital_management.Dto.PatientMedicalHistoryResponseDto;
import com.jsp.hospital_management.Dto.PatientMedicalRecordResponseDto;
import com.jsp.hospital_management.Dto.PatientPrescriptionResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileUpdateDto;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.security.ResourceOwnershipService;
import com.jsp.hospital_management.service.PatientDashboardService;

@RestController
@RequestMapping("/patient/dashboard")
public class PatientDashboardController {

	private final PatientDashboardService patientDashboardService;
	private final ResourceOwnershipService ownershipService;

	public PatientDashboardController(PatientDashboardService patientDashboardService,
			ResourceOwnershipService ownershipService) {

		this.patientDashboardService = patientDashboardService;
		this.ownershipService = ownershipService;
	}

	@GetMapping("/{patientId}")
	public ResponseEntity<PatientDashboardResponseDto> getPatientDashboard(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);

		PatientDashboardResponseDto response = patientDashboardService.getPatientDashboard(patientId);

		return ResponseEntity.ok(response);
	}

	@GetMapping("/{patientId}/appointments")
	public ResponseEntity<List<PatientAppointmentResponseDto>> getPatientAppointments(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);
		List<PatientAppointmentResponseDto> appointments = patientDashboardService.getPatientAppointments(patientId);

		return ResponseEntity.ok(appointments);
	}

	@GetMapping("/{patientId}/profile")
	public PatientProfileResponseDto getPatientProfile(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);
		return patientDashboardService.getPatientProfile(patientId);
	}

	@PutMapping("/{patientId}/profile")
	public PatientProfileResponseDto updatePatientProfile(@PathVariable Long patientId,
			@RequestBody PatientProfileUpdateDto dto, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);
		return patientDashboardService.updatePatientProfile(patientId, dto);
	}

	@PutMapping("/{patientId}/appointments/{appointmentId}/cancel")
	public PatientAppointmentResponseDto cancelPatientAppointment(@PathVariable Long patientId,
			@PathVariable Long appointmentId, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);
		return patientDashboardService.cancelPatientAppointment(patientId, appointmentId);
	}

	@GetMapping("/{patientId}/medical-history")
	public ResponseEntity<List<PatientMedicalHistoryResponseDto>> getPatientMedicalHistory(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);

		List<PatientMedicalHistoryResponseDto> history = patientDashboardService.getPatientMedicalHistory(patientId);

		return ResponseEntity.ok(history);
	}

	@GetMapping("/{patientId}/medical-records")
	public ResponseEntity<List<PatientMedicalRecordResponseDto>> getPatientMedicalRecords(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);

		List<PatientMedicalRecordResponseDto> records = patientDashboardService.getPatientMedicalRecords(patientId);

		return ResponseEntity.ok(records);
	}

	@GetMapping("/{patientId}/prescriptions")
	public ResponseEntity<List<PatientPrescriptionResponseDto>> getPatientPrescriptions(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);

		List<PatientPrescriptionResponseDto> prescriptions = patientDashboardService.getPatientPrescriptions(patientId);

		return ResponseEntity.ok(prescriptions);
	}

	@GetMapping("/me/patient-id")
	public ResponseEntity<Long> getLoggedInPatientId(@AuthenticationPrincipal User loggedInUser) {

		Long patientId = ownershipService.getLoggedInPatientId(loggedInUser);

		return ResponseEntity.ok(patientId);
	}

}

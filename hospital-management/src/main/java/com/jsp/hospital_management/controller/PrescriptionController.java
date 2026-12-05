
package com.jsp.hospital_management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.PrescriptionRequestDto;
import com.jsp.hospital_management.Dto.PrescriptionResponseDto;
import com.jsp.hospital_management.entity.Prescription;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.PrescriptionMapper;
import com.jsp.hospital_management.service.PrescriptionService;

@RestController
@RequestMapping("/prescriptions")
public class PrescriptionController {

	@Autowired
	private PrescriptionService prescriptionService;

	@PostMapping
	public ResponseEntity<PrescriptionResponseDto> savePrescription(@RequestBody PrescriptionRequestDto dto,
			@AuthenticationPrincipal User loggedInUser) {

		Prescription prescription = prescriptionService.savePrescription(dto, loggedInUser.getId());

		return new ResponseEntity<>(PrescriptionMapper.toDto(prescription), HttpStatus.CREATED);
	}

	@GetMapping("/appointment/{appointmentId}")
	public ResponseEntity<PrescriptionResponseDto> getPrescription(@PathVariable Long appointmentId,
			@AuthenticationPrincipal User loggedInUser) {

		Prescription prescription = prescriptionService.getPrescriptionByAppointmentId(appointmentId,
				loggedInUser.getId(), loggedInUser.getRole().name());

		return ResponseEntity.ok(PrescriptionMapper.toDto(prescription));
	}
}

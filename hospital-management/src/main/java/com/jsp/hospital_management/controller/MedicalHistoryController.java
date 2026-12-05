
package com.jsp.hospital_management.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.MedicalHistoryRequestDto;
import com.jsp.hospital_management.Dto.MedicalHistoryResponseDto;
import com.jsp.hospital_management.entity.MedicalHistory;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.MedicalHistoryMapper;
import com.jsp.hospital_management.service.MedicalHistoryService;

@RestController
@RequestMapping("/medical-history")
public class MedicalHistoryController {

	@Autowired
	private MedicalHistoryService historyService;

	@PostMapping
	public ResponseEntity<MedicalHistoryResponseDto> addHistory(@RequestBody MedicalHistoryRequestDto dto,
			@AuthenticationPrincipal User loggedInUser) {

		MedicalHistory history = historyService.addMedicalHistory(dto, loggedInUser.getId());

		return new ResponseEntity<>(MedicalHistoryMapper.toDto(history), HttpStatus.CREATED);
	}

	@GetMapping("/patient/{patientId}")
	public ResponseEntity<List<MedicalHistoryResponseDto>> getHistory(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		List<MedicalHistoryResponseDto> histories = historyService
				.getMedicalHistoryByPatientId(patientId, loggedInUser.getId(), loggedInUser.getRole().name()).stream()
				.map(MedicalHistoryMapper::toDto).collect(Collectors.toList());

		return ResponseEntity.ok(histories);
	}
}

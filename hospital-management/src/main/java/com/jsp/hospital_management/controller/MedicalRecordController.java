
package com.jsp.hospital_management.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.MedicalRecordRequestDto;
import com.jsp.hospital_management.Dto.MedicalRecordResponseDto;
import com.jsp.hospital_management.entity.MedicalRecord;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.MedicalRecordMapper;
import com.jsp.hospital_management.service.MedicalRecordService;

@RestController
@RequestMapping("/medical-records")
public class MedicalRecordController {

	@Autowired
	private MedicalRecordService recordService;

	@PostMapping
	public ResponseEntity<MedicalRecordResponseDto> addRecord(@RequestBody MedicalRecordRequestDto dto,
			@AuthenticationPrincipal User loggedInUser) {

		MedicalRecord record = recordService.addMedicalRecord(dto, loggedInUser.getId());

		return new ResponseEntity<>(MedicalRecordMapper.toDto(record), HttpStatus.CREATED);
	}

	@GetMapping("/patient/{patientId}")
	public ResponseEntity<List<MedicalRecordResponseDto>> getRecords(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		List<MedicalRecordResponseDto> records = recordService
				.getRecordsByPatientId(patientId, loggedInUser.getId(), loggedInUser.getRole().name()).stream()
				.map(MedicalRecordMapper::toDto).collect(Collectors.toList());

		return ResponseEntity.ok(records);
	}

	@GetMapping("/{recordId}")
	public ResponseEntity<MedicalRecordResponseDto> getRecordById(@PathVariable Long recordId,
			@AuthenticationPrincipal User loggedInUser) {

		MedicalRecord record = recordService.getRecordById(recordId, loggedInUser.getId(),
				loggedInUser.getRole().name());

		return ResponseEntity.ok(MedicalRecordMapper.toDto(record));
	}
}

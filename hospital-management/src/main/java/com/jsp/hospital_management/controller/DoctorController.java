
package com.jsp.hospital_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.jsp.hospital_management.Dto.DoctorRequestDto;
import com.jsp.hospital_management.Dto.DoctorResponseDto;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.mapper.DoctorMapper;
import com.jsp.hospital_management.service.DoctorService;

@RestController
@RequestMapping("/doctors")
public class DoctorController {

	private final DoctorService doctorService;

	public DoctorController(DoctorService doctorService) {
		this.doctorService = doctorService;
	}

	// ADMIN: Create doctor
	@PostMapping
	public ResponseEntity<DoctorResponseDto> saveDoctor(@Valid @RequestBody DoctorRequestDto doctorRequestDto) {

		Doctor doctor = doctorService.saveDoctor(doctorRequestDto);

		return new ResponseEntity<>(DoctorMapper.toDto(doctor), HttpStatus.CREATED);
	}

	// Authenticated users: Get all doctors
	@GetMapping
	public ResponseEntity<List<DoctorResponseDto>> getAllDoctors() {

		List<DoctorResponseDto> doctors = doctorService.getAllDoctors().stream().map(DoctorMapper::toDto).toList();

		return ResponseEntity.ok(doctors);
	}

	// Authenticated users: Search doctors by name
	@GetMapping("/search")
	public ResponseEntity<List<DoctorResponseDto>> searchDoctorsByName(@RequestParam String name) {

		List<DoctorResponseDto> doctors = doctorService.searchDoctorsByName(name).stream().map(DoctorMapper::toDto)
				.toList();

		return ResponseEntity.ok(doctors);
	}

	// Authenticated users: Filter by specialization
	@GetMapping("/specialization")
	public ResponseEntity<List<DoctorResponseDto>> filterDoctorsBySpecialization(@RequestParam String specialization) {

		List<DoctorResponseDto> doctors = doctorService.filterDoctorsBySpecialization(specialization).stream()
				.map(DoctorMapper::toDto).toList();

		return ResponseEntity.ok(doctors);
	}

	// Authenticated users: Get doctor by ID
	@GetMapping("/{doctorId}")
	public ResponseEntity<DoctorResponseDto> getDoctorById(@PathVariable Long doctorId) {

		Doctor doctor = doctorService.getDoctorById(doctorId);

		return ResponseEntity.ok(DoctorMapper.toDto(doctor));
	}
}

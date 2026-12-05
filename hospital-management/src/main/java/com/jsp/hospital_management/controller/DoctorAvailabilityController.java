
package com.jsp.hospital_management.controller;

import java.time.DayOfWeek;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.DoctorAvailabilityRequestDto;
import com.jsp.hospital_management.Dto.DoctorAvailabilityResponseDto;
import com.jsp.hospital_management.entity.DoctorAvailability;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.DoctorAvailabilityMapper;
import com.jsp.hospital_management.service.DoctorAvailabilityService;

@RestController
@RequestMapping("/doctor-availability")
public class DoctorAvailabilityController {

	@Autowired
	private DoctorAvailabilityService availabilityService;

	// Add doctor availability
	@PostMapping
	public ResponseEntity<DoctorAvailabilityResponseDto> addAvailability(@RequestBody DoctorAvailabilityRequestDto dto,
			@AuthenticationPrincipal User loggedInUser) {

		DoctorAvailability availability = availabilityService.addAvailability(dto, loggedInUser.getId());

		return new ResponseEntity<>(DoctorAvailabilityMapper.toDto(availability), HttpStatus.CREATED);
	}

	// Get all availability for a doctor
	@GetMapping("/doctor/{doctorId}")
	public ResponseEntity<List<DoctorAvailabilityResponseDto>> getAvailability(@PathVariable Long doctorId) {

		List<DoctorAvailabilityResponseDto> availabilityList = availabilityService.getDoctorAvailability(doctorId)
				.stream().map(DoctorAvailabilityMapper::toDto).collect(Collectors.toList());

		return ResponseEntity.ok(availabilityList);
	}

	// Get availability for a particular day
	@GetMapping("/doctor/{doctorId}/day/{dayOfWeek}")
	public ResponseEntity<DoctorAvailabilityResponseDto> getAvailabilityByDay(@PathVariable Long doctorId,
			@PathVariable DayOfWeek dayOfWeek) {

		DoctorAvailability availability = availabilityService.getAvailabilityByDay(doctorId, dayOfWeek);

		return ResponseEntity.ok(DoctorAvailabilityMapper.toDto(availability));
	}

	// Update doctor availability
	@PutMapping("/{availabilityId}")
	public ResponseEntity<DoctorAvailabilityResponseDto> updateAvailability(@PathVariable Long availabilityId,
			@RequestBody DoctorAvailabilityRequestDto dto, @AuthenticationPrincipal User loggedInUser) {

		DoctorAvailability availability = availabilityService.updateAvailability(availabilityId, dto,
				loggedInUser.getId());

		return ResponseEntity.ok(DoctorAvailabilityMapper.toDto(availability));
	}
}

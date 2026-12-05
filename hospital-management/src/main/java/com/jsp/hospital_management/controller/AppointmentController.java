
package com.jsp.hospital_management.controller;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.hospital_management.Dto.AppointmentRequestDto;
import com.jsp.hospital_management.Dto.AppointmentResponseDto;
import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.enums.AppointamentStatus;
import com.jsp.hospital_management.mapper.AppointmentMapper;
import com.jsp.hospital_management.security.ResourceOwnershipService;
import com.jsp.hospital_management.service.AppointmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

	private final AppointmentService appointmentService;
	private final ResourceOwnershipService ownershipService;

	public AppointmentController(AppointmentService appointmentService, ResourceOwnershipService ownershipService) {

		this.appointmentService = appointmentService;
		this.ownershipService = ownershipService;
	}

	// GET ALL APPOINTMENTS - ADMIN
	@GetMapping("/admin")
	public ResponseEntity<List<AppointmentResponseDto>> getAllAppointmentsForAdmin() {

		List<AppointmentResponseDto> appointments = appointmentService.getAllAppointments().stream()
				.map(AppointmentMapper::toDto).toList();

		return new ResponseEntity<>(appointments, HttpStatus.OK);
	}

	// BOOK APPOINTMENT - PATIENT
	@PostMapping
	public ResponseEntity<AppointmentResponseDto> bookAppointment(
			@Valid @RequestBody AppointmentRequestDto appointmentRequestDto,
			@AuthenticationPrincipal User loggedInUser) {

		Appointment appointment = appointmentService.bookAppointment(appointmentRequestDto, loggedInUser.getId());

		return new ResponseEntity<>(AppointmentMapper.toDto(appointment), HttpStatus.CREATED);
	}

	// GET DOCTOR APPOINTMENTS
	@GetMapping("/doctors/{doctorId}")
	public ResponseEntity<List<AppointmentResponseDto>> getDoctorAppointments(@PathVariable Long doctorId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyDoctorOwnership(doctorId, loggedInUser);

		List<AppointmentResponseDto> appointments = appointmentService.getAppointmentsByDoctorId(doctorId).stream()
				.map(AppointmentMapper::toDto).toList();

		return new ResponseEntity<>(appointments, HttpStatus.OK);
	}

	// GET BOOKED SLOTS BY DOCTOR AND DATE - PATIENT
	@GetMapping("/doctors/{doctorId}/booked-slots")
	public ResponseEntity<List<LocalTime>> getBookedSlots(@PathVariable Long doctorId, @RequestParam LocalDate date) {

		List<LocalTime> bookedSlots = appointmentService.getBookedSlotsByDoctorAndDate(doctorId, date);

		return new ResponseEntity<>(bookedSlots, HttpStatus.OK);
	}

	// GET PATIENT APPOINTMENTS
	@GetMapping("/patients/{patientId}")
	public ResponseEntity<List<AppointmentResponseDto>> getPatientAppointments(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyPatientOwnership(patientId, loggedInUser);

		List<AppointmentResponseDto> appointments = appointmentService.getAppointmentsByPatientId(patientId).stream()
				.map(AppointmentMapper::toDto).toList();

		return new ResponseEntity<>(appointments, HttpStatus.OK);
	}

	// UPDATE APPOINTMENT STATUS - DOCTOR
	@PutMapping("/{appointmentId}/status")
	public ResponseEntity<AppointmentResponseDto> updateStatus(@PathVariable Long appointmentId,
			@RequestParam AppointamentStatus status, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyAppointmentDoctorOwnership(appointmentId, loggedInUser);

		Appointment appointment = appointmentService.updateStatus(appointmentId, status);

		return new ResponseEntity<>(AppointmentMapper.toDto(appointment), HttpStatus.OK);
	}

	// RESCHEDULE APPOINTMENT - PATIENT
	@PutMapping("/{appointmentId}/reschedule")
	public ResponseEntity<AppointmentResponseDto> rescheduleAppointment(@PathVariable Long appointmentId,
			@Valid @RequestBody AppointmentRequestDto dto, @AuthenticationPrincipal User loggedInUser) {

		ownershipService.verifyAppointmentPatientOwnership(appointmentId, loggedInUser);

		Appointment appointment = appointmentService.rescheduleAppointment(appointmentId, dto);

		return new ResponseEntity<>(AppointmentMapper.toDto(appointment), HttpStatus.OK);
	}
	

    // UPDATE APPOINTMENT STATUS - ADMIN
    @PutMapping("/admin/{appointmentId}/status")
    public ResponseEntity<AppointmentResponseDto> updateStatusByAdmin(
            @PathVariable Long appointmentId,
            @RequestParam AppointamentStatus status) {

        Appointment appointment =
                appointmentService.updateStatus(appointmentId, status);

        return new ResponseEntity<>(
                AppointmentMapper.toDto(appointment),
                HttpStatus.OK
        );
    }


}

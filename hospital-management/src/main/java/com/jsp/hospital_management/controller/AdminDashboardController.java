
package com.jsp.hospital_management.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.AdminDashboardResponseDto;
import com.jsp.hospital_management.Dto.DoctorAppointmentStatsDto;
import com.jsp.hospital_management.service.AdminDashboardService;

@RestController
@RequestMapping("/admin/dashboard")
public class AdminDashboardController {

	private final AdminDashboardService adminDashboardService;

	public AdminDashboardController(AdminDashboardService adminDashboardService) {
		this.adminDashboardService = adminDashboardService;
	}

	@GetMapping("/overview")
	public ResponseEntity<AdminDashboardResponseDto> getOverview() {

		AdminDashboardResponseDto response = adminDashboardService.getDashboardStatistics();

		return ResponseEntity.ok(response);
	}

	@GetMapping("/doctors/appointments")
	public ResponseEntity<List<DoctorAppointmentStatsDto>> getDoctorAppointmentStatistics() {

		return ResponseEntity.ok(adminDashboardService.getDoctorAppointmentStatistics());
	}
}

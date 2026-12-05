
package com.jsp.hospital_management.Dto;

import java.time.LocalDate;
import java.time.LocalTime;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class AppointmentRequestDto {

	@NotNull(message = "Doctor ID is required")
	@Positive(message = "Doctor ID must be greater than zero")
	private Long doctorId;

	@NotNull(message = "Appointment date is required")
	@FutureOrPresent(message = "Appointment date cannot be in the past")
	private LocalDate appointmentDate;

	@NotNull(message = "Appointment time is required")
	private LocalTime appointmentTime;

	public Long getDoctorId() {
		return doctorId;
	}

	public void setDoctorId(Long doctorId) {
		this.doctorId = doctorId;
	}

	public LocalDate getAppointmentDate() {
		return appointmentDate;
	}

	public void setAppointmentDate(LocalDate appointmentDate) {
		this.appointmentDate = appointmentDate;
	}

	public LocalTime getAppointmentTime() {
		return appointmentTime;
	}

	public void setAppointmentTime(LocalTime appointmentTime) {
		this.appointmentTime = appointmentTime;
	}
}

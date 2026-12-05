
package com.jsp.hospital_management.Dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.jsp.hospital_management.enums.AppointamentStatus;

public class DoctorAppointmentResponseDto {

	private Long appointmentId;
	private Long patientId;
	private String patientName;
	private String patientEmail;
	private String patientPhone;
	private LocalDate appointmentDate;
	private LocalTime appointmentTime;
	private AppointamentStatus status;

	public DoctorAppointmentResponseDto(Long appointmentId, Long patientId, String patientName, String patientEmail,
			String patientPhone, LocalDate appointmentDate, LocalTime appointmentTime, AppointamentStatus status) {

		this.appointmentId = appointmentId;
		this.patientId = patientId;
		this.patientName = patientName;
		this.patientEmail = patientEmail;
		this.patientPhone = patientPhone;
		this.appointmentDate = appointmentDate;
		this.appointmentTime = appointmentTime;
		this.status = status;
	}

	public Long getAppointmentId() {
		return appointmentId;
	}

	public void setAppointmentId(Long appointmentId) {
		this.appointmentId = appointmentId;
	}

	public Long getPatientId() {
		return patientId;
	}

	public void setPatientId(Long patientId) {
		this.patientId = patientId;
	}

	public String getPatientName() {
		return patientName;
	}

	public void setPatientName(String patientName) {
		this.patientName = patientName;
	}

	public String getPatientEmail() {
		return patientEmail;
	}

	public void setPatientEmail(String patientEmail) {
		this.patientEmail = patientEmail;
	}

	public String getPatientPhone() {
		return patientPhone;
	}

	public void setPatientPhone(String patientPhone) {
		this.patientPhone = patientPhone;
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

	public AppointamentStatus getStatus() {
		return status;
	}

	public void setStatus(AppointamentStatus status) {
		this.status = status;
	}
}

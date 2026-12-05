
package com.jsp.hospital_management.Dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.jsp.hospital_management.enums.AppointamentStatus;

public class PatientAppointmentResponseDto {

	private Long appointmentId;
	private Long doctorId;
	private String doctorName;
	private String specialization;
	private LocalDate appointmentDate;
	private LocalTime appointmentTime;
	private AppointamentStatus status;

	public PatientAppointmentResponseDto(Long appointmentId, Long doctorId, String doctorName, String specialization,
			LocalDate appointmentDate, LocalTime appointmentTime, AppointamentStatus status) {

		this.appointmentId = appointmentId;
		this.doctorId = doctorId;
		this.doctorName = doctorName;
		this.specialization = specialization;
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

	public Long getDoctorId() {
		return doctorId;
	}

	public void setDoctorId(Long doctorId) {
		this.doctorId = doctorId;
	}

	public String getDoctorName() {
		return doctorName;
	}

	public void setDoctorName(String doctorName) {
		this.doctorName = doctorName;
	}

	public String getSpecialization() {
		return specialization;
	}

	public void setSpecialization(String specialization) {
		this.specialization = specialization;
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

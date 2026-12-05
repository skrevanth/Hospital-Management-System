
package com.jsp.hospital_management.Dto;

import java.time.LocalDate;
import java.time.LocalTime;

import com.jsp.hospital_management.enums.AppointamentStatus;

public class AppointmentResponseDto {

    private Long appointmentId;
    private LocalDate appointmentDate;
    private LocalTime appointmentTime;
    private AppointamentStatus status;

    private Long doctorId;
    private String doctorName;

    private Long patientId;
    private String patientName;

    public AppointmentResponseDto() {
    }

    public AppointmentResponseDto(
            Long appointmentId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            AppointamentStatus status,
            Long doctorId,
            String doctorName,
            Long patientId,
            String patientName) {

        this.appointmentId = appointmentId;
        this.appointmentDate = appointmentDate;
        this.appointmentTime = appointmentTime;
        this.status = status;
        this.doctorId = doctorId;
        this.doctorName = doctorName;
        this.patientId = patientId;
        this.patientName = patientName;
    }
    
    // Generate getters and setters.

	public Long getAppointmentId() {
		return appointmentId;
	}

	public void setAppointmentId(Long appointmentId) {
		this.appointmentId = appointmentId;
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

    // Generate getters and setters.
    
    
    
}

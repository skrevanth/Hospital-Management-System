
package com.jsp.hospital_management.Dto;

import com.jsp.hospital_management.enums.AppointamentStatus;
import jakarta.validation.constraints.NotNull;

public class DoctorAppointmentStatusUpdateDto {

	@NotNull(message = "Appointment status is required")
	private AppointamentStatus status;

	public AppointamentStatus getStatus() {
		return status;
	}

	public void setStatus(AppointamentStatus status) {
		this.status = status;
	}
}

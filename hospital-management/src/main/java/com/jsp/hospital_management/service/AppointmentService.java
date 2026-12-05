
package com.jsp.hospital_management.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import com.jsp.hospital_management.Dto.AppointmentRequestDto;
import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.enums.AppointamentStatus;

public interface AppointmentService {

	Appointment bookAppointment(AppointmentRequestDto dto, Long patientUserId);

	List<Appointment> getAppointmentsByDoctorId(Long doctorId);

	List<Appointment> getAppointmentsByPatientId(Long patientId);

	Appointment updateStatus(Long appointmentId, AppointamentStatus status);

	Appointment rescheduleAppointment(Long appointmentId, AppointmentRequestDto dto);

	List<LocalTime> getBookedSlotsByDoctorAndDate(Long doctorId, LocalDate date);
	
	// GET ALL APPOINTMENTS - ADMIN
	List<Appointment> getAllAppointments();
}

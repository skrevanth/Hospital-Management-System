
package com.jsp.hospital_management.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.enums.AppointamentStatus;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

	// GET APPOINTMENTS BY DOCTOR
	List<Appointment> findByDoctor_DoctorId(Long doctorId);

	// GET APPOINTMENTS BY PATIENT
	List<Appointment> findByPatient_PatientId(Long patientId);

	// COUNT APPOINTMENTS BY STATUS
	long countByStatus(AppointamentStatus status);

	// COUNT APPOINTMENTS BY DATE
	long countByAppointmentDate(LocalDate appointmentDate);

	// COUNT APPOINTMENTS BY DOCTOR
	long countByDoctor_DoctorId(Long doctorId);

	// COUNT DOCTOR APPOINTMENTS BY STATUS
	long countByDoctor_DoctorIdAndStatus(Long doctorId, AppointamentStatus status);

	// COUNT APPOINTMENTS BY PATIENT
	long countByPatient_PatientId(Long patientId);

	// COUNT PATIENT APPOINTMENTS BY STATUS
	long countByPatient_PatientIdAndStatus(Long patientId, AppointamentStatus status);

	// FIND DOCTOR APPOINTMENTS BY DATE AND TIME
	List<Appointment> findByDoctor_DoctorIdAndAppointmentDateAndAppointmentTime(Long doctorId,
			LocalDate appointmentDate, LocalTime appointmentTime);

	// FIND APPOINTMENTS BY DOCTOR AND DATE
	List<Appointment> findByDoctor_DoctorIdAndAppointmentDate(Long doctorId, LocalDate appointmentDate);
}

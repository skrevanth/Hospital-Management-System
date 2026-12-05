
package com.jsp.hospital_management.security;

import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.PatientRepository;

@Service
public class ResourceOwnershipService {

	private final DoctorRepository doctorRepository;
	private final PatientRepository patientRepository;
	private final AppointmentRepository appointmentRepository;

	public ResourceOwnershipService(DoctorRepository doctorRepository, PatientRepository patientRepository,
			AppointmentRepository appointmentRepository) {

		this.doctorRepository = doctorRepository;
		this.patientRepository = patientRepository;
		this.appointmentRepository = appointmentRepository;
	}

	// VERIFY DOCTOR OWNERSHIP
	public void verifyDoctorOwnership(Long doctorId, User loggedInUser) {

		Doctor doctor = doctorRepository.findByUser_Id(loggedInUser.getId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

		if (!Objects.equals(doctor.getDoctorId(), doctorId)) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You are not authorized to access this doctor's data");
		}
	}

	// VERIFY PATIENT OWNERSHIP
	public void verifyPatientOwnership(Long patientId, User loggedInUser) {

		Patient patient = patientRepository.findByUser_Id(loggedInUser.getId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

		if (!Objects.equals(patient.getPatientId(), patientId)) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You are not authorized to access this patient's data");
		}
	}

	// VERIFY APPOINTMENT PATIENT OWNERSHIP
	public void verifyAppointmentPatientOwnership(Long appointmentId, User loggedInUser) {

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if (!Objects.equals(appointment.getPatient().getUser().getId(), loggedInUser.getId())) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You are not authorized to access this appointment");
		}
	}

	// VERIFY APPOINTMENT DOCTOR OWNERSHIP
	public void verifyAppointmentDoctorOwnership(Long appointmentId, User loggedInUser) {

		Appointment appointment = appointmentRepository.findById(appointmentId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if (!Objects.equals(appointment.getDoctor().getUser().getId(), loggedInUser.getId())) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You are not authorized to access this appointment");
		}
	}

	public Long getLoggedInPatientId(User loggedInUser) {

		Patient patient = patientRepository.findByUser_Id(loggedInUser.getId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

		return patient.getPatientId();
	}

}

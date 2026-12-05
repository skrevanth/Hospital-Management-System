package com.jsp.hospital_management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.hospital_management.entity.Prescription;


public interface PrescriptionRepository extends JpaRepository<Prescription, Long>{

	Optional<Prescription> findByAppointment_AppointmentId(Long appointmentId);
}

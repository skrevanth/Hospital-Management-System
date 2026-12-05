package com.jsp.hospital_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.jsp.hospital_management.entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByDoctor_DoctorId(Long doctorId);

    List<Review> findByPatient_PatientId(Long patientId);

    boolean existsByAppointment_AppointmentId(Long appointmentId);
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.doctor.doctorId = :doctorId")
    Double findAverageRatingByDoctorId(@Param("doctorId") Long doctorId);
}
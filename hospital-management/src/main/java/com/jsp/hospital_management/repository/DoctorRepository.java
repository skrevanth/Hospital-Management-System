package com.jsp.hospital_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.hospital_management.entity.Doctor;

public interface DoctorRepository extends JpaRepository<Doctor, Long>{
	
	List<Doctor> findByUser_NameContainingIgnoreCase(String name);
	List<Doctor> findBySpecializationContainingIgnoreCase(String specialization);
	Optional<Doctor> findByUser_Id(Long userId);

}

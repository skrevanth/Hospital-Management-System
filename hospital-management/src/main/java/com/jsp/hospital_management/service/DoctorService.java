package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.DoctorRequestDto;
import com.jsp.hospital_management.entity.Doctor;

public interface DoctorService {
	
	Doctor saveDoctor(DoctorRequestDto doctorRequestDto);
	
	List<Doctor> getAllDoctors();
	
	List<Doctor> searchDoctorsByName(String name);
	
	List<Doctor> filterDoctorsBySpecialization(String specialization);
	
	Doctor getDoctorById(Long doctorId);
	
	

}

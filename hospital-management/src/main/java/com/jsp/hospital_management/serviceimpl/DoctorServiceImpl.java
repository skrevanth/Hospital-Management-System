
package com.jsp.hospital_management.serviceimpl;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.DoctorRequestDto;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.enums.Role;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.UserRepository;
import com.jsp.hospital_management.service.DoctorService;

@Service
public class DoctorServiceImpl implements DoctorService {

	private final DoctorRepository doctorRepository;
	private final UserRepository userRepository;

	public DoctorServiceImpl(DoctorRepository doctorRepository, UserRepository userRepository) {
		this.doctorRepository = doctorRepository;
		this.userRepository = userRepository;
	}

	@Override
	public Doctor saveDoctor(DoctorRequestDto doctorRequestDto) {

		User user = userRepository.findById(doctorRequestDto.getUserId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

		if (user.getRole() != Role.DOCTOR) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User is not a doctor");
		}

		// Prevent duplicate doctor profiles
		if (doctorRepository.findByUser_Id(user.getId()).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Doctor profile already exists for this user");
		}

		Doctor doctor = new Doctor();

		doctor.setSpecialization(doctorRequestDto.getSpecialization());

		doctor.setExperience(doctorRequestDto.getExperience());

		doctor.setConsultationFee(doctorRequestDto.getConsultationFee());

		doctor.setUser(user);

		return doctorRepository.save(doctor);
	}

	@Override
	public List<Doctor> getAllDoctors() {
		return doctorRepository.findAll();
	}

	@Override
	public List<Doctor> searchDoctorsByName(String name) {
		return doctorRepository.findByUser_NameContainingIgnoreCase(name);
	}

	@Override
	public List<Doctor> filterDoctorsBySpecialization(String specialization) {
		return doctorRepository.findBySpecializationContainingIgnoreCase(specialization);
	}

	@Override
	public Doctor getDoctorById(Long doctorId) {

		return doctorRepository.findById(doctorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));
	}
}

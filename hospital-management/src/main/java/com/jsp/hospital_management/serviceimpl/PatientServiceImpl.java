
package com.jsp.hospital_management.serviceimpl;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.PatientRequestDto;
import com.jsp.hospital_management.Dto.PatientProfileResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileUpdateDto;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.enums.Role;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.repository.UserRepository;
import com.jsp.hospital_management.service.PatientService;

@Service
@Transactional
public class PatientServiceImpl implements PatientService {

	private final PatientRepository patientRepository;
	private final UserRepository userRepository;

	public PatientServiceImpl(PatientRepository patientRepository, UserRepository userRepository) {

		this.patientRepository = patientRepository;
		this.userRepository = userRepository;
	}

	@Override
	public Patient savePatient(PatientRequestDto patientRequestDto, Long userId) {

		if (patientRequestDto == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Patient details are required");
		}

		User user = userRepository.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

		if (user.getRole() != Role.PATIENT) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only patients can create patient profiles");
		}

		if (patientRepository.findByUser_Id(userId).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Patient profile already exists");
		}

		Patient patient = new Patient();

		patient.setAge(patientRequestDto.getAge());
		patient.setGender(patientRequestDto.getGender());
		patient.setBloodGroup(patientRequestDto.getBloodGroup());
		patient.setAddress(patientRequestDto.getAddress());
		patient.setUser(user);

		return patientRepository.save(patient);
	}

	@Override
	@Transactional(readOnly = true)
	public PatientProfileResponseDto getPatientProfile(Long userId) {

		Patient patient = getPatientByUserId(userId);

		User user = patient.getUser();

		return new PatientProfileResponseDto(patient.getPatientId(), user.getName(), user.getEmail(), user.getPhone(),
				patient.getAge(), patient.getGender(), patient.getBloodGroup(), patient.getAddress());
	}

	@Override
	public PatientProfileResponseDto updatePatientProfile(Long userId, PatientProfileUpdateDto dto) {

		if (dto == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profile details are required");
		}

		Patient patient = getPatientByUserId(userId);

		patient.setAge(dto.getAge());
		patient.setGender(dto.getGender());
		patient.setBloodGroup(dto.getBloodGroup());
		patient.setAddress(dto.getAddress());

		Patient updatedPatient = patientRepository.save(patient);

		User user = updatedPatient.getUser();

		return new PatientProfileResponseDto(updatedPatient.getPatientId(), user.getName(), user.getEmail(),
				user.getPhone(), updatedPatient.getAge(), updatedPatient.getGender(), updatedPatient.getBloodGroup(),
				updatedPatient.getAddress());
	}

	private Patient getPatientByUserId(Long userId) {

		return patientRepository.findByUser_Id(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));
	}

	@Override
	@Transactional(readOnly = true)
	public List<PatientProfileResponseDto> getAllPatientsForAdmin() {

		return patientRepository.findAll().stream()
				.map(patient -> new PatientProfileResponseDto(patient.getPatientId(), patient.getUser().getName(),
						patient.getUser().getEmail(), patient.getUser().getPhone(), patient.getAge(),
						patient.getGender(), patient.getBloodGroup(), patient.getAddress()))
				.toList();
	}
}

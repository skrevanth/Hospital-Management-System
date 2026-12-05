
package com.jsp.hospital_management.serviceimpl;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.DoctorRegistrationRequestDto;
import com.jsp.hospital_management.Dto.LoginDto;
import com.jsp.hospital_management.Dto.LoginResponseDto;
import com.jsp.hospital_management.Dto.UserRequestDto;
import com.jsp.hospital_management.Dto.UserResponseDto;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.enums.Role;
import com.jsp.hospital_management.repository.UserRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.service.JwtService;
import com.jsp.hospital_management.service.UserService;

@Service
public class UserServiceImp implements UserService {

	private final UserRepository userRepository;
	private final PatientRepository patientRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;

	public UserServiceImp(UserRepository userRepository, PatientRepository patientRepository,
			PasswordEncoder passwordEncoder, JwtService jwtService) {

		this.userRepository = userRepository;
		this.patientRepository = patientRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
	}

	// Patient registration
	@Override
	@Transactional
	public UserResponseDto register(UserRequestDto dto) {

		if (dto == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Registration data is required");
		}

		if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
		}

		if (userRepository.findByPhone(dto.getPhone()).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number is already registered");
		}

		User user = new User();

		user.setName(dto.getName());
		user.setEmail(dto.getEmail());
		user.setPhone(dto.getPhone());
		user.setPassword(passwordEncoder.encode(dto.getPassword()));
		user.setRole(Role.PATIENT);

		User savedUser = userRepository.save(user);

		Patient patient = new Patient();
		patient.setAge(dto.getAge());
		patient.setGender(dto.getGender());
		patient.setBloodGroup(dto.getBloodGroup());
		patient.setAddress(dto.getAddress());
		patient.setUser(savedUser);

		patientRepository.save(patient);

		return new UserResponseDto(savedUser.getId(), savedUser.getName(), savedUser.getEmail(), savedUser.getPhone(),
				savedUser.getRole());
	}

	// Doctor account registration
	@Override
	@Transactional
	public UserResponseDto registerDoctor(DoctorRegistrationRequestDto dto) {

		if (dto == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Registration data is required");
		}

		if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
		}

		if (userRepository.findByPhone(dto.getPhone()).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number is already registered");
		}

		User doctorUser = new User();

		doctorUser.setName(dto.getName());
		doctorUser.setEmail(dto.getEmail());
		doctorUser.setPhone(dto.getPhone());

		doctorUser.setPassword(passwordEncoder.encode(dto.getPassword()));

		doctorUser.setRole(Role.DOCTOR);

		User savedUser = userRepository.save(doctorUser);

		return new UserResponseDto(savedUser.getId(), savedUser.getName(), savedUser.getEmail(), savedUser.getPhone(),
				savedUser.getRole());
	}

	// Login user
	@Override
	public LoginResponseDto login(LoginDto loginDto) {

		if (loginDto == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Login data is required");
		}

		User user = userRepository.findByEmailOrPhone(loginDto.getUsername(), loginDto.getUsername()).orElseThrow(
				() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password"));

		if (!passwordEncoder.matches(loginDto.getPassword(), user.getPassword())) {

			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password");
		}

		if (user.getRole() == null) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User role is not assigned");
		}

		String token = jwtService.generateToken(user.getId(), user.getRole().name());

		return new LoginResponseDto(token, user.getId(), user.getRole().name());
	}

	// Get all users
	@Override
	public List<User> getAllUsers() {
		return userRepository.findAll();
	}

	// Check whether email is registered
	@Override
	public boolean emailExists(String email) {

		if (email == null || email.trim().isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
		}

		return userRepository.findByEmail(email.trim()).isPresent();
	}

	// Reset password using registered email
	@Override
	@Transactional
	public void resetPassword(String email, String newPassword) {

		if (email == null || email.trim().isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
		}

		if (newPassword == null || newPassword.trim().isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password is required");
		}

		User user = userRepository.findByEmail(email.trim())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Email is not registered"));

		user.setPassword(passwordEncoder.encode(newPassword));

		userRepository.save(user);
	}
}

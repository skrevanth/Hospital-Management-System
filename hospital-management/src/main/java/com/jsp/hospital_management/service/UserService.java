
package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.DoctorRegistrationRequestDto;
import com.jsp.hospital_management.Dto.LoginDto;
import com.jsp.hospital_management.Dto.LoginResponseDto;
import com.jsp.hospital_management.Dto.UserRequestDto;
import com.jsp.hospital_management.Dto.UserResponseDto;
import com.jsp.hospital_management.entity.User;

public interface UserService {

	UserResponseDto register(UserRequestDto dto);

	UserResponseDto registerDoctor(DoctorRegistrationRequestDto dto);

	LoginResponseDto login(LoginDto dto);

	List<User> getAllUsers();

	boolean emailExists(String email);

	void resetPassword(String email, String newPassword);
}

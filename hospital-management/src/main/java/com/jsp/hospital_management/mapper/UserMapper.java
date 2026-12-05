
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.UserResponseDto;
import com.jsp.hospital_management.entity.User;

public class UserMapper {

	public static UserResponseDto toDto(User user) {

		if (user == null) {
			return null;
		}

		return new UserResponseDto(user.getId(), user.getName(), user.getEmail(), user.getPhone(), user.getRole());
	}
}

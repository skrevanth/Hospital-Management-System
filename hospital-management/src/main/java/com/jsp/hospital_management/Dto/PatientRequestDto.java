
package com.jsp.hospital_management.Dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class PatientRequestDto {

	@Min(value = 1, message = "Age must be at least 1")
	@Max(value = 120, message = "Age cannot exceed 120")
	private int age;

	@NotBlank(message = "Gender is required")
	private String gender;

	@NotBlank(message = "Blood group is required")
	private String bloodGroup;

	@NotBlank(message = "Address is required")
	private String address;

	public int getAge() {
		return age;
	}

	public void setAge(int age) {
		this.age = age;
	}

	public String getGender() {
		return gender;
	}

	public void setGender(String gender) {
		this.gender = gender;
	}

	public String getBloodGroup() {
		return bloodGroup;
	}

	public void setBloodGroup(String bloodGroup) {
		this.bloodGroup = bloodGroup;
	}

	public String getAddress() {
		return address;
	}

	public void setAddress(String address) {
		this.address = address;
	}
}

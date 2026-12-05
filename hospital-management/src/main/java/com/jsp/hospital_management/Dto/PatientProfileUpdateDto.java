package com.jsp.hospital_management.Dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class PatientProfileUpdateDto {

	@Min(value = 0, message = "Age cannot be negative")
	@Max(value = 150, message = "Age cannot exceed 150")
	private int age;

	@NotBlank(message = "Gender is required")
	@Size(max = 20)
	private String gender;

	@Size(max = 10)
	private String bloodGroup;

	@Size(max = 500)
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
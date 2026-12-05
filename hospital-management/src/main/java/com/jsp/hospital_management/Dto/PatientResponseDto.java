
package com.jsp.hospital_management.Dto;

public class PatientResponseDto {

    private Long patientId;
    private int age;
    private String gender;
    private String bloodGroup;
    private String address;
    private String name;
    private String email;

    public PatientResponseDto() {
    }

    public PatientResponseDto(
            Long patientId,
            int age,
            String gender,
            String bloodGroup,
            String address,
            String name,
            String email) {

        this.patientId = patientId;
        this.age = age;
        this.gender = gender;
        this.bloodGroup = bloodGroup;
        this.address = address;
        this.name = name;
        this.email = email;
    }

 // Generate getters and setters for all fields.
	public Long getPatientId() {
		return patientId;
	}

	public void setPatientId(Long patientId) {
		this.patientId = patientId;
	}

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

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

    
    
    
    
}

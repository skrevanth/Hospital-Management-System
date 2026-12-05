package com.jsp.hospital_management.Dto;

public class DoctorPatientResponseDto {

    private Long patientId;
    private String patientName;
    private String email;
    private String phone;
    private int age;
    private String gender;
    private String bloodGroup;

    public DoctorPatientResponseDto(
            Long patientId,
            String patientName,
            String email,
            String phone,
            int age,
            String gender,
            String bloodGroup) {

        this.patientId = patientId;
        this.patientName = patientName;
        this.email = email;
        this.phone = phone;
        this.age = age;
        this.gender = gender;
        this.bloodGroup = bloodGroup;
    }
    
    //getters and setters

	public Long getPatientId() {
		return patientId;
	}

	public void setPatientId(Long patientId) {
		this.patientId = patientId;
	}

	public String getPatientName() {
		return patientName;
	}

	public void setPatientName(String patientName) {
		this.patientName = patientName;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getPhone() {
		return phone;
	}

	public void setPhone(String phone) {
		this.phone = phone;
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

   
    
    
}
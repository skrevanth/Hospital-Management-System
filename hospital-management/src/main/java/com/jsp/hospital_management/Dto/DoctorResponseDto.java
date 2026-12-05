
package com.jsp.hospital_management.Dto;

import java.math.BigDecimal;

public class DoctorResponseDto {

    private Long doctorId;
    private Long userId;
    private String specialization;
    private int experience;
    private BigDecimal consultationFee;
    private String name;
    private String email;

    public DoctorResponseDto() {
    }

    public DoctorResponseDto(
            Long doctorId,
            Long userId,
            String specialization,
            int experience,
            BigDecimal consultationFee,
            String name,
            String email) {

        this.doctorId = doctorId;
        this.userId = userId;
        this.specialization = specialization;
        this.experience = experience;
        this.consultationFee = consultationFee;
        this.name = name;
        this.email = email;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public int getExperience() {
        return experience;
    }

    public void setExperience(int experience) {
        this.experience = experience;
    }

    public BigDecimal getConsultationFee() {
        return consultationFee;
    }

    public void setConsultationFee(BigDecimal consultationFee) {
        this.consultationFee = consultationFee;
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

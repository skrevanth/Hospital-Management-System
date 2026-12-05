
package com.jsp.hospital_management.Dto;

import java.time.LocalDate;

public class MedicalHistoryResponseDto {

    private Long historyId;
    private String conditionName;
    private String description;
    private String treatment;
    private String allergies;
    private LocalDate diagnosisDate;
    private Long patientId;

    public MedicalHistoryResponseDto() {
    }

    public MedicalHistoryResponseDto(
            Long historyId,
            String conditionName,
            String description,
            String treatment,
            String allergies,
            LocalDate diagnosisDate,
            Long patientId) {

        this.historyId = historyId;
        this.conditionName = conditionName;
        this.description = description;
        this.treatment = treatment;
        this.allergies = allergies;
        this.diagnosisDate = diagnosisDate;
        this.patientId = patientId;
    }
    
 // getters and setters 

	public Long getHistoryId() {
		return historyId;
	}

	public void setHistoryId(Long historyId) {
		this.historyId = historyId;
	}

	public String getConditionName() {
		return conditionName;
	}

	public void setConditionName(String conditionName) {
		this.conditionName = conditionName;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getTreatment() {
		return treatment;
	}

	public void setTreatment(String treatment) {
		this.treatment = treatment;
	}

	public String getAllergies() {
		return allergies;
	}

	public void setAllergies(String allergies) {
		this.allergies = allergies;
	}

	public LocalDate getDiagnosisDate() {
		return diagnosisDate;
	}

	public void setDiagnosisDate(LocalDate diagnosisDate) {
		this.diagnosisDate = diagnosisDate;
	}

	public Long getPatientId() {
		return patientId;
	}

	public void setPatientId(Long patientId) {
		this.patientId = patientId;
	}

    
    
    
    
}

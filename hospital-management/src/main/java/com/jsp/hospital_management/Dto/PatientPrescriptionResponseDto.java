
package com.jsp.hospital_management.Dto;

public class PatientPrescriptionResponseDto {

	private Long prescriptionId;
	private Long appointmentId;
	private String diagnosis;
	private String medicines;
	private String instructions;

	public PatientPrescriptionResponseDto() {
	}

	public PatientPrescriptionResponseDto(Long prescriptionId, Long appointmentId, String diagnosis, String medicines,
			String instructions) {

		this.prescriptionId = prescriptionId;
		this.appointmentId = appointmentId;
		this.diagnosis = diagnosis;
		this.medicines = medicines;
		this.instructions = instructions;
	}

	public Long getPrescriptionId() {
		return prescriptionId;
	}

	public void setPrescriptionId(Long prescriptionId) {
		this.prescriptionId = prescriptionId;
	}

	public Long getAppointmentId() {
		return appointmentId;
	}

	public void setAppointmentId(Long appointmentId) {
		this.appointmentId = appointmentId;
	}

	public String getDiagnosis() {
		return diagnosis;
	}

	public void setDiagnosis(String diagnosis) {
		this.diagnosis = diagnosis;
	}

	public String getMedicines() {
		return medicines;
	}

	public void setMedicines(String medicines) {
		this.medicines = medicines;
	}

	public String getInstructions() {
		return instructions;
	}

	public void setInstructions(String instructions) {
		this.instructions = instructions;
	}
}

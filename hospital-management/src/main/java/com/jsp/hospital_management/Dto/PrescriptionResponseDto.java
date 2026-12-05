
package com.jsp.hospital_management.Dto;

public class PrescriptionResponseDto {

	private Long prescriptionId;
	private String diagnosis;
	private String medicines;
	private String instructions;
	private Long appointmentId;

	public PrescriptionResponseDto() {
	}

	public PrescriptionResponseDto(Long prescriptionId, String diagnosis, String medicines, String instructions,
			Long appointmentId) {

		this.prescriptionId = prescriptionId;
		this.diagnosis = diagnosis;
		this.medicines = medicines;
		this.instructions = instructions;
		this.appointmentId = appointmentId;
	}

	public Long getPrescriptionId() {
		return prescriptionId;
	}

	public void setPrescriptionId(Long prescriptionId) {
		this.prescriptionId = prescriptionId;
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

	public Long getAppointmentId() {
		return appointmentId;
	}

	public void setAppointmentId(Long appointmentId) {
		this.appointmentId = appointmentId;
	}
}

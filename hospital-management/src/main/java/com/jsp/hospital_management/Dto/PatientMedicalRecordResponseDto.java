
package com.jsp.hospital_management.Dto;

import java.time.LocalDate;

public class PatientMedicalRecordResponseDto {

	private Long recordId;
	private String recordName;
	private String recordType;
	private String description;
	private String fileUrl;
	private LocalDate recordDate;

	public PatientMedicalRecordResponseDto() {
	}

	public PatientMedicalRecordResponseDto(Long recordId, String recordName, String recordType, String description,
			String fileUrl, LocalDate recordDate) {

		this.recordId = recordId;
		this.recordName = recordName;
		this.recordType = recordType;
		this.description = description;
		this.fileUrl = fileUrl;
		this.recordDate = recordDate;
	}

	public Long getRecordId() {
		return recordId;
	}

	public void setRecordId(Long recordId) {
		this.recordId = recordId;
	}

	public String getRecordName() {
		return recordName;
	}

	public void setRecordName(String recordName) {
		this.recordName = recordName;
	}

	public String getRecordType() {
		return recordType;
	}

	public void setRecordType(String recordType) {
		this.recordType = recordType;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getFileUrl() {
		return fileUrl;
	}

	public void setFileUrl(String fileUrl) {
		this.fileUrl = fileUrl;
	}

	public LocalDate getRecordDate() {
		return recordDate;
	}

	public void setRecordDate(LocalDate recordDate) {
		this.recordDate = recordDate;
	}
}

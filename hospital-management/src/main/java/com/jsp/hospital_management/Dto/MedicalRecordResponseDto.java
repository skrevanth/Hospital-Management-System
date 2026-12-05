
package com.jsp.hospital_management.Dto;

import java.time.LocalDate;

public class MedicalRecordResponseDto {

    private Long recordId;
    private String recordName;
    private String recordType;
    private String description;
    private String fileUrl;
    private LocalDate recordDate;
    private Long patientId;

    public MedicalRecordResponseDto() {
    }

    public MedicalRecordResponseDto(
            Long recordId,
            String recordName,
            String recordType,
            String description,
            String fileUrl,
            LocalDate recordDate,
            Long patientId) {

        this.recordId = recordId;
        this.recordName = recordName;
        this.recordType = recordType;
        this.description = description;
        this.fileUrl = fileUrl;
        this.recordDate = recordDate;
        this.patientId = patientId;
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

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }
}

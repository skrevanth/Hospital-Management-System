
package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.MedicalRecordRequestDto;
import com.jsp.hospital_management.entity.MedicalRecord;

public interface MedicalRecordService {

	MedicalRecord addMedicalRecord(MedicalRecordRequestDto dto, Long doctorUserId);

	List<MedicalRecord> getRecordsByPatientId(Long patientId, Long userId, String role);

	MedicalRecord getRecordById(Long recordId, Long userId, String role);
}

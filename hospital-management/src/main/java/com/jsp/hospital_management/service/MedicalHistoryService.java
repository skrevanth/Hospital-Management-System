
package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.MedicalHistoryRequestDto;
import com.jsp.hospital_management.entity.MedicalHistory;

public interface MedicalHistoryService {

	MedicalHistory addMedicalHistory(MedicalHistoryRequestDto dto, Long doctorUserId);

	List<MedicalHistory> getMedicalHistoryByPatientId(Long patientId, Long userId, String role);
}

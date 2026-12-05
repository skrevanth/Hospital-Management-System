
package com.jsp.hospital_management.service;

import com.jsp.hospital_management.Dto.PrescriptionRequestDto;
import com.jsp.hospital_management.entity.Prescription;

public interface PrescriptionService {

	Prescription savePrescription(PrescriptionRequestDto dto, Long doctorUserId);

	Prescription getPrescriptionByAppointmentId(Long appointmentId, Long userId, String role);
}

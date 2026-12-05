
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.PrescriptionResponseDto;
import com.jsp.hospital_management.entity.Prescription;

public class PrescriptionMapper {

	public static PrescriptionResponseDto toDto(Prescription prescription) {

		if (prescription == null) {
			return null;
		}

		return new PrescriptionResponseDto(prescription.getPrescriptionId(), prescription.getDiagnosis(),
				prescription.getMedicines(), prescription.getInstructions(),
				prescription.getAppointment().getAppointmentId());
	}
}

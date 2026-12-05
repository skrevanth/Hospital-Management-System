
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.MedicalHistoryResponseDto;
import com.jsp.hospital_management.entity.MedicalHistory;

public class MedicalHistoryMapper {

    public static MedicalHistoryResponseDto toDto(MedicalHistory history) {

        if (history == null) {
            return null;
        }

        return new MedicalHistoryResponseDto(
                history.getHistoryId(),
                history.getConditionName(),
                history.getDescription(),
                history.getTreatment(),
                history.getAllergies(),
                history.getDiagnosisDate(),
                history.getPatient().getPatientId()
        );
    }
}

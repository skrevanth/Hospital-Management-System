
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.MedicalRecordResponseDto;
import com.jsp.hospital_management.entity.MedicalRecord;

public class MedicalRecordMapper {

    public static MedicalRecordResponseDto toDto(MedicalRecord record) {

        if (record == null) {
            return null;
        }

        return new MedicalRecordResponseDto(
                record.getRecordId(),
                record.getRecordName(),
                record.getRecordType(),
                record.getDescription(),
                record.getFileUrl(),
                record.getRecordDate(),
                record.getPatient().getPatientId()
        );
    }
}

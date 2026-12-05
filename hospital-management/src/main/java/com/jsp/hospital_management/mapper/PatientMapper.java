package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.PatientResponseDto;
import com.jsp.hospital_management.entity.Patient;

public class PatientMapper {

    public static PatientResponseDto toDto(Patient patient) {

        if (patient == null) {
            return null;
        }

        return new PatientResponseDto(
                patient.getPatientId(),
                patient.getAge(),
                patient.getGender(),
                patient.getBloodGroup(),
                patient.getAddress(),
                patient.getUser().getName(),
                patient.getUser().getEmail()
        );
    }
}
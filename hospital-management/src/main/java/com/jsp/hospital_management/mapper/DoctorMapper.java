
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.DoctorResponseDto;
import com.jsp.hospital_management.entity.Doctor;

public class DoctorMapper {

    public static DoctorResponseDto toDto(Doctor doctor) {

        if (doctor == null) {
            return null;
        }

        return new DoctorResponseDto(
                doctor.getDoctorId(),
                doctor.getUser().getId(),
                doctor.getSpecialization(),
                doctor.getExperience(),
                doctor.getConsultationFee(),
                doctor.getUser().getName(),
                doctor.getUser().getEmail()
        );
    }
}

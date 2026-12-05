
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.AppointmentResponseDto;
import com.jsp.hospital_management.entity.Appointment;

public class AppointmentMapper {

    public static AppointmentResponseDto toDto(Appointment appointment) {

        if (appointment == null) {
            return null;
        }

        return new AppointmentResponseDto(
                appointment.getAppointmentId(),
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getStatus(),
                appointment.getDoctor().getDoctorId(),
                appointment.getDoctor().getUser().getName(),
                appointment.getPatient().getPatientId(),
                appointment.getPatient().getUser().getName()
        );
    }
}


package com.jsp.hospital_management.service;

import com.jsp.hospital_management.Dto.AdminDashboardResponseDto;
import java.util.List;
import com.jsp.hospital_management.Dto.DoctorAppointmentStatsDto;

public interface AdminDashboardService {

    AdminDashboardResponseDto getDashboardStatistics();
    List<DoctorAppointmentStatsDto> getDoctorAppointmentStatistics();
}

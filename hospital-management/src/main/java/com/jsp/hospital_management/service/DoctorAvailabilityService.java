
package com.jsp.hospital_management.service;

import java.time.DayOfWeek;
import java.util.List;

import com.jsp.hospital_management.Dto.DoctorAvailabilityRequestDto;
import com.jsp.hospital_management.entity.DoctorAvailability;

public interface DoctorAvailabilityService {

	DoctorAvailability addAvailability(DoctorAvailabilityRequestDto dto, Long doctorUserId);

	List<DoctorAvailability> getDoctorAvailability(Long doctorId);

	DoctorAvailability getAvailabilityByDay(Long doctorId, DayOfWeek dayOfWeek);

	DoctorAvailability updateAvailability(Long availabilityId, DoctorAvailabilityRequestDto dto, Long doctorUserId);
}

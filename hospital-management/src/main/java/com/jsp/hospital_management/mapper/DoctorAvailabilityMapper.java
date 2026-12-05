
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.DoctorAvailabilityResponseDto;
import com.jsp.hospital_management.entity.DoctorAvailability;

public class DoctorAvailabilityMapper {

	public static DoctorAvailabilityResponseDto toDto(DoctorAvailability availability) {

		if (availability == null) {
			return null;
		}

		return new DoctorAvailabilityResponseDto(availability.getAvailabilityId(),
				availability.getDoctor().getDoctorId(), availability.getDayOfWeek(), availability.getStartTime(),
				availability.getEndTime(), availability.getSlotDuration(), availability.isAvailable());
	}
}

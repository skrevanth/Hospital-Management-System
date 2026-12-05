
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.ReviewResponseDto;
import com.jsp.hospital_management.entity.Review;

public class ReviewMapper {

	public static ReviewResponseDto toDto(Review review) {

		if (review == null) {
			return null;
		}

		return new ReviewResponseDto(review.getReviewId(), review.getRating(), review.getComment(),
				review.getDoctor().getDoctorId(), review.getPatient().getPatientId(),
				review.getAppointment().getAppointmentId());
	}
}

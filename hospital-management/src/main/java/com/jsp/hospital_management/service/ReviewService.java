
package com.jsp.hospital_management.service;

import java.util.List;

import com.jsp.hospital_management.Dto.ReviewRequestDto;
import com.jsp.hospital_management.entity.Review;

public interface ReviewService {

	Review submitReview(ReviewRequestDto reviewRequestDto, Long patientUserId);

	List<Review> getReviewsByDoctor(Long doctorId);

	List<Review> getReviewsByPatient(Long patientId, Long userId, String role);

	Double getAverageRatingByDoctor(Long doctorId);
}

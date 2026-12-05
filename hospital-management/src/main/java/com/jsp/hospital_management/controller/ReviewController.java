
package com.jsp.hospital_management.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.jsp.hospital_management.Dto.ReviewRequestDto;
import com.jsp.hospital_management.Dto.ReviewResponseDto;
import com.jsp.hospital_management.entity.Review;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.ReviewMapper;
import com.jsp.hospital_management.service.ReviewService;

@RestController
@RequestMapping("/reviews")
public class ReviewController {

	@Autowired
	private ReviewService reviewService;

	@PostMapping
	public ResponseEntity<ReviewResponseDto> submitReview(@RequestBody ReviewRequestDto dto,
			@AuthenticationPrincipal User loggedInUser) {

		Review review = reviewService.submitReview(dto, loggedInUser.getId());

		return new ResponseEntity<>(ReviewMapper.toDto(review), HttpStatus.CREATED);
	}

	@GetMapping("/doctor/{doctorId}")
	public ResponseEntity<List<ReviewResponseDto>> getReviewsByDoctor(@PathVariable Long doctorId) {

		List<ReviewResponseDto> reviews = reviewService.getReviewsByDoctor(doctorId).stream().map(ReviewMapper::toDto)
				.collect(Collectors.toList());

		return ResponseEntity.ok(reviews);
	}

	@GetMapping("/patient/{patientId}")
	public ResponseEntity<List<ReviewResponseDto>> getReviewsByPatient(@PathVariable Long patientId,
			@AuthenticationPrincipal User loggedInUser) {

		List<ReviewResponseDto> reviews = reviewService
				.getReviewsByPatient(patientId, loggedInUser.getId(), loggedInUser.getRole().name()).stream()
				.map(ReviewMapper::toDto).collect(Collectors.toList());

		return ResponseEntity.ok(reviews);
	}

	@GetMapping("/doctor/{doctorId}/average-rating")
	public ResponseEntity<Double> getAverageRating(@PathVariable Long doctorId) {

		return ResponseEntity.ok(reviewService.getAverageRatingByDoctor(doctorId));
	}
}


package com.jsp.hospital_management.Dto;

public class ReviewResponseDto {

	private Long reviewId;
	private int rating;
	private String comment;
	private Long doctorId;
	private Long patientId;
	private Long appointmentId;

	public ReviewResponseDto() {
	}

	public ReviewResponseDto(Long reviewId, int rating, String comment, Long doctorId, Long patientId,
			Long appointmentId) {

		this.reviewId = reviewId;
		this.rating = rating;
		this.comment = comment;
		this.doctorId = doctorId;
		this.patientId = patientId;
		this.appointmentId = appointmentId;
	}

	public Long getReviewId() {
		return reviewId;
	}

	public void setReviewId(Long reviewId) {
		this.reviewId = reviewId;
	}

	public int getRating() {
		return rating;
	}

	public void setRating(int rating) {
		this.rating = rating;
	}

	public String getComment() {
		return comment;
	}

	public void setComment(String comment) {
		this.comment = comment;
	}

	public Long getDoctorId() {
		return doctorId;
	}

	public void setDoctorId(Long doctorId) {
		this.doctorId = doctorId;
	}

	public Long getPatientId() {
		return patientId;
	}

	public void setPatientId(Long patientId) {
		this.patientId = patientId;
	}

	public Long getAppointmentId() {
		return appointmentId;
	}

	public void setAppointmentId(Long appointmentId) {
		this.appointmentId = appointmentId;
	}
}

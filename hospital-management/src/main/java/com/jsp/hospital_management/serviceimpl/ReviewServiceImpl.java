
package com.jsp.hospital_management.serviceimpl;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.ReviewRequestDto;
import com.jsp.hospital_management.entity.Appointment;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.entity.Review;
import com.jsp.hospital_management.enums.AppointamentStatus;
import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.repository.ReviewRepository;
import com.jsp.hospital_management.service.ReviewService;

@Service
public class ReviewServiceImpl implements ReviewService {

	@Autowired
	private ReviewRepository reviewRepository;

	@Autowired
	private AppointmentRepository appointmentRepository;

	@Autowired
	private PatientRepository patientRepository;

	@Autowired
	private DoctorRepository doctorRepository;

	// Submit review
	@Override
	public Review submitReview(ReviewRequestDto dto, Long patientUserId) {

		Patient patient = patientRepository.findByUser_Id(patientUserId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

		Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

		if (appointment.getPatient().getPatientId() != patient.getPatientId()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot review another patient's appointment");
		}

		if (appointment.getStatus() != AppointamentStatus.COMPLETED) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only completed appointments can be reviewed");
		}

		if (dto.getRating() < 1 || dto.getRating() > 5) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be between 1 and 5");
		}

		if (reviewRepository.existsByAppointment_AppointmentId(appointment.getAppointmentId())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Review already submitted for this appointment");
		}

		Review review = new Review();
		review.setRating(dto.getRating());
		review.setComment(dto.getComment());
		review.setAppointment(appointment);
		review.setDoctor(appointment.getDoctor());
		review.setPatient(appointment.getPatient());

		return reviewRepository.save(review);
	}

	// Get reviews by doctor
	@Override
	public List<Review> getReviewsByDoctor(Long doctorId) {
		return reviewRepository.findByDoctor_DoctorId(doctorId);
	}

	// Get reviews by patient
	@Override
	public List<Review> getReviewsByPatient(Long patientId, Long userId, String role) {

		if ("PATIENT".equalsIgnoreCase(role)) {

			Patient patient = patientRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Patient profile not found"));

			if (patient.getPatientId() != patientId) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot access another patient's reviews");
			}

		} else if ("DOCTOR".equalsIgnoreCase(role)) {

			Doctor doctor = doctorRepository.findByUser_Id(userId)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

			boolean hasAppointment = appointmentRepository.findByDoctor_DoctorId(doctor.getDoctorId()).stream()
					.anyMatch(a -> a.getPatient().getPatientId() == patientId);

			if (!hasAppointment) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot access this patient's reviews");
			}

		} else {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to access patient reviews");
		}

		return reviewRepository.findByPatient_PatientId(patientId);
	}

	// Get average rating
	@Override
	public Double getAverageRatingByDoctor(Long doctorId) {

		Double averageRating = reviewRepository.findAverageRatingByDoctorId(doctorId);

		return averageRating == null ? 0.0 : averageRating;
	}
}

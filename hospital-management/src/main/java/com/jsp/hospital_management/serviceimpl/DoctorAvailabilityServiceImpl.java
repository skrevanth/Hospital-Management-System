
package com.jsp.hospital_management.serviceimpl;

import java.time.DayOfWeek;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.jsp.hospital_management.Dto.DoctorAvailabilityRequestDto;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.entity.DoctorAvailability;
import com.jsp.hospital_management.repository.DoctorAvailabilityRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.service.DoctorAvailabilityService;

@Service
public class DoctorAvailabilityServiceImpl implements DoctorAvailabilityService {

	@Autowired
	private DoctorAvailabilityRepository availabilityRepository;

	@Autowired
	private DoctorRepository doctorRepository;

	@Override
	public DoctorAvailability addAvailability(DoctorAvailabilityRequestDto dto, Long doctorUserId) {

		Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

		if (!doctor.getDoctorId().equals(dto.getDoctorId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot add availability for another doctor");
		}

		validateAvailability(dto);

		boolean alreadyExists = availabilityRepository
				.findByDoctor_DoctorIdAndDayOfWeek(doctor.getDoctorId(), dto.getDayOfWeek()).isPresent();

		if (alreadyExists) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Availability already exists for this day");
		}

		DoctorAvailability availability = new DoctorAvailability();

		availability.setDoctor(doctor);
		availability.setDayOfWeek(dto.getDayOfWeek());
		availability.setStartTime(dto.getStartTime());
		availability.setEndTime(dto.getEndTime());
		availability.setSlotDuration(dto.getSlotDuration());
		availability.setAvailable(dto.isAvailable());

		return availabilityRepository.save(availability);
	}

	// Update existing availability
	@Override
	public DoctorAvailability updateAvailability(Long availabilityId, DoctorAvailabilityRequestDto dto,
			Long doctorUserId) {

		// Find logged-in doctor's profile
		Doctor doctor = doctorRepository.findByUser_Id(doctorUserId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found"));

		// Find availability
		DoctorAvailability availability = availabilityRepository.findById(availabilityId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Availability not found"));

		// Verify ownership
		if (!availability.getDoctor().getDoctorId().equals(doctor.getDoctorId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot update another doctor's availability");
		}

		// Verify requested doctor ID
		if (dto.getDoctorId() == null || !doctor.getDoctorId().equals(dto.getDoctorId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid doctor ID");
		}

		// Validate updated values
		validateAvailability(dto);

		// Check duplicate day, excluding the current availability
		DoctorAvailability existing = availabilityRepository
				.findByDoctor_DoctorIdAndDayOfWeek(doctor.getDoctorId(), dto.getDayOfWeek()).orElse(null);

		if (existing != null && !existing.getAvailabilityId().equals(availabilityId)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Availability already exists for this day");
		}

		// Update fields
		availability.setDayOfWeek(dto.getDayOfWeek());
		availability.setStartTime(dto.getStartTime());
		availability.setEndTime(dto.getEndTime());
		availability.setSlotDuration(dto.getSlotDuration());
		availability.setAvailable(dto.isAvailable());

		return availabilityRepository.save(availability);
	}

	// Common validation
	private void validateAvailability(DoctorAvailabilityRequestDto dto) {

		if (dto.getStartTime() == null || dto.getEndTime() == null || !dto.getStartTime().isBefore(dto.getEndTime())) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Start time must be before end time");
		}

		if (dto.getSlotDuration() <= 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Slot duration must be greater than zero");
		}

		if (dto.getDayOfWeek() == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Working day is required");
		}
	}

	@Override
	public List<DoctorAvailability> getDoctorAvailability(Long doctorId) {
		return availabilityRepository.findByDoctor_DoctorId(doctorId);
	}

	@Override
	public DoctorAvailability getAvailabilityByDay(Long doctorId, DayOfWeek dayOfWeek) {

		return availabilityRepository.findByDoctor_DoctorIdAndDayOfWeek(doctorId, dayOfWeek)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Availability not found"));
	}
}

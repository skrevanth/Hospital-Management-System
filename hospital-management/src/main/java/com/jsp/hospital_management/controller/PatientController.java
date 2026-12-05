
package com.jsp.hospital_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.hospital_management.Dto.PatientRequestDto;
import com.jsp.hospital_management.Dto.PatientResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileResponseDto;
import com.jsp.hospital_management.Dto.PatientProfileUpdateDto;
import com.jsp.hospital_management.entity.Patient;
import com.jsp.hospital_management.entity.User;
import com.jsp.hospital_management.mapper.PatientMapper;
import com.jsp.hospital_management.service.PatientService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    // Create patient profile
    @PostMapping
    public ResponseEntity<PatientResponseDto> savePatient(
            @Valid @RequestBody PatientRequestDto patientRequestDto,
            @AuthenticationPrincipal User loggedInUser) {

        Patient patient = patientService.savePatient(
                patientRequestDto, loggedInUser.getId());

        return new ResponseEntity<>(
                PatientMapper.toDto(patient), HttpStatus.CREATED);
    }

    // Get logged-in patient's profile
    @GetMapping("/profile")
    public ResponseEntity<PatientProfileResponseDto> getPatientProfile(
            @AuthenticationPrincipal User loggedInUser) {

        PatientProfileResponseDto response =
                patientService.getPatientProfile(loggedInUser.getId());

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Update logged-in patient's profile
    @PutMapping("/profile")
    public ResponseEntity<PatientProfileResponseDto> updatePatientProfile(
            @Valid @RequestBody PatientProfileUpdateDto dto,
            @AuthenticationPrincipal User loggedInUser) {

        PatientProfileResponseDto response =
                patientService.updatePatientProfile(
                        loggedInUser.getId(), dto);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
    
    @GetMapping("/admin")
    public ResponseEntity<List<PatientProfileResponseDto>> getAllPatientsForAdmin() {

        List<PatientProfileResponseDto> patients =
                patientService.getAllPatientsForAdmin();

        return new ResponseEntity<>(patients, HttpStatus.OK);
    }
}

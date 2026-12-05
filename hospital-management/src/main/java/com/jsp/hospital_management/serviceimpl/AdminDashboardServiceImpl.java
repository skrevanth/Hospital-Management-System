
package com.jsp.hospital_management.serviceimpl;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.jsp.hospital_management.Dto.AdminDashboardResponseDto;
import com.jsp.hospital_management.Dto.DoctorAppointmentStatsDto;
import com.jsp.hospital_management.entity.Doctor;
import com.jsp.hospital_management.enums.AppointamentStatus;
import com.jsp.hospital_management.repository.UserRepository;
import com.jsp.hospital_management.repository.DoctorRepository;
import com.jsp.hospital_management.repository.PatientRepository;
import com.jsp.hospital_management.repository.AppointmentRepository;
import com.jsp.hospital_management.service.AdminDashboardService;
import com.jsp.hospital_management.repository.PrescriptionRepository;

@Service
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final PrescriptionRepository prescriptionRepository;

    public AdminDashboardServiceImpl(
            UserRepository userRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository,
            PrescriptionRepository prescriptionRepository) {

        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.prescriptionRepository = prescriptionRepository;
    }

    @Override
    public AdminDashboardResponseDto getDashboardStatistics() {

        long totalUsers = userRepository.count();
        long totalDoctors = doctorRepository.count();
        long totalPatients = patientRepository.count();
        long totalAppointments = appointmentRepository.count();
        long totalPrescriptions = prescriptionRepository.count();

        long booked = appointmentRepository.countByStatus(
                AppointamentStatus.BOOKED);

        long confirmed = appointmentRepository.countByStatus(
                AppointamentStatus.CONFIRMED);

        long completed = appointmentRepository.countByStatus(
                AppointamentStatus.COMPLETED);

        long cancelled = appointmentRepository.countByStatus(
                AppointamentStatus.CANCELLED);

        long today = appointmentRepository.countByAppointmentDate(
                LocalDate.now());

        return new AdminDashboardResponseDto(
                totalUsers,
                totalDoctors,
                totalPatients,
                totalAppointments,
                totalPrescriptions,
                booked,
                confirmed,
                completed,
                cancelled,
                today
        );
    }

    @Override
    public List<DoctorAppointmentStatsDto> getDoctorAppointmentStatistics() {

        List<DoctorAppointmentStatsDto> statistics = new ArrayList<>();

        List<Doctor> doctors = doctorRepository.findAll();

        for (Doctor doctor : doctors) {

            Long doctorId = doctor.getDoctorId();

            long total = appointmentRepository
                    .countByDoctor_DoctorId(doctorId);

            long booked = appointmentRepository
                    .countByDoctor_DoctorIdAndStatus(
                            doctorId, AppointamentStatus.BOOKED);

            long confirmed = appointmentRepository
                    .countByDoctor_DoctorIdAndStatus(
                            doctorId, AppointamentStatus.CONFIRMED);

            long completed = appointmentRepository
                    .countByDoctor_DoctorIdAndStatus(
                            doctorId, AppointamentStatus.COMPLETED);

            long cancelled = appointmentRepository
                    .countByDoctor_DoctorIdAndStatus(
                            doctorId, AppointamentStatus.CANCELLED);

            DoctorAppointmentStatsDto dto =
                    new DoctorAppointmentStatsDto(
                            doctorId,
                            doctor.getUser().getName(),
                            doctor.getSpecialization(),
                            total,
                            booked,
                            confirmed,
                            completed,
                            cancelled
                    );

            statistics.add(dto);
        }

        return statistics;
    }
}

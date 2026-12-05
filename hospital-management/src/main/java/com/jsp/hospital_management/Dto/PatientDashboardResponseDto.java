
package com.jsp.hospital_management.Dto;

public class PatientDashboardResponseDto {

    private Long patientId;
    private String patientName;

    private long totalAppointments;
    private long bookedAppointments;
    private long confirmedAppointments;
    private long completedAppointments;
    private long cancelledAppointments;

    public PatientDashboardResponseDto(
            Long patientId,
            String patientName,
            long totalAppointments,
            long bookedAppointments,
            long confirmedAppointments,
            long completedAppointments,
            long cancelledAppointments) {

        this.patientId = patientId;
        this.patientName = patientName;
        this.totalAppointments = totalAppointments;
        this.bookedAppointments = bookedAppointments;
        this.confirmedAppointments = confirmedAppointments;
        this.completedAppointments = completedAppointments;
        this.cancelledAppointments = cancelledAppointments;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public long getTotalAppointments() {
        return totalAppointments;
    }

    public void setTotalAppointments(long totalAppointments) {
        this.totalAppointments = totalAppointments;
    }

    public long getBookedAppointments() {
        return bookedAppointments;
    }

    public void setBookedAppointments(long bookedAppointments) {
        this.bookedAppointments = bookedAppointments;
    }

    public long getConfirmedAppointments() {
        return confirmedAppointments;
    }

    public void setConfirmedAppointments(long confirmedAppointments) {
        this.confirmedAppointments = confirmedAppointments;
    }

    public long getCompletedAppointments() {
        return completedAppointments;
    }

    public void setCompletedAppointments(long completedAppointments) {
        this.completedAppointments = completedAppointments;
    }

    public long getCancelledAppointments() {
        return cancelledAppointments;
    }

    public void setCancelledAppointments(long cancelledAppointments) {
        this.cancelledAppointments = cancelledAppointments;
    }
}


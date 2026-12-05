import { useEffect, useState } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";
import api from "../../../services/api";
import "./MyAppointments.css";

const MyAppointments = ({ appointments = [], patientId, setAppointments, refreshDashboard }) => {
    const [cancellingAppointmentId, setCancellingAppointmentId] = useState(null);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
    const [rescheduleDate, setRescheduleDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("");
    const [doctorAvailability, setDoctorAvailability] = useState([]);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingAvailability, setLoadingAvailability] = useState(false);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [isRescheduling, setIsRescheduling] = useState(false);
    const [rescheduleError, setRescheduleError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [cancelError, setCancelError] = useState("");

    const getTodayDate = () => {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    };

    const formatDate = (date) => date
        ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
        : "-";

    const formatTime = (time) => {
        if (!time) return "-";
        const [hours, minutes] = time.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes));
        return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
    };

    const getDayOfWeek = (dateString) => {
        const days = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
        return days[new Date(`${dateString}T00:00:00`).getDay()];
    };

    const generateTimeSlots = (availability) => {
        if (!availability?.available || !availability.startTime || !availability.endTime || !availability.slotDuration || availability.slotDuration <= 0) return [];
        const toMinutes = (time) => {
            const [h, m] = time.split(":").map(Number);
            return h * 60 + m;
        };
        const slots = [];
        for (let mins = toMinutes(availability.startTime); mins + availability.slotDuration <= toMinutes(availability.endTime); mins += availability.slotDuration) {
            slots.push(`${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`);
        }
        return slots;
    };

    const handleCancelAppointment = async (appointment) => {
        const id = appointment.appointmentId;
        if (!window.confirm(`Are you sure you want to cancel appointment #${id}?`)) return;
        if (!patientId) {
            setCancelError("Patient information is not available.");
            return;
        }
        try {
            setCancellingAppointmentId(id);
            setCancelError("");
            setSuccessMessage("");
            await api.put(`/patient/dashboard/${patientId}/appointments/${id}/cancel`);
            setAppointments((previous) => previous.map((item) => item.appointmentId === id ? { ...item, status: "CANCELLED" } : item));
            try {
                await refreshDashboard();
            } catch (refreshError) {
                console.error("Dashboard refresh error:", refreshError);
            }
            setSuccessMessage(`Appointment #${id} cancelled successfully.`);
        } catch (err) {
            console.error("Appointment cancellation error:", err);
            setCancelError(err.response?.data?.message || "Unable to cancel appointment. Please try again.");
        } finally {
            setCancellingAppointmentId(null);
        }
    };

    const openRescheduleModal = async (appointment) => {
        setSelectedAppointment(appointment);
        setRescheduleDate(appointment.appointmentDate);
        setSelectedTime("");
        setAvailableSlots([]);
        setDoctorAvailability([]);
        setRescheduleError("");
        setSuccessMessage("");
        setCancelError("");
        setRescheduleModalOpen(true);
        try {
            setLoadingAvailability(true);
            const response = await api.get(`/doctor-availability/doctor/${appointment.doctorId}`);
            setDoctorAvailability(response.data);
        } catch (err) {
            console.error("Doctor availability error:", err);
            setRescheduleError(err.response?.data?.message || "Unable to load doctor's availability.");
        } finally {
            setLoadingAvailability(false);
        }
    };

    useEffect(() => {
        if (!rescheduleModalOpen || !selectedAppointment || !rescheduleDate || doctorAvailability.length === 0) return;
        let cancelled = false;
        const fetchSlots = async () => {
            try {
                setLoadingSlots(true);
                setSelectedTime("");
                setAvailableSlots([]);
                setRescheduleError("");
                const day = getDayOfWeek(rescheduleDate);
                const availability = doctorAvailability.find((item) => item.dayOfWeek === day && item.available);
                if (!availability) {
                    setAvailableSlots([]);
                    return;
                }
                const generated = generateTimeSlots(availability);
                const response = await api.get(`/appointments/doctors/${selectedAppointment.doctorId}/booked-slots`, { params: { date: rescheduleDate } });
                if (cancelled) return;
                const booked = (response.data || []).map((time) => time.substring(0, 5));
                const currentTime = selectedAppointment.appointmentTime.substring(0, 5);
                const filtered = generated.filter((slot) => {
                    const isCurrent = rescheduleDate === selectedAppointment.appointmentDate && slot === currentTime;
                    return !booked.includes(slot) || isCurrent;
                });
                const finalSlots = filtered.filter((slot) => {
                    if (rescheduleDate !== getTodayDate()) return true;
                    const now = new Date();
                    const currentMinutes = now.getHours() * 60 + now.getMinutes();
                    const [h, m] = slot.split(":").map(Number);
                    return h * 60 + m > currentMinutes;
                });
                setAvailableSlots(finalSlots);
            } catch (err) {
                if (cancelled) return;
                console.error("Available slots error:", err);
                setRescheduleError(err.response?.data?.message || "Unable to load available time slots.");
            } finally {
                if (!cancelled) setLoadingSlots(false);
            }
        };
        fetchSlots();
        return () => { cancelled = true; };
    }, [rescheduleModalOpen, selectedAppointment, rescheduleDate, doctorAvailability]);

    const handleRescheduleAppointment = async () => {
        if (!selectedAppointment || !rescheduleDate || !selectedTime) {
            setRescheduleError("Please select an appointment date and time.");
            return;
        }
        try {
            setIsRescheduling(true);
            setRescheduleError("");
            setSuccessMessage("");
            await api.put(`/appointments/${selectedAppointment.appointmentId}/reschedule`, {
                doctorId: selectedAppointment.doctorId,
                appointmentDate: rescheduleDate,
                appointmentTime: `${selectedTime}:00`
            });
            const id = selectedAppointment.appointmentId;
            setRescheduleModalOpen(false);
            setSelectedAppointment(null);
            await refreshDashboard();
            setSuccessMessage(`Appointment #${id} rescheduled successfully.`);
        } catch (err) {
            console.error("Appointment rescheduling error:", err);
            setRescheduleError(err.response?.data?.message || "Unable to reschedule appointment. Please try again.");
        } finally {
            setIsRescheduling(false);
        }
    };

    const closeRescheduleModal = () => {
        if (isRescheduling) return;
        setRescheduleModalOpen(false);
        setSelectedAppointment(null);
        setDoctorAvailability([]);
        setAvailableSlots([]);
        setSelectedTime("");
        setRescheduleError("");
    };

    return (
        <>
            <section className="appointments-section" id="appointments">
                <div className="section-header">
                    <div>
                        <h2>My Appointments</h2>
                        <p>View and manage your appointments</p>
                    </div>
                    <span className="appointment-count">{appointments.length} Appointments</span>
                </div>
                {successMessage && <div className="appointment-success-message"><CheckCircle size={18} /><span>{successMessage}</span></div>}
                {cancelError && <div className="appointment-error-message"><XCircle size={18} /><span>{cancelError}</span></div>}
                <div className="table-container">
                    <table className="appointments-table">
                        <thead><tr><th>Appointment ID</th><th>Doctor</th><th>Specialization</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {appointments.length > 0 ? appointments.map((appointment) => (
                                <tr key={appointment.appointmentId}>
                                    <td>#{appointment.appointmentId}</td>
                                    <td className="doctor-name">Dr. {appointment.doctorName}</td>
                                    <td>{appointment.specialization}</td>
                                    <td>{formatDate(appointment.appointmentDate)}</td>
                                    <td>{formatTime(appointment.appointmentTime)}</td>
                                    <td><span className={`status-badge ${appointment.status?.toLowerCase() || "unknown"}`}>{appointment.status}</span></td>
                                    <td>
                                        {appointment.status === "BOOKED" || appointment.status === "CONFIRMED" ? (
                                            <div className="appointment-action-buttons">
                                                <button className="reschedule-appointment-button" onClick={() => openRescheduleModal(appointment)} disabled={cancellingAppointmentId !== null || isRescheduling}>Reschedule</button>
                                                <button className="cancel-appointment-button" onClick={() => handleCancelAppointment(appointment)} disabled={cancellingAppointmentId !== null || isRescheduling}>{cancellingAppointmentId === appointment.appointmentId ? "Cancelling..." : "Cancel"}</button>
                                            </div>
                                        ) : <span className="no-action">—</span>}
                                    </td>
                                </tr>
                            )) : <tr><td colSpan="7" className="empty-appointments">No appointments found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </section>

            {rescheduleModalOpen && (
                <div className="reschedule-modal-overlay">
                    <div className="reschedule-modal" role="dialog" aria-modal="true" aria-labelledby="reschedule-modal-title">
                        <div className="reschedule-modal-header">
                            <div><h2 id="reschedule-modal-title">Reschedule Appointment</h2><p>Dr. {selectedAppointment?.doctorName}</p></div>
                            <button className="reschedule-modal-close" onClick={closeRescheduleModal} disabled={isRescheduling} aria-label="Close"><X size={21} /></button>
                        </div>
                        <div className="reschedule-modal-body">
                            <div className="reschedule-current-info"><p>Current appointment</p><strong>{formatDate(selectedAppointment?.appointmentDate)}{" · "}{formatTime(selectedAppointment?.appointmentTime)}</strong></div>
                            <div className="reschedule-field">
                                <label htmlFor="reschedule-date">Select New Date</label>
                                <input id="reschedule-date" type="date" min={getTodayDate()} value={rescheduleDate} onChange={(e) => { setRescheduleDate(e.target.value); setSelectedTime(""); setRescheduleError(""); }} disabled={loadingAvailability || isRescheduling} />
                            </div>
                            <div className="reschedule-field">
                                <label>Select Available Time</label>
                                {loadingAvailability || loadingSlots ? <p className="reschedule-info-message">Loading available time slots...</p> : availableSlots.length > 0 ? (
                                    <div className="reschedule-slots-grid">{availableSlots.map((slot) => <button key={slot} type="button" className={`reschedule-slot ${selectedTime === slot ? "selected" : ""}`} onClick={() => setSelectedTime(slot)} disabled={isRescheduling}>{formatTime(slot)}</button>)}</div>
                                ) : <p className="reschedule-info-message">No available slots for this date. Please choose another date.</p>}
                            </div>
                            {rescheduleError && <div className="appointment-error-message"><XCircle size={18} /><span>{rescheduleError}</span></div>}
                        </div>
                        <div className="reschedule-modal-footer">
                            <button className="reschedule-cancel-button" onClick={closeRescheduleModal} disabled={isRescheduling}>Close</button>
                            <button className="reschedule-submit-button" onClick={handleRescheduleAppointment} disabled={!selectedTime || isRescheduling || loadingAvailability || loadingSlots}>{isRescheduling ? "Rescheduling..." : "Confirm Reschedule"}</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default MyAppointments;

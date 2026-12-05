
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    UserRound,
    Mail,
    Phone,
    CheckCircle,
    XCircle,
    RefreshCw,
    Search
} from "lucide-react";

import doctorService from "../../../services/doctorService";
import api from "../../../services/api";

import "./DoctorAppointments.css";

const DoctorAppointments = () => {

    const navigate = useNavigate();

    const [doctorId, setDoctorId] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [filteredAppointments, setFilteredAppointments] = useState([]);

    const [filter, setFilter] = useState("ALL");
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");

    // Fetch appointments
    const fetchAppointments = async (id) => {
        try {
            setError("");

            const response = await api.get(
                `/doctor/dashboard/${id}/appointments`
            );

            setAppointments(response.data || []);

        } catch (err) {
            console.error("Error fetching appointments:", err);
            setError("Unable to load appointments.");
        } finally {
            setLoading(false);
        }
    };

    // Get doctor ID
    useEffect(() => {
        const loadAppointments = async () => {
            try {
                const id = await doctorService.getDoctorId();

                setDoctorId(id);
                await fetchAppointments(id);

            } catch (err) {
                console.error(err);
                setError("Unable to identify doctor.");
                setLoading(false);
            }
        };

        loadAppointments();
    }, []);

    // Filter and search appointments
    useEffect(() => {
        let result = [...appointments];

        if (filter !== "ALL") {
            result = result.filter(
                (appointment) => appointment.status === filter
            );
        }

        if (search.trim()) {
            const value = search.toLowerCase();

            result = result.filter((appointment) =>
                (appointment.patientName || "").toLowerCase().includes(value) ||
                (appointment.patientEmail || "").toLowerCase().includes(value) ||
                String(appointment.patientPhone || "").includes(value)
            );
        }

        setFilteredAppointments(result);

    }, [appointments, filter, search]);

    // Update appointment status
    const updateStatus = async (appointmentId, status) => {
        try {
            setUpdatingId(appointmentId);
            setError("");

            await api.put(
                `/doctor/dashboard/${doctorId}/appointments/${appointmentId}/status`,
                { status }
            );

            await fetchAppointments(doctorId);

        } catch (err) {
            console.error("Error updating appointment:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update appointment status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Appointment statistics
    const totalAppointments = appointments.length;

    const bookedCount = appointments.filter(
        (a) => a.status === "BOOKED"
    ).length;

    const confirmedCount = appointments.filter(
        (a) => a.status === "CONFIRMED"
    ).length;

    const completedCount = appointments.filter(
        (a) => a.status === "COMPLETED"
    ).length;

    const cancelledCount = appointments.filter(
        (a) => a.status === "CANCELLED"
    ).length;

    const getStatusClass = (status) => {
        return status?.toLowerCase() || "unknown";
    };

    return (
        <div className="doctor-appointments-page">

            {/* Header */}
            <header className="doctor-appointments-header">

                <button
                    className="doctor-appointments-back"
                    onClick={() => navigate("/doctor/dashboard")}
                >
                    <ArrowLeft size={19} />
                    Back to Dashboard
                </button>

                <button
                    className="doctor-appointments-refresh"
                    onClick={() => doctorId && fetchAppointments(doctorId)}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </header>

            <main className="doctor-appointments-container">

                {/* Page title */}
                <div className="doctor-appointments-title">
                    <div className="doctor-appointments-title-icon">
                        <CalendarDays size={25} />
                    </div>

                    <div>
                        <h2>My Appointments</h2>
                        <p>Manage and track your patient appointments</p>
                    </div>
                </div>

                {/* Statistics */}
                <div className="doctor-appointment-stats">

                    <div className="doctor-appointment-stat-card">
                        <span>Total Appointments</span>
                        <h3>{totalAppointments}</h3>
                    </div>

                    <div className="doctor-appointment-stat-card booked">
                        <span>Booked</span>
                        <h3>{bookedCount}</h3>
                    </div>

                    <div className="doctor-appointment-stat-card confirmed">
                        <span>Confirmed</span>
                        <h3>{confirmedCount}</h3>
                    </div>

                    <div className="doctor-appointment-stat-card completed">
                        <span>Completed</span>
                        <h3>{completedCount}</h3>
                    </div>

                    <div className="doctor-appointment-stat-card cancelled">
                        <span>Cancelled</span>
                        <h3>{cancelledCount}</h3>
                    </div>

                </div>

                {/* Search */}
                <div className="doctor-appointments-toolbar">

                    <div className="doctor-appointments-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search patient name, email or phone..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                </div>

                {/* Filters */}
                <div className="doctor-appointments-filters">

                    {[
                        "ALL",
                        "BOOKED",
                        "CONFIRMED",
                        "COMPLETED",
                        "CANCELLED"
                    ].map((status) => (

                        <button
                            key={status}
                            className={filter === status ? "active" : ""}
                            onClick={() => setFilter(status)}
                        >
                            {status === "ALL"
                                ? "All"
                                : status.charAt(0) + status.slice(1).toLowerCase()}
                        </button>

                    ))}

                </div>

                {loading ? (

                    <div className="doctor-appointments-empty">
                        Loading appointments...
                    </div>

                ) : error && appointments.length === 0 ? (

                    <div className="doctor-appointments-error">
                        {error}
                    </div>

                ) : filteredAppointments.length === 0 ? (

                    <div className="doctor-appointments-empty">
                        <CalendarDays size={38} />
                        <h3>No appointments found</h3>
                        <p>There are no appointments matching your selection.</p>
                    </div>

                ) : (

                    <div className="doctor-appointments-list">

                        {filteredAppointments.map((appointment) => (

                            <div
                                className="doctor-appointment-card"
                                key={appointment.appointmentId}
                            >

                                <div className="doctor-appointment-card-header">

                                    <div className="doctor-appointment-patient">
                                        <div className="doctor-appointment-avatar">
                                            <UserRound size={22} />
                                        </div>

                                        <div>
                                            <h3>{appointment.patientName}</h3>
                                            <span>
                                                Appointment #{appointment.appointmentId}
                                            </span>
                                        </div>
                                    </div>

                                    <span
                                        className={`doctor-appointment-status ${getStatusClass(appointment.status)}`}
                                    >
                                        {appointment.status}
                                    </span>

                                </div>

                                <div className="doctor-appointment-details">

                                    <div>
                                        <Mail size={16} />
                                        <span>{appointment.patientEmail || "N/A"}</span>
                                    </div>

                                    <div>
                                        <Phone size={16} />
                                        <span>{appointment.patientPhone || "N/A"}</span>
                                    </div>

                                    <div>
                                        <CalendarDays size={16} />
                                        <span>{formatDate(appointment.appointmentDate)}</span>
                                    </div>

                                    <div>
                                        <Clock size={16} />
                                        <span>{appointment.appointmentTime || "N/A"}</span>
                                    </div>

                                </div>

                                <div className="doctor-appointment-actions">

                                    {appointment.status === "BOOKED" && (
                                        <>
                                            <button
                                                className="doctor-appointment-confirm"
                                                onClick={() =>
                                                    updateStatus(
                                                        appointment.appointmentId,
                                                        "CONFIRMED"
                                                    )
                                                }
                                                disabled={updatingId === appointment.appointmentId}
                                            >
                                                <CheckCircle size={16} />
                                                Confirm
                                            </button>

                                            <button
                                                className="doctor-appointment-cancel"
                                                onClick={() =>
                                                    updateStatus(
                                                        appointment.appointmentId,
                                                        "CANCELLED"
                                                    )
                                                }
                                                disabled={updatingId === appointment.appointmentId}
                                            >
                                                <XCircle size={16} />
                                                Cancel
                                            </button>
                                        </>
                                    )}

                                    {appointment.status === "CONFIRMED" && (
                                        <>
                                            <button
                                                className="doctor-appointment-complete"
                                                onClick={() =>
                                                    updateStatus(
                                                        appointment.appointmentId,
                                                        "COMPLETED"
                                                    )
                                                }
                                                disabled={updatingId === appointment.appointmentId}
                                            >
                                                <CheckCircle size={16} />
                                                Complete
                                            </button>

                                            <button
                                                className="doctor-appointment-cancel"
                                                onClick={() =>
                                                    updateStatus(
                                                        appointment.appointmentId,
                                                        "CANCELLED"
                                                    )
                                                }
                                                disabled={updatingId === appointment.appointmentId}
                                            >
                                                <XCircle size={16} />
                                                Cancel
                                            </button>
                                        </>
                                    )}

                                    {updatingId === appointment.appointmentId && (
                                        <span className="doctor-appointment-updating">
                                            Updating...
                                        </span>
                                    )}

                                </div>

                            </div>

                        ))}

                    </div>

                )}

                {error && appointments.length > 0 && (
                    <div className="doctor-appointments-error">
                        {error}
                    </div>
                )}

            </main>

        </div>
    );
};

export default DoctorAppointments;

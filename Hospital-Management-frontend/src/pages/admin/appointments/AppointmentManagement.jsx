
import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../layout/AdminLayout";
import api from "../../../services/api";
import {
    CalendarDays,
    RefreshCw,
    Search,
    Clock,
    Users,
    CheckCircle,
    XCircle,
    AlertCircle,
    Activity,
    Eye
} from "lucide-react";
import "./AppointmentManagement.css";

const AppointmentManagement = () => {

    const [appointments, setAppointments] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [statusError, setStatusError] = useState("");

    const fetchAppointments = async () => {


        try {
            setLoading(true);
            setError("");

            const response = await api.get("/appointments/admin");


            const sortedAppointments = (response.data || []).sort(
                (a, b) => a.appointmentId - b.appointmentId
            );

            setAppointments(sortedAppointments);


        } catch (err) {
            console.error("Error fetching appointments:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load appointments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };


    const handleStatusUpdate = async (newStatus) => {
        if (!selectedAppointment) return;

        try {
            setUpdatingStatus(true);
            setStatusMessage("");
            setStatusError("");

            const appointmentId = selectedAppointment.appointmentId;

            const response = await api.put(
                `/appointments/admin/${appointmentId}/status`,
                null,
                {
                    params: {
                        status: newStatus
                    }
                }
            );

            const updatedAppointment = response.data;

            setAppointments((prevAppointments) =>
                prevAppointments.map((appointment) =>
                    appointment.appointmentId === appointmentId
                        ? updatedAppointment
                        : appointment
                )
            );

            setSelectedAppointment(updatedAppointment);
            setStatusMessage("Appointment status updated successfully.");

        } catch (err) {
            console.error("Error updating appointment status:", err);

            setStatusError(
                err.response?.data?.message ||
                "Unable to update appointment status. Please try again."
            );
        } finally {
            setUpdatingStatus(false);
        }
    };


    useEffect(() => {
        fetchAppointments();
    }, []);

    const filteredAppointments = useMemo(() => {

        return appointments.filter((appointment) => {

            const search = searchTerm.toLowerCase();

            const matchesSearch =
                String(appointment.appointmentId).includes(search) ||
                appointment.patientName?.toLowerCase().includes(search) ||
                appointment.doctorName?.toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                appointment.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [appointments, searchTerm, statusFilter]);

    const getStatusIcon = (status) => {
        switch (status) {
            case "BOOKED":
                return <Clock size={15} />;
            case "CONFIRMED":
                return <CheckCircle size={15} />;
            case "COMPLETED":
                return <CheckCircle size={15} />;
            case "CANCELLED":
                return <XCircle size={15} />;
            default:
                return <AlertCircle size={15} />;
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatTime = (time) => {
        if (!time) return "-";

        const [hours, minutes] = time.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes));

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const statusCounts = {
        BOOKED: appointments.filter(a => a.status === "BOOKED").length,
        CONFIRMED: appointments.filter(a => a.status === "CONFIRMED").length,
        COMPLETED: appointments.filter(a => a.status === "COMPLETED").length,
        CANCELLED: appointments.filter(a => a.status === "CANCELLED").length
    };

    return (
        <AdminLayout
            title="Appointment Management"
            subtitle="View and monitor all hospital appointments."
            actions={
                <button
                    className="appointment-refresh-btn"
                    onClick={fetchAppointments}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    {loading ? "Loading..." : "Refresh"}
                </button>
            }
        >

            <div className="admin-appointments">

                <div className="appointment-stats">

                    <div className="appointment-stat-card">
                        <div className="appointment-stat-icon total">
                            <CalendarDays size={22} />
                        </div>
                        <div>
                            <span>Total Appointments</span>
                            <h3>{appointments.length}</h3>
                        </div>
                    </div>

                    <div className="appointment-stat-card">
                        <div className="appointment-stat-icon booked">
                            <Clock size={22} />
                        </div>
                        <div>
                            <span>Booked</span>
                            <h3>{statusCounts.BOOKED}</h3>
                        </div>
                    </div>

                    <div className="appointment-stat-card">
                        <div className="appointment-stat-icon confirmed">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <span>Confirmed</span>
                            <h3>{statusCounts.CONFIRMED}</h3>
                        </div>
                    </div>

                    <div className="appointment-stat-card">
                        <div className="appointment-stat-icon completed">
                            <Activity size={22} />
                        </div>
                        <div>
                            <span>Completed</span>
                            <h3>{statusCounts.COMPLETED}</h3>
                        </div>
                    </div>

                    <div className="appointment-stat-card">
                        <div className="appointment-stat-icon cancelled">
                            <XCircle size={22} />
                        </div>
                        <div>
                            <span>Cancelled</span>
                            <h3>{statusCounts.CANCELLED}</h3>
                        </div>
                    </div>

                </div>

                <div className="appointments-toolbar">

                    <div className="appointment-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search by appointment ID, patient or doctor..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="BOOKED">Booked</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                    </select>

                </div>

                {error && (
                    <div className="appointment-error">
                        {error}
                    </div>
                )}

                <div className="appointments-table-card">

                    <div className="appointments-table-header">
                        <div>
                            <h3>All Appointments</h3>
                            <p>
                                Showing {filteredAppointments.length} of {appointments.length} appointments
                            </p>
                        </div>
                    </div>

                    <div className="appointments-table-wrapper">

                        <table className="appointments-table">

                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading && appointments.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="appointment-empty">
                                            Loading appointments...
                                        </td>
                                    </tr>
                                ) : filteredAppointments.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="appointment-empty">
                                            No appointments found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredAppointments.map((appointment) => (
                                        <tr key={appointment.appointmentId}>

                                            <td>
                                                <span className="appointment-id">
                                                    #{appointment.appointmentId}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="appointment-person">
                                                    <Users size={17} />
                                                    <span>{appointment.patientName}</span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="appointment-doctor">
                                                    Dr. {appointment.doctorName}
                                                </span>
                                            </td>

                                            <td>
                                                {formatDate(appointment.appointmentDate)}
                                            </td>

                                            <td>
                                                {formatTime(appointment.appointmentTime)}
                                            </td>

                                            <td>
                                                <span className={`appointment-status ${appointment.status?.toLowerCase()}`}>
                                                    {getStatusIcon(appointment.status)}
                                                    {appointment.status}
                                                </span>
                                            </td>
                                            <td>
                                                <button
                                                    className="appointment-view-btn"
                                                    onClick={() => setSelectedAppointment(appointment)}
                                                    title="View appointment details"
                                                >
                                                    <Eye size={16} />
                                                    View
                                                </button>
                                            </td>

                                        </tr>
                                    ))
                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

            {selectedAppointment && (
                <div
                    className="appointment-modal-overlay"
                    onClick={() => setSelectedAppointment(null)}
                >
                    <div
                        className="appointment-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="appointment-modal-header">
                            <div>
                                <h3>Appointment Details</h3>
                                <p>
                                    Appointment #{selectedAppointment.appointmentId}
                                </p>
                            </div>

                            <button
                                className="appointment-modal-close"
                                onClick={() => setSelectedAppointment(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="appointment-details-grid">

                            <div className="appointment-detail-item">
                                <span>Appointment ID</span>
                                <strong>#{selectedAppointment.appointmentId}</strong>
                            </div>

                            <div className="appointment-detail-item">
                                <span>Status</span>
                                <strong>
                                    {selectedAppointment.status}
                                </strong>
                            </div>

                            <div className="appointment-detail-item">
                                <span>Patient Name</span>
                                <strong>
                                    {selectedAppointment.patientName}
                                </strong>
                            </div>

                            <div className="appointment-detail-item">
                                <span>Patient ID</span>
                                <strong>
                                    #{selectedAppointment.patientId}
                                </strong>
                            </div>

                            <div className="appointment-detail-item">
                                <span>Doctor Name</span>
                                <strong>
                                    Dr. {selectedAppointment.doctorName}
                                </strong>
                            </div>

                            <div className="appointment-detail-item">
                                <span>Doctor ID</span>
                                <strong>
                                    #{selectedAppointment.doctorId}
                                </strong>
                            </div>

                            <div className="appointment-detail-item">
                                <span>Appointment Date</span>
                                <strong>
                                    {formatDate(selectedAppointment.appointmentDate)}
                                </strong>
                            </div>

                            <div className="appointment-detail-item">
                                <span>Appointment Time</span>
                                <strong>
                                    {formatTime(selectedAppointment.appointmentTime)}
                                </strong>
                            </div>

                        </div>


                        <div className="appointment-status-update">

                            <h4>Update Appointment Status</h4>

                            {statusMessage && (
                                <p className="appointment-status-message">
                                    {statusMessage}
                                </p>
                            )}

                            {statusError && (
                                <p className="appointment-status-error">
                                    {statusError}
                                </p>
                            )}

                            {selectedAppointment.status === "BOOKED" && (
                                <div className="appointment-status-actions">
                                    <button
                                        className="status-confirm-btn"
                                        onClick={() => handleStatusUpdate("CONFIRMED")}
                                        disabled={updatingStatus}
                                    >
                                        Confirm Appointment
                                    </button>

                                    <button
                                        className="status-cancel-btn"
                                        onClick={() => handleStatusUpdate("CANCELLED")}
                                        disabled={updatingStatus}
                                    >
                                        Cancel Appointment
                                    </button>
                                </div>
                            )}

                            {selectedAppointment.status === "CONFIRMED" && (
                                <div className="appointment-status-actions">
                                    <button
                                        className="status-complete-btn"
                                        onClick={() => handleStatusUpdate("COMPLETED")}
                                        disabled={updatingStatus}
                                    >
                                        Mark as Completed
                                    </button>

                                    <button
                                        className="status-cancel-btn"
                                        onClick={() => handleStatusUpdate("CANCELLED")}
                                        disabled={updatingStatus}
                                    >
                                        Cancel Appointment
                                    </button>
                                </div>
                            )}

                            {(selectedAppointment.status === "COMPLETED" ||
                                selectedAppointment.status === "CANCELLED") && (
                                    <p className="appointment-status-locked">
                                        This appointment has a final status and cannot be changed.
                                    </p>
                                )}

                            {updatingStatus && (
                                <p className="appointment-status-message">
                                    Updating appointment status...
                                </p>
                            )}

                        </div>

                        <div className="appointment-modal-footer">
                            <button
                                onClick={() => setSelectedAppointment(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}


        </AdminLayout>
    );
};

export default AppointmentManagement;

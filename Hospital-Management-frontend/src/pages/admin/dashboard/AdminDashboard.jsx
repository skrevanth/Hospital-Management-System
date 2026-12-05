
import { useEffect, useState } from "react";

import api from "../../../services/api";
import AdminLayout from "../layout/AdminLayout";

import {
    Users,
    UserRound,
    Stethoscope,
    CalendarDays,
    Clock,
    CheckCircle,
    XCircle,
    RefreshCw,
    Activity,
    FileText
} from "lucide-react";

import "./AdminDashboard.css";

const AdminDashboard = () => {

    const [dashboard, setDashboard] = useState(null);
    const [doctorStats, setDoctorStats] = useState([]);
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [overviewResponse, doctorResponse, appointmentResponse] = await Promise.all([
                api.get("/admin/dashboard/overview"),
                api.get("/admin/dashboard/doctors/appointments"),
                api.get("/appointments/admin")
            ]);

            setDashboard(overviewResponse.data);
            setDoctorStats(doctorResponse.data || []);
            const sortedAppointments = [...(appointmentResponse.data || [])]
                .sort((a, b) => b.appointmentId - a.appointmentId)
                .slice(0, 5);

            setRecentAppointments(sortedAppointments);

        } catch (err) {
            console.error("Admin dashboard error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const statistics = [
        {
            title: "Total Users",
            value: dashboard?.totalUsers ?? 0,
            icon: Users,
            color: "blue"
        },
        {
            title: "Total Doctors",
            value: dashboard?.totalDoctors ?? 0,
            icon: Stethoscope,
            color: "purple"
        },
        {
            title: "Total Patients",
            value: dashboard?.totalPatients ?? 0,
            icon: UserRound,
            color: "green"
        },
        {
            title: "Total Appointments",
            value: dashboard?.totalAppointments ?? 0,
            icon: CalendarDays,
            color: "orange"
        },
        {
            title: "Total Prescriptions",
            value: dashboard?.totalPrescriptions ?? 0,
            icon: FileText,
            color: "blue"
        }

    ];

    const appointmentStats = [
        {
            title: "Booked",
            value: dashboard?.bookedAppointments ?? 0,
            icon: Clock,
            color: "orange"
        },
        {
            title: "Confirmed",
            value: dashboard?.confirmedAppointments ?? 0,
            icon: CheckCircle,
            color: "blue"
        },
        {
            title: "Completed",
            value: dashboard?.completedAppointments ?? 0,
            icon: CheckCircle,
            color: "green"
        },
        {
            title: "Cancelled",
            value: dashboard?.cancelledAppointments ?? 0,
            icon: XCircle,
            color: "red"
        }
    ];

    return (
        <AdminLayout
            title="Dashboard Overview"
            subtitle="Welcome back! Here's what's happening in your hospital."
            actions={
                <button
                    className="admin-refresh-btn"
                    onClick={fetchDashboardData}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            }
        >

            {loading ? (
                <div className="admin-loading">
                    <RefreshCw className="loading-icon" size={28} />
                    <p>Loading Admin Dashboard...</p>
                </div>
            ) : (
                <>
                    {error && (
                        <div className="admin-error">
                            <p>{error}</p>
                            <button onClick={fetchDashboardData}>
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* Hospital Overview */}

                    <section className="admin-section">
                        <div className="admin-section-heading">
                            <h2>Hospital Overview</h2>
                            <span>Overall statistics</span>
                        </div>

                        <div className="admin-stats-grid admin-overview-grid">
                            {statistics.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        className="admin-stat-card"
                                        key={item.title}
                                    >
                                        <div className={`admin-stat-icon ${item.color}`}>
                                            <Icon size={23} />
                                        </div>

                                        <div>
                                            <p>{item.title}</p>
                                            <h3>{item.value}</h3>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Appointment Statistics */}

                    <section className="admin-section">
                        <div className="admin-section-heading">
                            <h2>Appointment Statistics</h2>
                            <span>Appointment status summary</span>
                        </div>

                        <div className="admin-stats-grid admin-appointment-grid">
                            {appointmentStats.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        className="admin-stat-card"
                                        key={item.title}
                                    >
                                        <div className={`admin-stat-icon ${item.color}`}>
                                            <Icon size={23} />
                                        </div>

                                        <div>
                                            <p>{item.title} Appointments</p>
                                            <h3>{item.value}</h3>
                                        </div>
                                    </div>
                                );
                            })}
                            <div className="admin-stat-card">
                                <div className="admin-stat-icon purple">
                                    <CalendarDays size={23} />
                                </div>

                                <div>
                                    <p>Today's Appointments</p>
                                    <h3>{dashboard?.todayAppointments ?? 0}</h3>
                                </div>
                            </div>
                        </div>
                    </section>


                    {/* Doctor Appointment Statistics */}

                    <section className="admin-section admin-doctor-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Doctor Appointment Statistics</h2>
                                <span>Appointment performance by doctor</span>
                            </div>
                        </div>

                        <div className="admin-table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Doctor ID</th>
                                        <th>Doctor Name</th>
                                        <th>Specialization</th>
                                        <th>Total</th>
                                        <th>Booked</th>
                                        <th>Confirmed</th>
                                        <th>Completed</th>
                                        <th>Cancelled</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {doctorStats.length > 0 ? (
                                        doctorStats.map((doctor) => (
                                            <tr key={doctor.doctorId}>
                                                <td>#{doctor.doctorId}</td>
                                                <td className="admin-doctor-name">
                                                    {doctor.doctorName}
                                                </td>
                                                <td>{doctor.specialization}</td>
                                                <td>{doctor.totalAppointments}</td>
                                                <td>{doctor.bookedAppointments}</td>
                                                <td>{doctor.confirmedAppointments}</td>
                                                <td>{doctor.completedAppointments}</td>
                                                <td>{doctor.cancelledAppointments}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="admin-empty">
                                                No doctor statistics available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Recent Appointments */}

                    <section className="admin-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Recent Appointments</h2>
                                <span>Latest 5 created appointments</span>
                            </div>
                        </div>

                        <div className="admin-table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Appointment ID</th>
                                        <th>Patient Name</th>
                                        <th>Doctor Name</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentAppointments.length > 0 ? (
                                        recentAppointments.map((appointment) => (
                                            <tr key={appointment.appointmentId}>
                                                <td>#{appointment.appointmentId}</td>
                                                <td>{appointment.patientName}</td>
                                                <td>{appointment.doctorName}</td>
                                                <td>{appointment.appointmentDate}</td>
                                                <td>{appointment.appointmentTime}</td>
                                                <td>
                                                    <span className={`status-badge ${appointment.status?.toLowerCase()}`}>
                                                        {appointment.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="admin-empty">
                                                No recent appointments available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <footer className="admin-footer">
                        Hospital Management System
                    </footer>
                </>
            )}

        </AdminLayout>
    );
};

export default AdminDashboard;

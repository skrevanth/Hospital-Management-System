
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    CalendarDays,
    Users,
    UserRound,
    Bell,
    LogOut,
    Menu,
    X,
    Clock,
    CheckCircle,
    XCircle,
    Stethoscope,
    ArrowLeft
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import doctorService from "../../services/doctorService";
import api from "../../services/api";
import "./DoctorDashboard.css";

const DoctorDashboard = () => {

    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [doctorId, setDoctorId] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const id = await doctorService.getDoctorId();

            setDoctorId(id);

            const data = await doctorService.getDashboard(id);

            setDashboard(data);

            try {
                const response = await api.get(
                    `/notifications/doctor/${id}/unread`
                );

                setUnreadNotificationCount(response.data.length);
            } catch (notificationError) {
                console.error(
                    "Unable to fetch unread notifications:",
                    notificationError
                );
                setUnreadNotificationCount(0);
            }

        } catch (err) {
            console.error("Doctor Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your dashboard. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // Automatically refresh unread notification count every 30 seconds
    useEffect(() => {
        if (!doctorId) return;

        const fetchUnreadCount = async () => {
            try {
                const response = await api.get(
                    `/notifications/doctor/${doctorId}/unread`
                );

                setUnreadNotificationCount(response.data.length);
            } catch (error) {
                console.error(
                    "Unable to refresh notification count:",
                    error
                );
            }
        };

        const intervalId = setInterval(fetchUnreadCount, 30000);

        return () => clearInterval(intervalId);
    }, [doctorId]);

    const statCards = dashboard
        ? [
            {
                title: "Total Appointments",
                value: dashboard.totalAppointments,
                icon: CalendarDays,
                color: "blue"
            },
            {
                title: "Booked",
                value: dashboard.bookedAppointments,
                icon: Clock,
                color: "orange"
            },
            {
                title: "Confirmed",
                value: dashboard.confirmedAppointments,
                icon: CheckCircle,
                color: "green"
            },
            {
                title: "Completed",
                value: dashboard.completedAppointments,
                icon: CalendarDays,
                color: "purple"
            },
            {
                title: "Cancelled",
                value: dashboard.cancelledAppointments,
                icon: XCircle,
                color: "red"
            }
        ]
        : [];

    if (loading) {
        return (
            <div className="doctor-loading">
                <div className="doctor-loader"></div>
                <p>Loading Doctor Dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="doctor-error">
                <h2>Something went wrong</h2>
                <p>{error}</p>

                <button onClick={fetchDashboard}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="doctor-layout">

            {/* Sidebar */}
            <aside className={`doctor-sidebar ${sidebarOpen ? "open" : ""}`}>

                <div className="doctor-sidebar-brand">

                    <div className="doctor-brand-icon">
                        <Stethoscope size={24} />
                    </div>

                    <span>HealthCare</span>

                    <button
                        className="doctor-sidebar-close"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={20} />
                    </button>

                </div>

                <div className="doctor-sidebar-section">

                    <p className="doctor-sidebar-heading">MENU</p>

                    <Link
                        to="/doctor/dashboard"
                        className={`doctor-sidebar-link ${location.pathname === "/doctor/dashboard"
                            ? "active"
                            : ""
                            }`}
                        onClick={() => setSidebarOpen(false)}
                    >
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </Link>

                    <Link
                        to="/doctor/appointments"
                        className={`doctor-sidebar-link ${location.pathname.startsWith("/doctor/appointments")
                            ? "active"
                            : ""
                            }`}
                        onClick={() => setSidebarOpen(false)}
                    >
                        <CalendarDays size={19} />
                        <span>Appointments</span>
                    </Link>

                    <Link
                        to="/doctor/patients"
                        className="doctor-sidebar-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <Users size={19} />
                        <span>My Patients</span>
                    </Link>

                    <p className="doctor-sidebar-heading doctor-sidebar-spaced">
                        ACCOUNT
                    </p>

                    <Link
                        to="/doctor/profile"
                        className="doctor-sidebar-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <UserRound size={19} />
                        <span>My Profile</span>
                    </Link>

                    <Link
                        to="/doctor/availability"
                        className="doctor-sidebar-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <Clock size={19} />
                        <span>Availability</span>
                    </Link>

                </div>

                <button
                    className="doctor-sidebar-logout"
                    onClick={logout}
                >
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>

            </aside>

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="doctor-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main content */}
            <main className="doctor-main">

                {/* Topbar */}
                <header className="doctor-topbar">

                    <div className="doctor-topbar-left">

                        <button
                            className="doctor-menu-button"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <h2>Doctor Dashboard</h2>
                            <p>Manage your appointments and patients</p>
                        </div>

                    </div>

                    <div className="doctor-topbar-right">

                        {/* Notification Bell */}
                        <button
                            className="doctor-notification-button"
                            aria-label={`${unreadNotificationCount} unread notifications`}
                            onClick={() => navigate("/doctor/notifications")}
                        >
                            <Bell size={20} />

                            {unreadNotificationCount > 0 && (
                                <span className="doctor-notification-count-badge">
                                    {unreadNotificationCount > 99
                                        ? "99+"
                                        : unreadNotificationCount}
                                </span>
                            )}
                        </button>

                        <div className="doctor-avatar">
                            {dashboard?.doctorName?.charAt(0)?.toUpperCase() || "D"}
                        </div>

                        <div className="doctor-user-info">
                            <strong>Dr. {dashboard?.doctorName}</strong>
                            <span>Doctor</span>
                        </div>

                    </div>

                </header>

                {/* Dashboard content */}
                <div className="doctor-dashboard-content">

                    {/* Welcome section */}
                    <section className="doctor-welcome-section">

                        <div>
                            <h1>
                                Welcome back, Dr. {dashboard?.doctorName}!
                            </h1>

                            <p>
                                Here's an overview of your appointments and activity.
                            </p>
                        </div>



                    </section>

                    {/* Statistics */}
                    <section className="doctor-stats-grid">

                        {statCards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <div
                                    className="doctor-stat-card"
                                    key={card.title}
                                >
                                    <div className={`doctor-stat-icon ${card.color}`}>
                                        <Icon size={23} />
                                    </div>

                                    <div className="doctor-stat-details">
                                        <p>{card.title}</p>
                                        <h2>{card.value ?? 0}</h2>
                                    </div>
                                </div>
                            );
                        })}

                    </section>

                    {/* Doctor Information */}
                    <section className="doctor-information-section">

                        <div className="doctor-section-header">
                            <h2>Doctor Information</h2>
                        </div>

                        <div className="doctor-information-row">
                            <span>Doctor ID</span>
                            <strong>{doctorId}</strong>
                        </div>

                        <div className="doctor-information-row">
                            <span>Name</span>
                            <strong>Dr. {dashboard?.doctorName}</strong>
                        </div>

                        <div className="doctor-information-row">
                            <span>Specialization</span>
                            <strong>{dashboard?.specialization}</strong>
                        </div>

                    </section>

                    {/* Refresh */}
                    <button
                        className="doctor-refresh-button"
                        onClick={fetchDashboard}
                    >
                        ↻ Refresh Dashboard
                    </button>

                </div>

            </main>

        </div>
    );
};

export default DoctorDashboard;

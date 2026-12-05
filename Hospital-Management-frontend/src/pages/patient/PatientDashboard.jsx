
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    CalendarDays,
    CalendarPlus,
    FileText,
    ClipboardList,
    UserRound,
    Bell,
    LogOut,
    Menu,
    X,
    Clock,
    CheckCircle,
    XCircle,
    Stethoscope,
    Pill,
    ArrowLeft
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./PatientDashboard.css";
import MyAppointments from "./appointments/MyAppointments";

const PatientDashboard = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [patientId, setPatientId] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

    // Fetch dashboard data
    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const idResponse = await api.get(
                    "/patient/dashboard/me/patient-id"
                );

                const id = idResponse.data;
                setPatientId(id);

                // Fetch unread notification count
                try {
                    const notificationResponse = await api.get(
                        `/notifications/patient/${id}/unread`
                    );

                    setUnreadNotificationCount(notificationResponse.data.length);
                } catch (notificationError) {
                    console.error(
                        "Unable to fetch unread notifications:",
                        notificationError
                    );
                    setUnreadNotificationCount(0);
                }

                const [dashboardResponse, appointmentsResponse] =
                    await Promise.all([
                        api.get(`/patient/dashboard/${id}`),
                        api.get(`/patient/dashboard/${id}/appointments`)
                    ]);

                setDashboard(dashboardResponse.data);
                setAppointments(appointmentsResponse.data);

            } catch (err) {
                console.error("Patient dashboard error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your dashboard. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    // Automatically refresh unread notification count every 30 seconds
    useEffect(() => {
        if (!patientId) return;

        const fetchUnreadCount = async () => {
            try {
                const response = await api.get(
                    `/notifications/patient/${patientId}/unread`
                );

                setUnreadNotificationCount(response.data.length);
            } catch (error) {
                console.error("Unable to refresh notification count:", error);
            }
        };

        const intervalId = setInterval(fetchUnreadCount, 30000);

        return () => clearInterval(intervalId);
    }, [patientId]);

    // Refresh dashboard data after an appointment change
    const refreshDashboard = async () => {
        if (!patientId) return;

        const [dashboardResponse, appointmentsResponse] =
            await Promise.all([
                api.get(`/patient/dashboard/${patientId}`),
                api.get(`/patient/dashboard/${patientId}/appointments`)
            ]);

        setDashboard(dashboardResponse.data);
        setAppointments(appointmentsResponse.data);
    };

    // Dashboard statistics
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
                icon: ClipboardList,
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

    // Loading screen
    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loader"></div>
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    // Error screen
    if (error) {
        return (
            <div className="dashboard-error">
                <h2>Something went wrong</h2>
                <p>{error}</p>

                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="patient-layout">

            {/* Sidebar */}
            <aside className={`patient-sidebar ${sidebarOpen ? "open" : ""}`}>

                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <Stethoscope size={24} />
                    </div>

                    <span>HealthCare</span>

                    <button
                        className="sidebar-close"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-section">

                    <p className="sidebar-heading">MENU</p>

                    <a
                        href="#dashboard"
                        className="sidebar-link active"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <LayoutDashboard size={19} />
                        <span>Dashboard</span>
                    </a>

                    <a
                        href="/patient/book-appointment"
                        className="sidebar-link"
                        onClick={(e) => {
                            e.preventDefault();
                            setSidebarOpen(false);
                            navigate("/patient/book-appointment");
                        }}
                    >
                        <CalendarPlus size={19} />
                        <span>Book Appointment</span>
                    </a>

                    <p className="sidebar-heading sidebar-heading-spaced">
                        ACCOUNT
                    </p>

                    <Link
                        to="/patient/medical-records"
                        className="sidebar-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <FileText size={19} />
                        <span>Medical Records</span>
                    </Link>

                    <Link
                        to="/patient/medical-history"
                        className="sidebar-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <ClipboardList size={19} />
                        <span>Medical History</span>
                    </Link>

                    <Link
                        to="/patient/prescriptions"
                        className="sidebar-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <Pill size={19} />
                        <span>Prescriptions</span>
                    </Link>

                    <a
                        href="/patient/profile"
                        className="sidebar-link"
                        onClick={(e) => {
                            e.preventDefault();
                            setSidebarOpen(false);
                            navigate("/patient/profile");
                        }}
                    >
                        <UserRound size={19} />
                        <span>My Profile</span>
                    </a>

                </div>

                <button className="sidebar-logout" onClick={logout}>
                    <LogOut size={19} />
                    <span>Logout</span>
                </button>

            </aside>

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main content */}
            <main className="patient-main">

                {/* Top navigation */}
                <header className="patient-topbar">

                    <div className="topbar-left">

                        <button
                            className="menu-button"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <h2>Patient Dashboard</h2>
                            <p>Manage your healthcare in one place</p>
                        </div>

                    </div>

                    <div className="topbar-right">

                        <button
                            className="notification-button"
                            aria-label={`${unreadNotificationCount} unread notifications`}
                            onClick={() => navigate("/patient/notifications")}
                        >
                            <Bell size={20} />

                            {unreadNotificationCount > 0 && (
                                <span className="notification-count-badge">
                                    {unreadNotificationCount > 99
                                        ? "99+"
                                        : unreadNotificationCount}
                                </span>
                            )}
                        </button>

                        <div className="patient-avatar">
                            {dashboard?.patientName?.charAt(0)?.toUpperCase() || "P"}
                        </div>

                        <div className="patient-user-info">
                            <strong>{dashboard?.patientName}</strong>
                            <span>Patient</span>
                        </div>

                    </div>

                </header>

                <div className="dashboard-content" id="dashboard">

                    {/* Welcome section */}
                    <section className="welcome-section">

                        <div>
                            <h1>
                                Welcome back, {dashboard?.patientName}!
                            </h1>

                            <p>
                                Here's an overview of your healthcare activity.
                            </p>
                        </div>

                        {/* Back to Home Button */}
                        <button
                            type="button"
                            className="patient-home-button"
                            onClick={() => navigate("/")}
                        >
                            <ArrowLeft size={18} />
                            Back
                        </button>

                    </section>

                    {/* Statistics */}
                    <section className="stats-grid">

                        {statCards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <div className="stat-card" key={card.title}>

                                    <div className={`stat-icon ${card.color}`}>
                                        <Icon size={23} />
                                    </div>

                                    <div className="stat-details">
                                        <p>{card.title}</p>
                                        <h2>{card.value ?? 0}</h2>
                                    </div>

                                </div>
                            );
                        })}

                    </section>

                    {/* My Appointments component */}
                    <MyAppointments
                        appointments={appointments}
                        patientId={patientId}
                        setAppointments={setAppointments}
                        refreshDashboard={refreshDashboard}
                    />

                </div>

            </main>

        </div>
    );
};

export default PatientDashboard;

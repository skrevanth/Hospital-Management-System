
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
    HeartPulse,
    CalendarCheck,
    UserRound,
    Stethoscope,
    ShieldCheck,
    Clock,
    FileText,
    Bell,
    LayoutDashboard,
    ChevronDown,
    LogOut
} from "lucide-react";
import api from "../../services/api";
import "./Home.css";

const Home = () => {
    const { isAuthenticated, role, logout } = useAuth();

    const [patientName, setPatientName] = useState("");
    const [dropdownOpen, setDropdownOpen] = useState(false);

    // Keep Admin and Doctor dashboard behavior unchanged.
    if (isAuthenticated && role === "ADMIN") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    if (isAuthenticated && role === "DOCTOR") {
        return <Navigate to="/doctor/dashboard" replace />;
    }

    // Patients stay on the Home page.
    const isPatient = isAuthenticated && role === "PATIENT";

    // Fetch logged-in patient's profile and name.
    useEffect(() => {
        if (!isPatient) {
            setPatientName("");
            return;
        }

        const fetchPatientProfile = async () => {
            try {
                const response = await api.get("/patients/profile");
                setPatientName(response.data.name || "Patient");
            } catch (error) {
                console.error("Unable to fetch patient profile:", error);
                setPatientName("Patient");
            }
        };

        fetchPatientProfile();
    }, [isPatient]);

    const handleLogout = () => {
        setDropdownOpen(false);
        logout();
    };

    const services = [
        {
            title: "Online Appointments",
            description: "Book and manage doctor appointments easily.",
            icon: CalendarCheck,
            path: "/patient/book-appointment"
        },
        {
            title: "Patient Profile",
            description: "View and update your personal health details.",
            icon: UserRound,
            path: "/patient/profile"
        },
        {
            title: "Medical Records",
            description: "Access your medical reports and records.",
            icon: Stethoscope,
            path: "/patient/medical-records"
        },
        {
            title: "Medical History",
            description: "View your previous medical history.",
            icon: Clock,
            path: "/patient/medical-history"
        },
        {
            title: "Prescriptions",
            description: "View your doctor prescriptions and medicines.",
            icon: FileText,
            path: "/patient/prescriptions"
        },
        {
            title: "Notifications",
            description: "Check your appointment and health notifications.",
            icon: Bell,
            path: "/patient/notifications"
        },
        {
            title: "Patient Dashboard",
            description: "View your healthcare activity and overview.",
            icon: LayoutDashboard,
            path: "/patient/dashboard"
        }
    ];

    return (
        <div className="home-page">

            <nav className="home-navbar">

                <Link to="/" className="home-brand">
                    <HeartPulse size={30} />
                    <span>HealthCare</span>
                </Link>

                <div className="home-nav-links">
                    <a href="#home">Home</a>
                    <a href="#services">Services</a>
                    <a href="#about">About</a>

                    {isPatient ? (
                        <div className="home-profile-dropdown">

                            <button
                                type="button"
                                className="home-profile-dropdown-button"
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                            >
                                <UserRound size={19} />

                                <span>{patientName || "Patient"}</span>

                                <ChevronDown
                                    size={17}
                                    className={dropdownOpen ? "dropdown-arrow-open" : ""}
                                />
                            </button>

                            {dropdownOpen && (
                                <div className="home-profile-dropdown-menu">

                                    <Link
                                        to="/patient/profile"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <UserRound size={17} />
                                        <span>Profile</span>
                                    </Link>

                                    <Link
                                        to="/patient/dashboard"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <LayoutDashboard size={17} />
                                        <span>Dashboard</span>
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                    >
                                        <LogOut size={17} />
                                        <span>Logout</span>
                                    </button>

                                </div>
                            )}

                        </div>
                    ) : (
                        <>
                            <Link to="/login" className="home-login-btn">
                                Login
                            </Link>

                            <Link to="/register" className="home-register-btn">
                                Register
                            </Link>
                        </>
                    )}
                </div>

            </nav>

            <section className="home-hero" id="home">

                <div className="home-hero-content">

                    <span className="home-tagline">
                        YOUR HEALTH, OUR PRIORITY
                    </span>

                    <h1>
                        Quality Healthcare
                        <span> Made Simple</span>
                    </h1>

                    <p>
                        Manage your healthcare journey with ease.
                        Book appointments, connect with doctors,
                        and access your medical information in one place.
                    </p>

                    <div className="home-hero-actions">

                        <Link
                            to={isPatient
                                ? "/patient/book-appointment"
                                : "/login"}
                            className="home-primary-btn"
                        >
                            Book an Appointment
                        </Link>

                        {!isPatient && (
                            <Link
                                to="/register"
                                className="home-secondary-btn"
                            >
                                Create Account
                            </Link>
                        )}

                    </div>

                </div>

                <div className="home-hero-image">

                    <div className="home-image-icon">
                        <HeartPulse size={100} />
                    </div>

                    <div className="home-floating-card">
                        <ShieldCheck size={24} />

                        <div>
                            <strong>Trusted Healthcare</strong>
                            <span>Care you can count on</span>
                        </div>
                    </div>

                </div>

            </section>

            <section className="home-services" id="services">

                <div className="home-section-heading">

                    <span>OUR SERVICES</span>

                    <h2>Healthcare at Your Fingertips</h2>

                    <p>
                        Everything you need to manage your health.
                    </p>

                </div>

                <div className="home-service-grid">

                    {services
                        .filter((service) => isPatient || service.path !== "/patient/dashboard")
                        .map((service) => {
                            const Icon = service.icon;

                            return (
                                <Link
                                    to={isPatient ? service.path : "/login"}
                                    className="home-service-card"
                                    key={service.title}
                                    style={{
                                        textDecoration: "none",
                                        color: "inherit",
                                        display: "block"
                                    }}
                                >
                                    <Icon size={34} />

                                    <h3>{service.title}</h3>

                                    <p>{service.description}</p>
                                </Link>
                            );
                        })}

                    {!isPatient && (
                        <div className="home-service-card">
                            <Stethoscope size={34} />
                            <h3>Doctor Consultation</h3>
                            <p>
                                Connect with qualified doctors and specialists.
                            </p>
                        </div>
                    )}

                </div>

            </section>

            <section className="home-about" id="about">

                <div>
                    <span>ABOUT HEALTHCARE</span>

                    <h2>Making Healthcare Easier for Everyone</h2>

                    <p>
                        Our Hospital Management System brings patients,
                        doctors, and administrators together through
                        one convenient platform.
                    </p>
                </div>

                {!isPatient && (
                    <Link to="/register" className="home-primary-btn">
                        Get Started
                    </Link>
                )}

            </section>

            <footer className="home-footer">
                <p>
                    © {new Date().getFullYear()} HealthCare. All rights reserved.
                </p>
            </footer>

        </div>
    );
};

export default Home;

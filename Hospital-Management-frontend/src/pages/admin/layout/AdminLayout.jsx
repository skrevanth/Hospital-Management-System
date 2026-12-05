
import { NavLink } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

import {
    LayoutDashboard,
    Stethoscope,
    Users,
    UserRound,
    CalendarDays,
    LogOut,
    Activity,
    Menu,
    X
} from "lucide-react";

import { useState } from "react";
import "./AdminLayout.css";

const AdminLayout = ({ children, title, subtitle, actions }) => {
    const { logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    const navigation = [
        { title: "Dashboard Overview", path: "/admin/dashboard", icon: LayoutDashboard },
        { title: "Doctor Management", path: "/admin/doctors", icon: Stethoscope },
        { title: "Patient Management", path: "/admin/patients", icon: Users },
        { title: "User Management", path: "/admin/users", icon: UserRound },
        { title: "Appointment Management", path: "/admin/appointments", icon: CalendarDays }
    ];

    return (
        <div className="admin-layout">

            {menuOpen && (
                <div
                    className="admin-sidebar-overlay"
                    onClick={() => setMenuOpen(false)}
                />
            )}

            <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>

                <div className="admin-brand">
                    <div className="admin-brand-icon">
                        <Activity size={25} />
                    </div>

                    <div>
                        <h2>HealthCare</h2>
                        <span>Hospital Management</span>
                    </div>

                    <button
                        className="admin-mobile-close"
                        onClick={() => setMenuOpen(false)}
                    >
                        <X size={22} />
                    </button>
                </div>

                <div className="admin-sidebar-label">
                    MAIN MENU
                </div>

                <nav className="admin-navigation">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end
                                className={({ isActive }) =>
                                    `admin-nav-item ${isActive ? "active" : ""}`
                                }
                                onClick={() => setMenuOpen(false)}
                            >
                                <Icon size={19} />
                                <span>{item.title}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="admin-sidebar-bottom">

                    <div className="admin-user-info">
                        <div className="admin-avatar">A</div>

                        <div>
                            <h4>Administrator</h4>
                            <span>Admin Account</span>
                        </div>
                    </div>

                    <button
                        className="admin-logout"
                        onClick={logout}
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>

                </div>

            </aside>

            <main className="admin-main">

                <header className="admin-header">

                    <div className="admin-header-title">
                        <button
                            className="admin-mobile-menu"
                            onClick={() => setMenuOpen(true)}
                        >
                            <Menu size={23} />
                        </button>

                        <div>
                            <h1>{title}</h1>
                            <p>{subtitle}</p>
                        </div>
                    </div>

                    <div className="admin-header-actions">
                        {actions}
                    </div>

                </header>

                <div className="admin-page-content">
                    {children}
                </div>

            </main>

        </div>
    );
};

export default AdminLayout;

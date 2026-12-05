
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Bell,
    Check,
    CheckCheck,
    CalendarDays,
    Pill,
    Info,
    AlertCircle,
    RefreshCw
} from "lucide-react";

import api from "../../../services/api";
import "./Notifications.css";

const Notifications = () => {
    const navigate = useNavigate();

    const [patientId, setPatientId] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const idResponse = await api.get(
                "/patient/dashboard/me/patient-id"
            );

            const id = idResponse.data;
            setPatientId(id);

            const response = await api.get(
                `/notifications/patient/${id}`
            );

            setNotifications(response.data || []);

        } catch (err) {
            console.error("Notification error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load notifications. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            const response = await api.put(
                `/notifications/${notificationId}/read`
            );

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.notificationId === notificationId
                        ? response.data
                        : notification
                )
            );

        } catch (err) {
            console.error("Mark notification as read error:", err);
            alert("Unable to mark notification as read.");
        }
    };

    const filteredNotifications = notifications.filter((notification) => {
        if (filter === "READ") {
            return notification.readStatus === true;
        }

        if (filter === "UNREAD") {
            return notification.readStatus === false;
        }

        return true;
    });

    const unreadCount = notifications.filter(
        (notification) => !notification.readStatus
    ).length;

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const getNotificationIcon = (type) => {
        const value = (type || "").toUpperCase();

        if (value.includes("APPOINTMENT")) {
            return <CalendarDays size={22} />;
        }

        if (value.includes("PRESCRIPTION")) {
            return <Pill size={22} />;
        }

        if (value.includes("ALERT")) {
            return <AlertCircle size={22} />;
        }

        return <Info size={22} />;
    };

    return (
        <div className="notifications-page">

            <div className="notifications-container">

                {/* Header */}
                <header className="notifications-header">

                    <button
                        className="notifications-back-btn"
                        onClick={() => navigate("/patient/")}
                    >
                        <ArrowLeft size={19} />
                        Back
                    </button>

                    <div className="notifications-title">
                        <div className="notifications-title-icon">
                            <Bell size={25} />
                        </div>

                        <div>
                            <h1>Notifications</h1>
                            <p>Stay updated with your healthcare activity</p>
                        </div>
                    </div>

                </header>

                {/* Summary */}
                <section className="notification-summary">

                    <div className="notification-summary-card">
                        <div className="notification-summary-icon total">
                            <Bell size={22} />
                        </div>

                        <div>
                            <p>Total Notifications</p>
                            <h2>{notifications.length}</h2>
                        </div>
                    </div>

                    <div className="notification-summary-card">
                        <div className="notification-summary-icon unread">
                            <CheckCheck size={22} />
                        </div>

                        <div>
                            <p>Unread Notifications</p>
                            <h2>{unreadCount}</h2>
                        </div>
                    </div>

                </section>

                {/* Notification list */}
                <section className="notifications-content">

                    <div className="notifications-section-header">

                        <div>
                            <h2>Recent Notifications</h2>
                            <p>Your latest updates and alerts</p>
                        </div>

                        <button
                            className="notification-refresh-btn"
                            onClick={fetchNotifications}
                            disabled={loading}
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>

                    </div>

                    {/* Filters */}
                    <div className="notification-filters">

                        <button
                            className={filter === "ALL" ? "active" : ""}
                            onClick={() => setFilter("ALL")}
                        >
                            All ({notifications.length})
                        </button>

                        <button
                            className={filter === "UNREAD" ? "active" : ""}
                            onClick={() => setFilter("UNREAD")}
                        >
                            Unread ({unreadCount})
                        </button>

                        <button
                            className={filter === "READ" ? "active" : ""}
                            onClick={() => setFilter("READ")}
                        >
                            Read ({notifications.length - unreadCount})
                        </button>

                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="notifications-loading">
                            <div className="notifications-loader"></div>
                            <p>Loading notifications...</p>
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="notifications-error">
                            <AlertCircle size={22} />
                            <p>{error}</p>

                            <button onClick={fetchNotifications}>
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* Empty */}
                    {!loading && !error && filteredNotifications.length === 0 && (
                        <div className="notifications-empty">
                            <Bell size={42} />
                            <h3>No notifications found</h3>
                            <p>
                                {filter === "ALL"
                                    ? "You don't have any notifications yet."
                                    : `You don't have any ${filter.toLowerCase()} notifications.`}
                            </p>
                        </div>
                    )}

                    {/* Notification cards */}
                    {!loading && !error && filteredNotifications.length > 0 && (
                        <div className="notification-list">

                            {filteredNotifications.map((notification) => (
                                <article
                                    className={`notification-card ${notification.readStatus ? "read" : "unread"
                                        }`}
                                    key={notification.notificationId}
                                >

                                    <div className="notification-card-icon">
                                        {getNotificationIcon(
                                            notification.notificationType
                                        )}
                                    </div>

                                    <div className="notification-card-content">

                                        <div className="notification-card-heading">
                                            <h3>{notification.title}</h3>

                                            {!notification.readStatus && (
                                                <span className="unread-badge">
                                                    New
                                                </span>
                                            )}
                                        </div>

                                        <p className="notification-message">
                                            {notification.message}
                                        </p>

                                        <span className="notification-date">
                                            <CalendarDays size={14} />
                                            {formatDate(notification.createdAt)}
                                        </span>

                                    </div>

                                    {!notification.readStatus && (
                                        <button
                                            className="mark-read-btn"
                                            onClick={() =>
                                                markAsRead(notification.notificationId)
                                            }
                                            title="Mark as read"
                                        >
                                            <Check size={17} />
                                            Mark as read
                                        </button>
                                    )}

                                </article>
                            ))}

                        </div>
                    )}

                </section>

            </div>

        </div>
    );
};

export default Notifications;

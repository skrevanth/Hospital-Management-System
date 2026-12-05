
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Bell,
    CheckCheck,
    Check,
    Clock,
    RefreshCw
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import doctorService from "../../services/doctorService";
import api from "../../services/api";

import "./DoctorNotifications.css";

const DoctorNotifications = () => {

    const navigate = useNavigate();
    const { userId } = useAuth();

    const [doctorId, setDoctorId] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [filter, setFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchNotifications = async (id) => {
        try {
            setError("");

            const response = await api.get(
                `/notifications/doctor/${id}`
            );

            setNotifications(response.data || []);

        } catch (err) {
            console.error("Error fetching notifications:", err);
            setError("Unable to load notifications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadNotifications = async () => {
            try {
                const id = await doctorService.getDoctorId();

                setDoctorId(id);
                await fetchNotifications(id);

            } catch (err) {
                console.error(err);
                setError("Unable to identify doctor.");
                setLoading(false);
            }
        };

        loadNotifications();
    }, []);

    const markAsRead = async (notificationId) => {
        try {
            await api.put(
                `/notifications/${notificationId}/read`
            );

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.notificationId === notificationId
                        ? { ...notification, readStatus: true }
                        : notification
                )
            );

        } catch (err) {
            console.error("Error marking notification as read:", err);
            setError("Unable to mark notification as read.");
        }
    };

    const markAllAsRead = async () => {
        const unreadNotifications = notifications.filter(
            (notification) => !notification.readStatus
        );

        for (const notification of unreadNotifications) {
            try {
                await api.put(
                    `/notifications/${notification.notificationId}/read`
                );
            } catch (err) {
                console.error(err);
            }
        }

        if (doctorId) {
            await fetchNotifications(doctorId);
        }
    };

    const filteredNotifications = notifications.filter((notification) => {
        if (filter === "UNREAD") {
            return !notification.readStatus;
        }

        if (filter === "READ") {
            return notification.readStatus;
        }

        return true;
    });

    const unreadCount = notifications.filter(
        (notification) => !notification.readStatus
    ).length;

    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="doctor-notifications-page">

            <header className="doctor-notifications-header">

                <button
                    className="doctor-notifications-back"
                    onClick={() => navigate("/doctor/dashboard")}
                >
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>

                <button
                    className="doctor-notifications-refresh"
                    onClick={() => doctorId && fetchNotifications(doctorId)}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

            </header>

            <main className="doctor-notifications-container">

                <div className="doctor-notifications-title">

                    <div className="doctor-notifications-title-icon">
                        <Bell size={25} />
                    </div>

                    <div>
                        <h2>Notifications</h2>
                        <p>Stay updated with your latest notifications</p>
                    </div>

                </div>

                <div className="doctor-notifications-summary">

                    <div>
                        <span>Total Notifications</span>
                        <h3>{notifications.length}</h3>
                    </div>

                    <div>
                        <span>Unread Notifications</span>
                        <h3>{unreadCount}</h3>
                    </div>

                    <button
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                    >
                        <CheckCheck size={17} />
                        Mark All as Read
                    </button>

                </div>

                <div className="doctor-notifications-filter">

                    {["ALL", "UNREAD", "READ"].map((item) => (
                        <button
                            key={item}
                            className={filter === item ? "active" : ""}
                            onClick={() => setFilter(item)}
                        >
                            {item.charAt(0) + item.slice(1).toLowerCase()}
                            {item === "UNREAD" && ` (${unreadCount})`}
                        </button>
                    ))}

                </div>

                {loading ? (

                    <div className="doctor-notifications-empty">
                        Loading notifications...
                    </div>

                ) : error ? (

                    <div className="doctor-notifications-error">
                        {error}
                    </div>

                ) : filteredNotifications.length === 0 ? (

                    <div className="doctor-notifications-empty">
                        <Bell size={35} />
                        <h3>No notifications found</h3>
                        <p>You are all caught up!</p>
                    </div>

                ) : (

                    <div className="doctor-notifications-list">

                        {filteredNotifications.map((notification) => (

                            <div
                                className={`doctor-notification-card ${!notification.readStatus ? "unread" : ""
                                    }`}
                                key={notification.notificationId}
                            >

                                <div className="doctor-notification-icon">
                                    <Bell size={20} />
                                </div>

                                <div className="doctor-notification-content">

                                    <div className="doctor-notification-heading">

                                        <h3>{notification.title}</h3>

                                        {!notification.readStatus && (
                                            <span className="doctor-unread-label">
                                                New
                                            </span>
                                        )}

                                    </div>

                                    <p>{notification.message}</p>

                                    <div className="doctor-notification-meta">

                                        <span>
                                            <Clock size={14} />
                                            {formatDate(notification.createdAt)}
                                        </span>

                                        {notification.notificationType && (
                                            <span>
                                                {notification.notificationType}
                                            </span>
                                        )}

                                    </div>

                                </div>

                                {!notification.readStatus && (

                                    <button
                                        className="doctor-mark-read"
                                        onClick={() =>
                                            markAsRead(notification.notificationId)
                                        }
                                        title="Mark as read"
                                    >
                                        <Check size={18} />
                                    </button>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </main>

        </div>
    );
};

export default DoctorNotifications;

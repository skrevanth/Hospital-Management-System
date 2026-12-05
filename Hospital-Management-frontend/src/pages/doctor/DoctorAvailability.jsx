
import { useEffect, useState } from "react";
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    Plus,
    RefreshCw,
    CheckCircle,
    XCircle,
    Stethoscope,
    Pencil
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import doctorService from "../../services/doctorService";
import api from "../../services/api";
import "./DoctorAvailability.css";

const DAYS = [
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY"
];

const INITIAL_FORM = {
    dayOfWeek: "",
    startTime: "09:00",
    endTime: "17:00",
    slotDuration: 30,
    available: true
};

const DoctorAvailability = () => {
    const navigate = useNavigate();

    const [doctorId, setDoctorId] = useState(null);
    const [availabilityList, setAvailabilityList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchAvailability = async (id) => {
        try {
            setLoading(true);

            const response = await api.get(
                `/doctor-availability/doctor/${id}`
            );

            setAvailabilityList(response.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load availability."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const id = await doctorService.getDoctorId();
                setDoctorId(id);
                await fetchAvailability(id);
            } catch (err) {
                setError("Unable to identify doctor.");
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const resetForm = () => {
        setFormData(INITIAL_FORM);
        setEditingId(null);
        setShowForm(false);
    };

    const handleAddClick = () => {
        setError("");
        setSuccess("");
        setFormData(INITIAL_FORM);
        setEditingId(null);
        setShowForm(true);
    };

    const handleEditClick = (item) => {
        setError("");
        setSuccess("");

        setEditingId(item.availabilityId);

        setFormData({
            dayOfWeek: item.dayOfWeek,
            startTime: item.startTime.substring(0, 5),
            endTime: item.endTime.substring(0, 5),
            slotDuration: item.slotDuration,
            available: item.available
        });

        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.dayOfWeek) {
            setError("Please select a day.");
            return;
        }

        if (formData.startTime >= formData.endTime) {
            setError("End time must be after start time.");
            return;
        }

        if (Number(formData.slotDuration) <= 0) {
            setError("Slot duration must be greater than zero.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                doctorId: Number(doctorId),
                dayOfWeek: formData.dayOfWeek,
                startTime: formData.startTime,
                endTime: formData.endTime,
                slotDuration: Number(formData.slotDuration),
                available: formData.available
            };

            if (editingId) {
                await api.put(
                    `/doctor-availability/${editingId}`,
                    payload
                );

                setSuccess("Availability updated successfully.");
            } else {
                await api.post("/doctor-availability", payload);

                setSuccess("Availability added successfully.");
            }

            resetForm();

            await fetchAvailability(doctorId);

        } catch (err) {
            setError(
                err.response?.data?.reason ||
                err.response?.data?.message ||
                (err.response?.status === 409
                    ? "Availability already exists for this day."
                    : editingId
                        ? "Failed to update availability."
                        : "Failed to add availability.")
            );
        } finally {
            setSaving(false);
        }
    };

    const getDayName = (day) => {
        return day.charAt(0) + day.slice(1).toLowerCase();
    };

    const formatTime = (time) => {
        if (!time) return "--";

        const [hours, minutes] = time.split(":");
        const date = new Date();

        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const sortedAvailability = [...availabilityList].sort(
        (a, b) => DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek)
    );

    const existingDays = availabilityList
        .filter((item) => item.availabilityId !== editingId)
        .map((item) => item.dayOfWeek);

    const availableCount = availabilityList.filter(
        (item) => item.available
    ).length;

    const unavailableCount = availabilityList.length - availableCount;

    return (
        <div className="doctor-availability-page">

            <div className="availability-header">

                <button
                    className="availability-back-btn"
                    onClick={() => navigate("/doctor/dashboard")}
                >
                    <ArrowLeft size={18} />
                    Dashboard
                </button>

                <div className="availability-title">
                    <h1>My Availability</h1>
                    <p>Manage your weekly consultation schedule</p>
                </div>

                <button
                    className="availability-add-btn"
                    onClick={handleAddClick}
                >
                    <Plus size={18} />
                    Add Availability
                </button>

            </div>

            {error && (
                <div className="availability-alert error-alert">
                    <XCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="availability-alert success-alert">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            <div className="availability-stats">

                <div className="availability-stat-card">
                    <div className="availability-stat-icon blue">
                        <CalendarDays size={22} />
                    </div>
                    <div>
                        <p>Total Scheduled Days</p>
                        <h2>{availabilityList.length}</h2>
                    </div>
                </div>

                <div className="availability-stat-card">
                    <div className="availability-stat-icon green">
                        <CheckCircle size={22} />
                    </div>
                    <div>
                        <p>Available Days</p>
                        <h2>{availableCount}</h2>
                    </div>
                </div>

                <div className="availability-stat-card">
                    <div className="availability-stat-icon red">
                        <XCircle size={22} />
                    </div>
                    <div>
                        <p>Unavailable Days</p>
                        <h2>{unavailableCount}</h2>
                    </div>
                </div>

            </div>

            {showForm && (
                <div className="availability-form-card">

                    <div className="availability-form-header">
                        <div>
                            <h2>
                                {editingId
                                    ? "Edit Weekly Availability"
                                    : "Add Weekly Availability"}
                            </h2>
                            <p>Configure your consultation timings</p>
                        </div>

                        <button
                            type="button"
                            className="availability-close-btn"
                            onClick={resetForm}
                        >
                            ×
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="availability-form-grid">

                            <div className="availability-input-group">
                                <label>Day of Week</label>

                                <select
                                    name="dayOfWeek"
                                    value={formData.dayOfWeek}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Day</option>

                                    {DAYS.map((day) => (
                                        <option
                                            key={day}
                                            value={day}
                                            disabled={existingDays.includes(day)}
                                        >
                                            {getDayName(day)}
                                            {existingDays.includes(day)
                                                ? " (Already Added)"
                                                : ""}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="availability-input-group">
                                <label>Start Time</label>

                                <input
                                    type="time"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="availability-input-group">
                                <label>End Time</label>

                                <input
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="availability-input-group">
                                <label>Slot Duration (Minutes)</label>

                                <select
                                    name="slotDuration"
                                    value={formData.slotDuration}
                                    onChange={handleChange}
                                >
                                    <option value="10">10 Minutes</option>
                                    <option value="15">15 Minutes</option>
                                    <option value="20">20 Minutes</option>
                                    <option value="30">30 Minutes</option>
                                    <option value="45">45 Minutes</option>
                                    <option value="60">60 Minutes</option>
                                </select>
                            </div>

                        </div>

                        <label className="availability-checkbox">
                            <input
                                type="checkbox"
                                name="available"
                                checked={formData.available}
                                onChange={handleChange}
                            />
                            <span>Available for appointments</span>
                        </label>

                        <div className="availability-form-actions">

                            <button
                                type="button"
                                className="availability-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="availability-submit-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Availability"
                                        : "Save Availability"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            <div className="availability-list-section">

                <div className="availability-list-header">
                    <div>
                        <h2>Weekly Schedule</h2>
                        <p>Your configured consultation days</p>
                    </div>

                    <button
                        className="availability-refresh-btn"
                        onClick={() => fetchAvailability(doctorId)}
                        disabled={!doctorId || loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="availability-empty">
                        <RefreshCw className="availability-spin" size={28} />
                        <p>Loading availability...</p>
                    </div>
                ) : sortedAvailability.length === 0 ? (
                    <div className="availability-empty">
                        <Stethoscope size={38} />
                        <h3>No Availability Added</h3>
                        <p>Add your weekly consultation schedule to get started.</p>

                        <button
                            onClick={handleAddClick}
                            className="availability-add-btn"
                        >
                            <Plus size={17} />
                            Add Availability
                        </button>
                    </div>
                ) : (
                    <div className="availability-grid">

                        {sortedAvailability.map((item) => (
                            <div
                                className="availability-day-card"
                                key={item.availabilityId}
                            >
                                <div className="availability-day-top">
                                    <div className="availability-day-icon">
                                        <CalendarDays size={21} />
                                    </div>

                                    <span className={
                                        item.available
                                            ? "availability-status active"
                                            : "availability-status inactive"
                                    }>
                                        {item.available
                                            ? "Available"
                                            : "Unavailable"}
                                    </span>
                                </div>

                                <h3>{getDayName(item.dayOfWeek)}</h3>

                                <div className="availability-time">
                                    <Clock size={17} />
                                    <span>
                                        {formatTime(item.startTime)}
                                        {" - "}
                                        {formatTime(item.endTime)}
                                    </span>
                                </div>

                                <div className="availability-slot">
                                    Slot Duration:
                                    <strong>{item.slotDuration} minutes</strong>
                                </div>

                                <button
                                    type="button"
                                    className="availability-edit-btn"
                                    onClick={() => handleEditClick(item)}
                                >
                                    <Pencil size={15} />
                                    Edit
                                </button>

                            </div>
                        ))}

                    </div>
                )}

            </div>

        </div>
    );
};

export default DoctorAvailability;

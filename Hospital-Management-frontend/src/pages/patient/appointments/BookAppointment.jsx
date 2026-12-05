
import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    Stethoscope,
    Search,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../../../services/api";
import "./BookAppointment.css";

// Get today's date in YYYY-MM-DD format
const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Get weekday from selected date
const getDayOfWeek = (dateString) => {
    const date = new Date(`${dateString}T00:00:00`);

    return [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY"
    ][date.getDay()];
};

// Find the next date for a selected weekday
const getNextDateForDay = (dayName) => {
    const days = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY"
    ];

    const targetDay = days.indexOf(dayName);

    if (targetDay === -1) return getToday();

    const date = new Date();
    date.setHours(0, 0, 0, 0);

    const difference = (targetDay - date.getDay() + 7) % 7;

    date.setDate(date.getDate() + difference);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Convert HH:mm:ss into minutes
const timeToMinutes = (time) => {
    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes;
};

// Convert minutes into HH:mm:ss
const minutesToTime = (minutes) => {
    const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
    const mins = String(minutes % 60).padStart(2, "0");

    return `${hours}:${mins}:00`;
};

// Normalize time to HH:mm for comparison
const normalizeTime = (time) => {
    return String(time).substring(0, 5);
};

// Format time into 12-hour format
const formatTime = (time) => {
    if (!time) return "-";

    const [hours, minutes] = time.split(":").map(Number);

    const date = new Date();

    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
};

// Format date
const formatDate = (dateString) => {
    if (!dateString) return "-";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );
};

const BookAppointment = () => {

    const [doctors, setDoctors] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    const [selectedDoctor, setSelectedDoctor] = useState(null);

    const [appointmentDate, setAppointmentDate] = useState(getToday());

    const [availability, setAvailability] = useState([]);

    const [selectedTime, setSelectedTime] = useState("");

    const [bookedSlots, setBookedSlots] = useState([]);
    const [loadingBookedSlots, setLoadingBookedSlots] = useState(false);

    const [loadingDoctors, setLoadingDoctors] = useState(true);
    const [loadingAvailability, setLoadingAvailability] = useState(false);
    const [booking, setBooking] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // ------------------------------------------------
    // 1. LOAD DOCTORS
    // ------------------------------------------------

    useEffect(() => {

        const fetchDoctors = async () => {

            try {
                setLoadingDoctors(true);
                setError("");

                const response = await api.get("/doctors");

                setDoctors(response.data);

            } catch (err) {

                console.error("Error loading doctors:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load doctors. Please try again."
                );

            } finally {
                setLoadingDoctors(false);
            }
        };

        fetchDoctors();

    }, []);

    // ------------------------------------------------
    // 2. LOAD SELECTED DOCTOR WEEKLY AVAILABILITY
    // ------------------------------------------------

    useEffect(() => {

        if (!selectedDoctor) {
            setAvailability([]);
            return;
        }

        let cancelled = false;

        const fetchAvailability = async () => {

            try {
                setLoadingAvailability(true);

                setError("");
                setSuccess("");
                setSelectedTime("");
                setAvailability([]);

                const response = await api.get(
                    `/doctor-availability/doctor/${selectedDoctor.doctorId}`
                );

                if (!cancelled) {
                    setAvailability(response.data);
                }

            } catch (err) {

                console.error("Error loading availability:", err);

                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load this doctor's availability."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoadingAvailability(false);
                }
            }
        };

        fetchAvailability();

        return () => {
            cancelled = true;
        };

    }, [selectedDoctor]);

    // ------------------------------------------------
    // 3. FILTER DOCTORS
    // ------------------------------------------------

    const filteredDoctors = useMemo(() => {

        const search = searchTerm.trim().toLowerCase();

        if (!search) return doctors;

        return doctors.filter((doctor) =>
            doctor.name?.toLowerCase().includes(search) ||
            doctor.specialization?.toLowerCase().includes(search)
        );

    }, [doctors, searchTerm]);

    // ------------------------------------------------
    // 4. GET AVAILABLE WEEKDAYS
    // ------------------------------------------------

    const availableDays = useMemo(() => {

        return availability
            .filter((item) => item.available === true)
            .sort((a, b) => {
                const days = [
                    "MONDAY",
                    "TUESDAY",
                    "WEDNESDAY",
                    "THURSDAY",
                    "FRIDAY",
                    "SATURDAY",
                    "SUNDAY"
                ];

                return days.indexOf(a.dayOfWeek) -
                    days.indexOf(b.dayOfWeek);
            });

    }, [availability]);

    // ------------------------------------------------
    // 5. GET SELECTED DATE WEEKDAY AVAILABILITY
    // ------------------------------------------------

    const selectedDayAvailability = useMemo(() => {

        if (!appointmentDate) return null;

        const day = getDayOfWeek(appointmentDate);

        return availability.find(
            (item) =>
                item.dayOfWeek === day &&
                item.available === true
        ) || null;

    }, [availability, appointmentDate]);

    // ------------------------------------------------
    // 6. FETCH BOOKED SLOTS
    // ------------------------------------------------

    useEffect(() => {

        if (
            !selectedDoctor ||
            !selectedDayAvailability ||
            !appointmentDate
        ) {
            setBookedSlots([]);
            setLoadingBookedSlots(false);
            return;
        }

        let cancelled = false;

        const fetchBookedSlots = async () => {

            try {

                setLoadingBookedSlots(true);
                setBookedSlots([]);

                const response = await api.get(
                    `/appointments/doctors/${selectedDoctor.doctorId}/booked-slots`,
                    {
                        params: {
                            date: appointmentDate
                        }
                    }
                );



                if (!cancelled) {
                    setBookedSlots(response.data || []);
                }

            } catch (err) {

                console.error("Error loading booked slots:", err);

                if (!cancelled) {

                    setBookedSlots([]);

                    setError(
                        err.response?.data?.message ||
                        "Unable to load booked time slots. Please try again."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoadingBookedSlots(false);
                }
            }
        };

        fetchBookedSlots();

        return () => {
            cancelled = true;
        };

    }, [selectedDoctor, appointmentDate, selectedDayAvailability]);

    // ------------------------------------------------
    // 7. GENERATE TIME SLOTS
    // ------------------------------------------------

    const availableSlots = useMemo(() => {

        if (!selectedDayAvailability) return [];

        const start = timeToMinutes(
            selectedDayAvailability.startTime
        );

        const end = timeToMinutes(
            selectedDayAvailability.endTime
        );

        const duration = selectedDayAvailability.slotDuration;

        if (!duration || duration <= 0 || end <= start) {
            return [];
        }

        const slots = [];

        for (
            let current = start;
            current + duration <= end;
            current += duration
        ) {
            slots.push(minutesToTime(current));
        }

        // Remove past time slots when date is today
        if (appointmentDate === getToday()) {

            const now = new Date();

            const currentMinutes =
                now.getHours() * 60 + now.getMinutes();

            return slots.filter(
                (slot) => timeToMinutes(slot) > currentMinutes
            );
        }

        return slots;

    }, [selectedDayAvailability, appointmentDate]);

    // ------------------------------------------------
    // 8. SELECT DOCTOR
    // ------------------------------------------------

    const handleDoctorSelect = (doctor) => {

        setSelectedDoctor(doctor);

        setAppointmentDate(getToday());

        setSelectedTime("");
        setBookedSlots([]);

        setSuccess("");
        setError("");
    };

    // ------------------------------------------------
    // 9. SELECT WEEKDAY
    // ------------------------------------------------

    const handleDaySelect = (dayName) => {

        let nextDate = getNextDateForDay(dayName);

        // If today's available slots have already passed,
        // select the same weekday next week.
        if (nextDate === getToday()) {

            const selectedAvailability = availability.find(
                (item) => item.dayOfWeek === dayName
            );

            if (selectedAvailability) {

                const now = new Date();

                const currentMinutes =
                    now.getHours() * 60 + now.getMinutes();

                const endMinutes = timeToMinutes(
                    selectedAvailability.endTime
                );

                if (endMinutes <= currentMinutes) {

                    const nextWeek = new Date(
                        `${nextDate}T00:00:00`
                    );

                    nextWeek.setDate(nextWeek.getDate() + 7);

                    const year = nextWeek.getFullYear();
                    const month = String(
                        nextWeek.getMonth() + 1
                    ).padStart(2, "0");
                    const day = String(
                        nextWeek.getDate()
                    ).padStart(2, "0");

                    nextDate = `${year}-${month}-${day}`;
                }
            }
        }

        setAppointmentDate(nextDate);
        setSelectedTime("");
        setSuccess("");
        setError("");
    };

    // ------------------------------------------------
    // 10. SELECT DATE
    // ------------------------------------------------

    const handleDateChange = (event) => {

        setAppointmentDate(event.target.value);

        setSelectedTime("");

        setSuccess("");
        setError("");
    };

    // ------------------------------------------------
    // 11. BOOK APPOINTMENT
    // ------------------------------------------------

    const handleBooking = async (event) => {

        event.preventDefault();

        if (!selectedDoctor) {
            setError("Please select a doctor.");
            return;
        }

        if (!selectedDayAvailability) {
            setError("The doctor is not available on this date.");
            return;
        }

        if (!selectedTime) {
            setError("Please select an appointment time.");
            return;
        }

        // Check normalized time before booking
        const alreadyBooked = bookedSlots.some(
            (bookedTime) =>
                normalizeTime(bookedTime) === normalizeTime(selectedTime)
        );

        if (alreadyBooked) {

            setError(
                "This appointment slot is already booked. Please select another time."
            );

            setSelectedTime("");

            return;
        }

        try {

            setBooking(true);

            setError("");
            setSuccess("");

            const requestData = {
                doctorId: selectedDoctor.doctorId,
                appointmentDate: appointmentDate,
                appointmentTime: selectedTime
            };

            await api.post("/appointments", requestData);

            // Immediately block successfully booked slot
            setBookedSlots((previousSlots) => [
                ...previousSlots,
                selectedTime
            ]);

            setSuccess(
                "Your appointment has been booked successfully."
            );

            setSelectedTime("");

        } catch (err) {

            console.error("Appointment booking error:", err);

            if (err.response?.status === 409) {

                setError(
                    "This appointment slot is already booked. Please select another time."
                );

                // Refresh booked slots after conflict
                try {

                    const response = await api.get(
                        `/appointments/doctors/${selectedDoctor.doctorId}/booked-slots`,
                        {
                            params: {
                                date: appointmentDate
                            }
                        }
                    );

                    setBookedSlots(response.data || []);

                } catch (refreshError) {

                    console.error(
                        "Unable to refresh booked slots:",
                        refreshError
                    );
                }

            } else {

                setError(
                    err.response?.data?.message ||
                    "Unable to book your appointment. Please try again."
                );
            }

        } finally {
            setBooking(false);
        }
    };

    // ------------------------------------------------
    // 12. UI
    // ------------------------------------------------

    return (

        <div className="booking-page">

            {/* HEADER */}

            <header className="booking-header">

                <div className="booking-header-left">

                    <div className="booking-logo">
                        <Stethoscope size={25} />
                    </div>

                    <div>
                        <h2>HealthCare</h2>
                        <p>Appointment Booking</p>
                    </div>

                </div>

                <Link
                    to="/patient/"
                    className="back-dashboard"
                >
                    <ArrowLeft size={17} />
                    Back
                </Link>

            </header>

            <main className="booking-container">

                {/* INTRO */}

                <section className="booking-intro">

                    <span className="booking-eyebrow">
                        PATIENT SERVICES
                    </span>

                    <h1>Book an Appointment</h1>

                    <p>
                        Choose your preferred doctor, select an available
                        day and pick an appointment time.
                    </p>

                </section>

                {/* ALERTS */}

                {error && (
                    <div className="booking-alert error-alert">
                        <AlertCircle size={19} />
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div className="booking-alert success-alert">
                        <CheckCircle size={19} />
                        <span>{success}</span>
                    </div>
                )}

                {/* STEP 1: SELECT DOCTOR */}

                <section className="booking-section">

                    <div className="booking-section-heading">

                        <div className="step-number">1</div>

                        <div>
                            <h2>Select a Doctor</h2>
                            <p>
                                Choose a doctor for your consultation.
                            </p>
                        </div>

                    </div>

                    <div className="doctor-search">

                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by doctor name or specialization"
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                        />

                    </div>

                    {loadingDoctors ? (

                        <p className="booking-message">
                            Loading doctors...
                        </p>

                    ) : filteredDoctors.length === 0 ? (

                        <p className="booking-message">
                            No doctors found.
                        </p>

                    ) : (

                        <div className="doctor-grid">

                            {filteredDoctors.map((doctor) => (

                                <button
                                    type="button"
                                    key={doctor.doctorId}
                                    className={`doctor-card ${selectedDoctor?.doctorId === doctor.doctorId
                                        ? "selected"
                                        : ""
                                        }`}
                                    onClick={() =>
                                        handleDoctorSelect(doctor)
                                    }
                                >

                                    <div className="doctor-card-top">

                                        <div className="doctor-avatar">
                                            <Stethoscope size={25} />
                                        </div>

                                        {selectedDoctor?.doctorId === doctor.doctorId && (
                                            <CheckCircle
                                                className="doctor-selected-icon"
                                                size={21}
                                            />
                                        )}

                                    </div>

                                    <h3>Dr. {doctor.name}</h3>

                                    <p className="doctor-specialization">
                                        {doctor.specialization}
                                    </p>

                                    <div className="doctor-details">

                                        <span>
                                            {doctor.experience} years experience
                                        </span>

                                        <strong>
                                            ₹{doctor.consultationFee}
                                        </strong>

                                    </div>

                                </button>

                            ))}

                        </div>

                    )}

                </section>

                {/* STEP 2: WEEKLY AVAILABILITY */}

                <section className="booking-section">

                    <div className="booking-section-heading">

                        <div className="step-number">2</div>

                        <div>
                            <h2>Select Date and Time</h2>
                            <p>
                                Choose one of the doctor's available weekdays.
                            </p>
                        </div>

                    </div>

                    {!selectedDoctor ? (

                        <p className="booking-message">
                            Please select a doctor first.
                        </p>

                    ) : loadingAvailability ? (

                        <p className="booking-message">
                            Loading doctor's availability...
                        </p>

                    ) : (

                        <>

                            <div className="weekday-selection">

                                <h3>Doctor's Weekly Availability</h3>

                                {availableDays.length === 0 ? (

                                    <p className="booking-message">
                                        This doctor has no available weekdays.
                                    </p>

                                ) : (

                                    <div className="weekday-grid">

                                        {availableDays.map((item) => (

                                            <button
                                                type="button"
                                                key={item.availabilityId}
                                                className={`weekday-button ${getDayOfWeek(appointmentDate) === item.dayOfWeek
                                                    ? "selected"
                                                    : ""
                                                    }`}
                                                onClick={() =>
                                                    handleDaySelect(item.dayOfWeek)
                                                }
                                            >

                                                <strong>
                                                    {item.dayOfWeek}
                                                </strong>

                                                <span>
                                                    {formatTime(item.startTime)}
                                                    {" - "}
                                                    {formatTime(item.endTime)}
                                                </span>

                                            </button>

                                        ))}

                                    </div>

                                )}

                            </div>

                            {/* DATE PICKER */}

                            <div className="date-selection">

                                <label htmlFor="appointmentDate">
                                    <CalendarDays size={19} />
                                    Appointment Date
                                </label>

                                <input
                                    id="appointmentDate"
                                    type="date"
                                    min={getToday()}
                                    value={appointmentDate}
                                    onChange={handleDateChange}
                                />

                            </div>

                            {/* TIME SLOTS */}

                            {!selectedDayAvailability ? (

                                <p className="booking-message">
                                    This doctor is not available on{" "}
                                    {getDayOfWeek(appointmentDate)}.
                                    Please select another available weekday.
                                </p>

                            ) : availableSlots.length === 0 ? (

                                <p className="booking-message">
                                    No appointment times are available for this date.
                                </p>

                            ) : (

                                <div className="time-selection">

                                    <div className="available-time-heading">

                                        <Clock size={19} />

                                        <span>
                                            Available time slots
                                        </span>

                                    </div>

                                    {loadingBookedSlots ? (

                                        <p className="booking-message">
                                            Checking booked time slots...
                                        </p>

                                    ) : (

                                        <>

                                            <div className="slot-legend">

                                                <span>
                                                    <i className="legend-available"></i>
                                                    Available
                                                </span>

                                                <span>
                                                    <i className="legend-booked"></i>
                                                    Booked
                                                </span>

                                            </div>

                                            <div className="time-slot-grid">

                                                {availableSlots.map((slot) => {

                                                    const isBooked = bookedSlots.some(
                                                        (bookedTime) => {

                                                            const matches =
                                                                normalizeTime(bookedTime) ===
                                                                normalizeTime(slot);

                                                            return matches;
                                                        }
                                                    );

                                                    return (

                                                        <button
                                                            type="button"
                                                            key={slot}
                                                            disabled={isBooked}
                                                            className={`time-slot ${isBooked
                                                                ? "booked"
                                                                : selectedTime === slot
                                                                    ? "selected"
                                                                    : ""
                                                                }`}
                                                            onClick={() => {

                                                                if (isBooked) return;

                                                                setSelectedTime(slot);
                                                                setSuccess("");
                                                                setError("");

                                                            }}
                                                        >

                                                            {formatTime(slot)}

                                                            {isBooked && (
                                                                <span className="booked-label">
                                                                    Booked
                                                                </span>
                                                            )}

                                                        </button>

                                                    );

                                                })}

                                            </div>

                                        </>

                                    )}

                                </div>

                            )}

                        </>

                    )}

                </section>

                {/* STEP 3: CONFIRM APPOINTMENT */}

                <section className="booking-section confirmation-section">

                    <div className="booking-section-heading">

                        <div className="step-number">3</div>

                        <div>
                            <h2>Confirm Appointment</h2>
                            <p>
                                Review your selection before booking.
                            </p>
                        </div>

                    </div>

                    <div className="booking-summary">

                        <div>
                            <span>Doctor</span>

                            <strong>
                                {selectedDoctor
                                    ? `Dr. ${selectedDoctor.name}`
                                    : "Not selected"}
                            </strong>
                        </div>

                        <div>
                            <span>Specialization</span>

                            <strong>
                                {selectedDoctor?.specialization || "-"}
                            </strong>
                        </div>

                        <div>
                            <span>Date</span>

                            <strong>
                                {formatDate(appointmentDate)}
                            </strong>
                        </div>

                        <div>
                            <span>Time</span>

                            <strong>
                                {selectedTime
                                    ? formatTime(selectedTime)
                                    : "Not selected"}
                            </strong>
                        </div>

                        <div>
                            <span>Consultation Fee</span>

                            <strong>
                                {selectedDoctor
                                    ? `₹${selectedDoctor.consultationFee}`
                                    : "-"}
                            </strong>
                        </div>

                    </div>

                    <form onSubmit={handleBooking}>

                        <button
                            type="submit"
                            className="book-appointment-button"
                            disabled={
                                !selectedDoctor ||
                                !selectedTime ||
                                !selectedDayAvailability ||
                                booking ||
                                loadingBookedSlots
                            }
                        >

                            {booking
                                ? "Booking Appointment..."
                                : "Confirm and Book Appointment"}

                        </button>

                    </form>

                </section>

            </main>

        </div>

    );
};

export default BookAppointment;

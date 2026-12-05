
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    UserRound,
    Mail,
    Phone,
    Lock,
    Heart,
    CalendarDays,
    Users,
    Droplet,
    MapPin,
    ArrowLeft
} from "lucide-react";

import authService from "../../services/authService";
import "./Register.css";

const Register = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        age: "",
        gender: "",
        bloodGroup: "",
        address: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password.length > 72) {
            setError("Password cannot contain more than 72 characters.");
            return;
        }

        if (Number(formData.age) < 1 || Number(formData.age) > 120) {
            setError("Please enter a valid age between 1 and 120.");
            return;
        }

        try {
            setLoading(true);

            const userData = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                password: formData.password,
                age: Number(formData.age),
                gender: formData.gender,
                bloodGroup: formData.bloodGroup,
                address: formData.address.trim()
            };

            await authService.register(userData);

            setSuccess("Registration successful! Redirecting to login...");

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                (typeof err.response?.data === "string"
                    ? err.response.data
                    : "Registration failed. Please try again.")
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            <div className="register-card">

                <button
                    type="button"
                    className="auth-back-button"
                    onClick={() => navigate("/")}
                >
                    <ArrowLeft size={18} />
                    Back
                </button>

                <div className="register-header">

                    <div className="register-logo">
                        <Heart size={28} />
                    </div>

                    <h2>Create Account</h2>

                    <p>
                        Register with HealthCare to book your appointments.
                    </p>

                </div>

                <form onSubmit={handleSubmit}>

                    {/* User Details */}

                    <div className="register-input-group">
                        <label>Full Name</label>

                        <div className="register-input">
                            <UserRound size={18} />

                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />
                        </div>
                    </div>

                    <div className="register-input-group">
                        <label>Email Address</label>

                        <div className="register-input">
                            <Mail size={18} />

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                maxLength={150}
                                required
                            />
                        </div>
                    </div>

                    <div className="register-input-group">
                        <label>Phone Number</label>

                        <div className="register-input">
                            <Phone size={18} />

                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter your phone number"
                                value={formData.phone}
                                onChange={handleChange}
                                pattern="[0-9]{10,15}"
                                title="Enter a phone number containing 10 to 15 digits"
                                required
                            />
                        </div>
                    </div>

                    <div className="register-input-group">
                        <label>Password</label>

                        <div className="register-input">
                            <Lock size={18} />

                            <input
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                minLength={8}
                                maxLength={72}
                                required
                            />
                        </div>
                    </div>

                    <div className="register-input-group">
                        <label>Confirm Password</label>

                        <div className="register-input">
                            <Lock size={18} />

                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    {/* Patient Details */}

                    <div className="register-input-group">
                        <label>Age</label>

                        <div className="register-input">
                            <CalendarDays size={18} />

                            <input
                                type="number"
                                name="age"
                                placeholder="Enter your age"
                                value={formData.age}
                                onChange={handleChange}
                                min="1"
                                max="120"
                                required
                            />
                        </div>
                    </div>

                    <div className="register-input-group">
                        <label>Gender</label>

                        <div className="register-input">
                            <Users size={18} />

                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select your gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="register-input-group">
                        <label>Blood Group</label>

                        <div className="register-input">
                            <Droplet size={18} />

                            <select
                                name="bloodGroup"
                                value={formData.bloodGroup}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select blood group</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                            </select>
                        </div>
                    </div>

                    <div className="register-input-group">
                        <label>Address</label>

                        <div className="register-input">
                            <MapPin size={18} />

                            <textarea
                                name="address"
                                placeholder="Enter your address"
                                value={formData.address}
                                onChange={handleChange}
                                maxLength={500}
                                rows={3}
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="register-error">
                            {typeof error === "string"
                                ? error
                                : "Registration failed. Please check your details."}
                        </div>
                    )}

                    {success && (
                        <div className="register-success">
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="register-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <div className="register-login-link">
                    <p>
                        Already have an account?{" "}
                        <Link to="/login">Login</Link>
                    </p>
                </div>

            </div>

        </div>
    );
};

export default Register;

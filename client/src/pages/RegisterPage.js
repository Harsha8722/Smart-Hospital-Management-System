import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const RegisterPage = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'patient',
        age: '',
        gender: '',
        // Doctor-specific fields
        specialization: '',
        qualification: '',
        experience: '',
        registrationNumber: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(formData);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container fade-in" style={{ maxWidth: formData.role === 'doctor' ? '600px' : '450px' }}>
                <div className="auth-header">
                    <h1>Create Account</h1>
                    <p>Join HealthCare today</p>
                </div>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label className="form-label">I am a</label>
                        <select name="role" className="form-select" value={formData.role} onChange={handleChange}>
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                            <option value="receptionist">Receptionist</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="John Doe"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="your.email@example.com"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-input"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="••••••••"
                                minLength={6}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Phone</label>
                            <input
                                type="tel"
                                name="phone"
                                className="form-input"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                                placeholder="+91 1234567890"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Age</label>
                            <input
                                type="number"
                                name="age"
                                className="form-input"
                                value={formData.age}
                                onChange={handleChange}
                                placeholder="25"
                                min="1"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Gender</label>
                            <select name="gender" className="form-select" value={formData.gender} onChange={handleChange}>
                                <option value="">Select</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>

                    {formData.role === 'doctor' && (
                        <>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Specialization</label>
                                    <input
                                        type="text"
                                        name="specialization"
                                        className="form-input"
                                        value={formData.specialization}
                                        onChange={handleChange}
                                        placeholder="e.g., Cardiologist"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Qualification</label>
                                    <input
                                        type="text"
                                        name="qualification"
                                        className="form-input"
                                        value={formData.qualification}
                                        onChange={handleChange}
                                        placeholder="e.g., MBBS, MD"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Experience (years)</label>
                                    <input
                                        type="number"
                                        name="experience"
                                        className="form-input"
                                        value={formData.experience}
                                        onChange={handleChange}
                                        placeholder="5"
                                        min="0"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Registration Number</label>
                                    <input
                                        type="text"
                                        name="registrationNumber"
                                        className="form-input"
                                        value={formData.registrationNumber}
                                        onChange={handleChange}
                                        placeholder="Medical Council Reg. No."
                                    />
                                </div>
                            </div>

                            <div className="alert alert-info">
                                ℹ️ Doctor registrations require admin approval before you can start accepting appointments.
                            </div>
                        </>
                    )}

                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>Already have an account? <Link to="/login">Login</Link></p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;

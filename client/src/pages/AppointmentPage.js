import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorAPI, appointmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './AppointmentPage.css';

const AppointmentPage = () => {
    const { doctorId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        appointmentDate: '',
        startTime: '',
        endTime: '',
        consultationType: 'online',
        symptoms: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        fetchDoctor();
    }, [doctorId, isAuthenticated]);

    const fetchDoctor = async () => {
        try {
            const response = await doctorAPI.getById(doctorId);
            setDoctor(response.data.doctor);
        } catch (error) {
            console.error('Error fetching doctor:', error);
            setError('Doctor not found');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await appointmentAPI.create({
                doctorId,
                appointmentDate: formData.appointmentDate,
                timeSlot: {
                    startTime: formData.startTime,
                    endTime: formData.endTime,
                },
                consultationType: formData.consultationType,
                symptoms: formData.symptoms,
            });

            setSuccess(true);
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to book appointment');
        }
    };

    if (loading) {
        return (
            <div className="flex-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!doctor) {
        return (
            <div className="container" style={{ padding: '3rem 0' }}>
                <div className="alert alert-danger">{error || 'Doctor not found'}</div>
            </div>
        );
    }

    return (
        <div className="appointment-page">
            <div className="container">
                <div className="appointment-container fade-in">
                    <h1>Book Appointment</h1>

                    <div className="doctor-summary">
                        <div className="doctor-avatar-large">
                            {doctor.userId?.name?.charAt(0) || 'D'}
                        </div>
                        <div>
                            <h2>{doctor.userId?.name}</h2>
                            <p className="specialization">{doctor.specialization}</p>
                            <p>{doctor.qualification} • {doctor.experience} years experience</p>
                        </div>
                    </div>

                    {success ? (
                        <div className="alert alert-success">
                            ✅ Appointment booked successfully! Redirecting to dashboard...
                        </div>
                    ) : (
                        <>
                            {error && <div className="alert alert-danger">{error}</div>}

                            <form onSubmit={handleSubmit} className="appointment-form">
                                <div className="form-group">
                                    <label className="form-label">Consultation Type</label>
                                    <div className="consultation-types">
                                        <label className={`type-option ${formData.consultationType === 'online' ? 'active' : ''}`}>
                                            <input
                                                type="radio"
                                                name="consultationType"
                                                value="online"
                                                checked={formData.consultationType === 'online'}
                                                onChange={handleChange}
                                            />
                                            <div>
                                                <h4>💻 Online</h4>
                                                <p>₹{doctor.consultationFee?.online || 0}</p>
                                            </div>
                                        </label>
                                        <label className={`type-option ${formData.consultationType === 'inPerson' ? 'active' : ''}`}>
                                            <input
                                                type="radio"
                                                name="consultationType"
                                                value="inPerson"
                                                checked={formData.consultationType === 'inPerson'}
                                                onChange={handleChange}
                                            />
                                            <div>
                                                <h4>🏥 In-Person</h4>
                                                <p>₹{doctor.consultationFee?.inPerson || 0}</p>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Appointment Date</label>
                                    <input
                                        type="date"
                                        name="appointmentDate"
                                        className="form-input"
                                        value={formData.appointmentDate}
                                        onChange={handleChange}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Start Time</label>
                                        <input
                                            type="time"
                                            name="startTime"
                                            className="form-input"
                                            value={formData.startTime}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">End Time</label>
                                        <input
                                            type="time"
                                            name="endTime"
                                            className="form-input"
                                            value={formData.endTime}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Describe Your Symptoms</label>
                                    <textarea
                                        name="symptoms"
                                        className="form-textarea"
                                        value={formData.symptoms}
                                        onChange={handleChange}
                                        required
                                        placeholder="Please describe your symptoms in detail..."
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary btn-block btn-lg">
                                    Confirm Booking
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AppointmentPage;

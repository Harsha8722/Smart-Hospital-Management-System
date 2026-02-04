import React from 'react';
import './DoctorCard.css';

const DoctorCard = ({ doctor, onBookAppointment }) => {
    return (
        <div className="doctor-card fade-in">
            <div className="doctor-header">
                <div className="doctor-avatar">
                    {doctor.userId?.name?.charAt(0) || 'D'}
                </div>
                <div className="doctor-info">
                    <h3>{doctor.userId?.name || 'Doctor'}</h3>
                    <p className="specialization">{doctor.specialization}</p>
                    <div className="rating">
                        {'⭐'.repeat(Math.floor(doctor.rating || 0))}
                        <span className="rating-text">
                            {(doctor.rating || 0).toFixed(1)} ({doctor.totalRatings || 0} reviews)
                        </span>
                    </div>
                </div>
            </div>

            <div className="doctor-details">
                <div className="detail-item">
                    <span className="detail-label">🎓 Qualification:</span>
                    <span className="detail-value">{doctor.qualification}</span>
                </div>
                <div className="detail-item">
                    <span className="detail-label">💼 Experience:</span>
                    <span className="detail-value">{doctor.experience} years</span>
                </div>
                {doctor.hospital?.name && (
                    <div className="detail-item">
                        <span className="detail-label">🏥 Hospital:</span>
                        <span className="detail-value">{doctor.hospital.name}</span>
                    </div>
                )}
                {doctor.hospital?.city && (
                    <div className="detail-item">
                        <span className="detail-label">📍 Location:</span>
                        <span className="detail-value">{doctor.hospital.city}</span>
                    </div>
                )}
            </div>

            {doctor.bio && (
                <p className="doctor-bio">{doctor.bio}</p>
            )}

            <div className="consultation-fees">
                <div className="fee-item">
                    <span className="fee-label">💻 Online</span>
                    <span className="fee-amount">₹{doctor.consultationFee?.online || 0}</span>
                </div>
                <div className="fee-item">
                    <span className="fee-label">🏥 In-Person</span>
                    <span className="fee-amount">₹{doctor.consultationFee?.inPerson || 0}</span>
                </div>
            </div>

            <button
                className="btn btn-primary btn-block"
                onClick={() => onBookAppointment(doctor)}
            >
                Book Appointment
            </button>
        </div>
    );
};

export default DoctorCard;

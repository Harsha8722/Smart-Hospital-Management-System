import React from 'react';
import './AppointmentCard.css';

const AppointmentCard = ({ appointment, onUpdate, showActions = false }) => {
    const getStatusBadge = (status) => {
        const statusMap = {
            pending: 'badge-warning',
            confirmed: 'badge-primary',
            completed: 'badge-success',
            cancelled: 'badge-danger',
        };
        return `badge ${statusMap[status] || 'badge-primary'}`;
    };

    const getPaymentBadge = (status) => {
        const statusMap = {
            pending: 'badge-warning',
            paid: 'badge-success',
            refunded: 'badge-danger',
        };
        return `badge ${statusMap[status] || 'badge-warning'}`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="appointment-card fade-in">
            <div className="appointment-header">
                <div className="appointment-date">
                    <span className="date-icon">📅</span>
                    <div>
                        <p className="date-text">{formatDate(appointment.appointmentDate)}</p>
                        <p className="time-text">
                            {appointment.timeSlot?.startTime} - {appointment.timeSlot?.endTime}
                        </p>
                    </div>
                </div>
                <div className="badges">
                    <span className={getStatusBadge(appointment.status)}>
                        {appointment.status}
                    </span>
                    <span className={getPaymentBadge(appointment.paymentStatus)}>
                        {appointment.paymentStatus}
                    </span>
                </div>
            </div>

            <div className="appointment-details">
                <div className="detail-row">
                    <span className="detail-label">👨‍⚕️ Doctor:</span>
                    <span className="detail-value">
                        {appointment.doctorId?.userId?.name || 'N/A'}
                    </span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">🏥 Specialization:</span>
                    <span className="detail-value">{appointment.doctorId?.specialization || 'N/A'}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">💻 Type:</span>
                    <span className="detail-value">{appointment.consultationType}</span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">💰 Fee:</span>
                    <span className="detail-value">₹{appointment.consultationFee}</span>
                </div>
                {appointment.symptoms && (
                    <div className="symptoms-box">
                        <span className="detail-label">📋 Symptoms:</span>
                        <p>{appointment.symptoms}</p>
                    </div>
                )}
            </div>

            {showActions && appointment.status === 'pending' && (
                <div className="appointment-actions">
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onUpdate(appointment._id, { status: 'confirmed' })}
                    >
                        Confirm
                    </button>
                    <button
                        className="btn btn-danger btn-sm"
                        onClick={() => onUpdate(appointment._id, { status: 'cancelled' })}
                    >
                        Cancel
                    </button>
                </div>
            )}
        </div>
    );
};

export default AppointmentCard;

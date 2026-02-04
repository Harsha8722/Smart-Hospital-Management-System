const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/appointments
// @desc    Create new appointment
// @access  Private (Patient)
router.post('/', protect, async (req, res) => {
    try {
        const {
            doctorId,
            appointmentDate,
            timeSlot,
            consultationType,
            symptoms
        } = req.body;

        // Get doctor to fetch consultation fee
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor not found' });
        }

        if (!doctor.isApproved || !doctor.isAvailable) {
            return res.status(400).json({ success: false, message: 'Doctor is not available for appointments' });
        }

        const consultationFee = consultationType === 'online'
            ? doctor.consultationFee.online
            : doctor.consultationFee.inPerson;

        const appointment = new Appointment({
            patientId: req.user.id,
            doctorId,
            appointmentDate,
            timeSlot,
            consultationType,
            symptoms,
            consultationFee
        });

        await appointment.save();

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            appointment
        });
    } catch (error) {
        console.error('Create appointment error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/appointments
// @desc    Get user's appointments
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        let query = {};

        if (req.user.role === 'patient') {
            query.patientId = req.user.id;
        } else if (req.user.role === 'doctor') {
            const doctor = await Doctor.findOne({ userId: req.user.id });
            if (doctor) {
                query.doctorId = doctor._id;
            }
        }

        const appointments = await Appointment.find(query)
            .populate('patientId', 'name email phone age gender')
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name email phone' }
            })
            .sort({ appointmentDate: -1 });

        res.json({
            success: true,
            count: appointments.length,
            appointments
        });
    } catch (error) {
        console.error('Get appointments error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/appointments/:id
// @desc    Get appointment by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate('patientId', 'name email phone age gender')
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name email phone' }
            });

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        // Check authorization
        const doctor = await Doctor.findOne({ userId: req.user.id });
        const isPatient = appointment.patientId._id.toString() === req.user.id;
        const isDoctor = doctor && appointment.doctorId._id.toString() === doctor._id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isPatient && !isDoctor && !isAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized to view this appointment' });
        }

        res.json({
            success: true,
            appointment
        });
    } catch (error) {
        console.error('Get appointment error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/appointments/:id
// @desc    Update appointment status
// @access  Private (Doctor/Patient)
router.put('/:id', protect, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        const { status, paymentStatus, prescription, notes, rating, review } = req.body;

        // Update fields based on role
        if (req.user.role === 'doctor') {
            if (status) appointment.status = status;
            if (prescription) appointment.prescription = prescription;
            if (notes) appointment.notes = notes;

            // Update doctor earnings when appointment is completed
            if (status === 'completed' && appointment.paymentStatus === 'paid') {
                const doctor = await Doctor.findById(appointment.doctorId);
                if (doctor) {
                    doctor.totalEarnings += appointment.consultationFee;
                    await doctor.save();
                }
            }
        } else if (req.user.role === 'patient') {
            if (status === 'cancelled') appointment.status = status;
            if (paymentStatus) appointment.paymentStatus = paymentStatus;
            if (rating !== undefined) appointment.rating = rating;
            if (review) appointment.review = review;

            // Update doctor rating
            if (rating !== undefined) {
                const doctor = await Doctor.findById(appointment.doctorId);
                if (doctor) {
                    const totalRating = doctor.rating * doctor.totalRatings + rating;
                    doctor.totalRatings += 1;
                    doctor.rating = totalRating / doctor.totalRatings;
                    await doctor.save();
                }
            }
        }

        await appointment.save();

        res.json({
            success: true,
            message: 'Appointment updated successfully',
            appointment
        });
    } catch (error) {
        console.error('Update appointment error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   DELETE /api/appointments/:id
// @desc    Cancel/Delete appointment
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        // Only patient or admin can cancel
        if (appointment.patientId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        appointment.status = 'cancelled';
        await appointment.save();

        res.json({
            success: true,
            message: 'Appointment cancelled successfully'
        });
    } catch (error) {
        console.error('Cancel appointment error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/doctors
// @desc    Get all approved doctors
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { specialization, city, search } = req.query;

        let query = { isApproved: true, isAvailable: true };

        if (specialization) {
            query.specialization = specialization;
        }

        if (city) {
            query['hospital.city'] = new RegExp(city, 'i');
        }

        const doctors = await Doctor.find(query).populate('userId', 'name email phone');

        // Filter by search term if provided
        let filteredDoctors = doctors;
        if (search) {
            const searchLower = search.toLowerCase();
            filteredDoctors = doctors.filter(doctor =>
                doctor.userId.name.toLowerCase().includes(searchLower) ||
                doctor.specialization.toLowerCase().includes(searchLower) ||
                (doctor.hospital.name && doctor.hospital.name.toLowerCase().includes(searchLower))
            );
        }

        res.json({
            success: true,
            count: filteredDoctors.length,
            doctors: filteredDoctors
        });
    } catch (error) {
        console.error('Get doctors error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/doctors/:id
// @desc    Get single doctor by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate('userId', 'name email phone');

        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor not found' });
        }

        res.json({
            success: true,
            doctor
        });
    } catch (error) {
        console.error('Get doctor error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/doctors/profile
// @desc    Update doctor profile
// @access  Private (Doctor only)
router.put('/profile', protect, authorize('doctor'), async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user.id });

        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor profile not found' });
        }

        const updateFields = {
            specialization: req.body.specialization,
            qualification: req.body.qualification,
            experience: req.body.experience,
            bio: req.body.bio,
            consultationFee: req.body.consultationFee,
            hospital: req.body.hospital,
            availability: req.body.availability,
            isAvailable: req.body.isAvailable
        };

        // Remove undefined fields
        Object.keys(updateFields).forEach(key =>
            updateFields[key] === undefined && delete updateFields[key]
        );

        const updatedDoctor = await Doctor.findByIdAndUpdate(
            doctor._id,
            updateFields,
            { new: true, runValidators: true }
        ).populate('userId', 'name email phone');

        res.json({
            success: true,
            message: 'Profile updated successfully',
            doctor: updatedDoctor
        });
    } catch (error) {
        console.error('Update doctor error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/doctors/specializations/list
// @desc    Get list of all specializations
// @access  Public
router.get('/specializations/list', async (req, res) => {
    try {
        const specializations = await Doctor.distinct('specialization');

        res.json({
            success: true,
            specializations
        });
    } catch (error) {
        console.error('Get specializations error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;

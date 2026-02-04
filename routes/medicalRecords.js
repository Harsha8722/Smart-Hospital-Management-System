const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const MedicalRecord = require('../models/MedicalRecord');

// @route   POST /api/medical-records
// @desc    Create a new medical record
// @access  Private (Doctor only)
router.post('/', protect, authorize('doctor'), async (req, res) => {
    try {
        const record = await MedicalRecord.create({
            ...req.body,
            doctorId: req.user.role === 'doctor' ? req.user.doctorProfile : req.body.doctorId
        });
        res.status(201).json({ success: true, record });
    } catch (error) {
        console.error('Create medical record error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/medical-records
// @desc    Get medical records with filtering
// @access  Private (Admin/Doctor/Receptionist)
router.get('/', protect, authorize('admin', 'doctor', 'receptionist'), async (req, res) => {
    try {
        const { patientId, doctorId, page = 1, limit = 10 } = req.query;
        let query = {};

        if (patientId) query.patientId = patientId;
        if (doctorId) query.doctorId = doctorId;

        const records = await MedicalRecord.find(query)
            .populate('patientId', 'name email')
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name' }
            })
            .sort({ visitDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await MedicalRecord.countDocuments(query);

        res.json({
            success: true,
            records,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error('Get records error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/medical-records/:id
// @desc    Get single medical record
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const record = await MedicalRecord.findById(req.params.id)
            .populate('patientId', 'name email')
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name' }
            });

        if (!record) {
            return res.status(404).json({ success: false, message: 'Record not found' });
        }

        // Access check
        if (req.user.role !== 'admin' &&
            req.user.role !== 'doctor' &&
            req.user.role !== 'receptionist' &&
            record.patientId._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.json({ success: true, record });
    } catch (error) {
        console.error('Get record error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Bill = require('../models/Bill');

// @route   POST /api/billing
// @desc    Create a new bill
// @access  Private (Admin/Receptionist)
router.post('/', protect, authorize('admin', 'receptionist'), async (req, res) => {
    try {
        const bill = await Bill.create({
            ...req.body,
            generatedBy: req.user.id
        });
        res.status(201).json({ success: true, bill });
    } catch (error) {
        console.error('Create bill error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/billing
// @desc    Get all bills with filtering
// @access  Private (Admin/Receptionist/Doctor)
router.get('/', protect, authorize('admin', 'receptionist', 'doctor'), async (req, res) => {
    try {
        const { patientId, paymentStatus, page = 1, limit = 10 } = req.query;
        let query = {};

        if (patientId) query.patientId = patientId;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        const bills = await Bill.find(query)
            .populate('patientId', 'name email')
            .populate('generatedBy', 'name')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Bill.countDocuments(query);

        res.json({
            success: true,
            bills,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error('Get bills error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/billing/:id
// @desc    Get single bill by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id)
            .populate('patientId', 'name email phone address')
            .populate('appointmentId')
            .populate('generatedBy', 'name');

        if (!bill) {
            return res.status(404).json({ success: false, message: 'Bill not found' });
        }

        // Access check: Admin, Receptionist, or the Patient themselves
        if (req.user.role !== 'admin' && req.user.role !== 'receptionist' && bill.patientId._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.json({ success: true, bill });
    } catch (error) {
        console.error('Get bill error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;

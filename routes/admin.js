const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @route   GET /api/admin/stats
// @desc    Get platform statistics
// @access  Private (Admin only)
router.get('/stats', protect, authorize('admin'), async (req, res) => {
    try {
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await Doctor.countDocuments();
        const approvedDoctors = await Doctor.countDocuments({ isApproved: true });
        const pendingDoctors = await Doctor.countDocuments({ isApproved: false });
        const totalReceptionists = await User.countDocuments({ role: 'receptionist' });
        const totalAppointments = await Appointment.countDocuments();
        const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
        const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
        const admittedPatients = await User.countDocuments({ isAdmitted: true });

        // Calculate total revenue
        const completedPaidAppointments = await Appointment.find({
            status: 'completed',
            paymentStatus: 'paid'
        });
        const totalRevenue = completedPaidAppointments.reduce((sum, apt) => sum + apt.consultationFee, 0);

        // Get monthly statistics for charts (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyAppointments = await Appointment.aggregate([
            {
                $match: {
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: '$createdAt' },
                        year: { $year: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        res.json({
            success: true,
            stats: {
                users: {
                    total: totalPatients,
                    admitted: admittedPatients
                },
                doctors: {
                    total: totalDoctors,
                    approved: approvedDoctors,
                    pending: pendingDoctors
                },
                receptionists: {
                    total: totalReceptionists
                },
                appointments: {
                    total: totalAppointments,
                    completed: completedAppointments,
                    pending: pendingAppointments
                },
                revenue: {
                    total: totalRevenue
                },
                charts: {
                    monthlyAppointments
                }
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/doctors
// @desc    Get all doctors with filtering and pagination
// @access  Private (Admin only)
router.get('/doctors', protect, authorize('admin'), async (req, res) => {
    try {
        const { status, specialization, search, page = 1, limit = 10 } = req.query;

        let query = {};

        // Filter by approval status
        if (status === 'approved') {
            query.isApproved = true;
        } else if (status === 'pending') {
            query.isApproved = false;
        }

        // Filter by specialization
        if (specialization) {
            query.specialization = specialization;
        }

        const doctors = await Doctor.find(query)
            .populate('userId', 'name email phone isActive createdAt')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Doctor.countDocuments(query);

        res.json({
            success: true,
            doctors,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error('Get doctors error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/doctors/pending
// @desc    Get pending doctor approvals
// @access  Private (Admin only)
router.get('/doctors/pending', protect, authorize('admin'), async (req, res) => {
    try {
        const pendingDoctors = await Doctor.find({ isApproved: false })
            .populate('userId', 'name email phone createdAt');

        res.json({
            success: true,
            count: pendingDoctors.length,
            doctors: pendingDoctors
        });
    } catch (error) {
        console.error('Get pending doctors error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/admin/doctors/:id/approve
// @desc    Approve or reject doctor
// @access  Private (Admin only)
router.put('/doctors/:id/approve', protect, authorize('admin'), async (req, res) => {
    try {
        const { isApproved } = req.body;

        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            { isApproved },
            { new: true }
        ).populate('userId', 'name email phone');

        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor not found' });
        }

        res.json({
            success: true,
            message: `Doctor ${isApproved ? 'approved' : 'rejected'} successfully`,
            doctor
        });
    } catch (error) {
        console.error('Approve doctor error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/admin/doctors/:id
// @desc    Edit doctor details
// @access  Private (Admin only)
router.put('/doctors/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const updates = req.body;

        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        ).populate('userId', 'name email phone');

        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor not found' });
        }

        res.json({
            success: true,
            message: 'Doctor updated successfully',
            doctor
        });
    } catch (error) {
        console.error('Update doctor error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   DELETE /api/admin/doctors/:id
// @desc    Delete doctor
// @access  Private (Admin only)
router.delete('/doctors/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndDelete(req.params.id);

        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor not found' });
        }

        res.json({
            success: true,
            message: 'Doctor deleted successfully'
        });
    } catch (error) {
        console.error('Delete doctor error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users with filtering
// @access  Private (Admin only)
router.get('/users', protect, authorize('admin'), async (req, res) => {
    try {
        const { role, search, page = 1, limit = 10 } = req.query;

        let query = {};

        // Filter by role
        if (role && role !== 'all') {
            query.role = role;
        }

        // Search by name or email
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await User.countDocuments(query);

        res.json({
            success: true,
            users,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/users/:id
// @desc    Get user details with appointment history
// @access  Private (Admin only)
router.get('/users/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Get appointment history
        const appointments = await Appointment.find({ patientId: req.params.id })
            .populate('doctorId')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            user,
            appointments
        });
    } catch (error) {
        console.error('Get user details error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/admin/users
// @desc    Create a new user (Admin only)
// @access  Private (Admin only)
router.post('/users', protect, authorize('admin'), async (req, res) => {
    try {
        const { name, email, password, phone, role, specialization, experience, onlineFee, inPersonFee } = req.body;

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        user = new User({
            name,
            email,
            password,
            phone,
            role: role || 'patient',
            isActive: true
        });

        await user.save();

        // If role is doctor, create profile
        if (role === 'doctor') {
            const doctor = new Doctor({
                userId: user._id,
                specialization: specialization || 'General Physician',
                qualification: 'MBBS', // Default, can be edited later
                experience: experience || 0,
                consultationFee: {
                    online: onlineFee || 500,
                    inPerson: inPersonFee || 800
                },
                isApproved: true // Admin created, so auto-approved
            });
            await doctor.save();
        }

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   PUT /api/admin/users/:id/toggle
// @desc    Activate/Deactivate user
// @access  Private (Admin only)
router.put('/users/:id/toggle', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        user.isActive = !user.isActive;
        await user.save();

        res.json({
            success: true,
            message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isActive: user.isActive
            }
        });
    } catch (error) {
        console.error('Toggle user error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/admin/appointments
// @desc    Get all appointments with filtering
// @access  Private (Admin only)
router.get('/appointments', protect, authorize('admin'), async (req, res) => {
    try {
        const { status, doctorId, patientId, from, to, page = 1, limit = 10 } = req.query;

        let query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by doctor
        if (doctorId) {
            query.doctorId = doctorId;
        }

        // Filter by patient
        if (patientId) {
            query.patientId = patientId;
        }

        // Filter by date range
        if (from || to) {
            query.appointmentDate = {};
            if (from) query.appointmentDate.$gte = new Date(from);
            if (to) query.appointmentDate.$lte = new Date(to);
        }

        const appointments = await Appointment.find(query)
            .populate('patientId', 'name email phone')
            .populate({
                path: 'doctorId',
                populate: { path: 'userId', select: 'name email' }
            })
            .sort({ appointmentDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Appointment.countDocuments(query);

        res.json({
            success: true,
            appointments,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        console.error('Get appointments error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;

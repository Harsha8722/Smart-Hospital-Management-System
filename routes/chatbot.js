const express = require('express');
const router = express.Router();
const {
    categorizeSeverity,
    getMedicalAdvice,
    recommendSpecialization,
    getFeeEstimate
} = require('../utils/chatbot');

// @route   POST /api/chatbot/analyze
// @desc    Analyze symptoms and provide recommendations
// @access  Public
router.post('/analyze', async (req, res) => {
    try {
        const { symptoms, duration, painLevel, age } = req.body;

        if (!symptoms) {
            return res.status(400).json({
                success: false,
                message: 'Please provide symptoms'
            });
        }

        // Categorize severity
        const severity = categorizeSeverity(symptoms, duration || 0, painLevel || 'low');

        // Get medical advice
        const advice = getMedicalAdvice(severity, symptoms);

        // Recommend specialization
        const specializations = await recommendSpecialization(symptoms);

        // Get fee estimates for recommended specializations
        const feeEstimates = specializations.map(spec => ({
            specialization: spec,
            ...getFeeEstimate(spec)
        }));

        res.json({
            success: true,
            analysis: {
                severity,
                symptoms,
                advice,
                recommendedSpecializations: specializations,
                feeEstimates
            }
        });
    } catch (error) {
        console.error('Chatbot analyze error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   POST /api/chatbot/recommend-doctors
// @desc    Get doctor recommendations based on specialization
// @access  Public
router.post('/recommend-doctors', async (req, res) => {
    try {
        const { specialization, city } = req.body;

        if (!specialization) {
            return res.status(400).json({
                success: false,
                message: 'Please provide specialization'
            });
        }

        const Doctor = require('../models/Doctor');

        let query = {
            specialization,
            isApproved: true,
            isAvailable: true
        };

        if (city) {
            query['hospital.city'] = new RegExp(city, 'i');
        }

        const doctors = await Doctor.find(query)
            .populate('userId', 'name email phone')
            .limit(10)
            .sort({ rating: -1 });

        const feeInfo = getFeeEstimate(specialization);

        res.json({
            success: true,
            specialization,
            feeInfo,
            count: doctors.length,
            doctors
        });
    } catch (error) {
        console.error('Recommend doctors error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// @route   GET /api/chatbot/doctor-earnings
// @desc    Get general doctor earnings information
// @access  Public
router.get('/doctor-earnings', (req, res) => {
    try {
        const { specialization } = req.query;

        const earningsInfo = {
            'General Physician': {
                perConsultation: { min: 300, max: 800 },
                monthlyEstimate: { min: 50000, max: 200000 },
                factors: ['Experience', 'Location', 'Patient volume', 'Hospital affiliation']
            },
            'Specialist': {
                perConsultation: { min: 800, max: 2500 },
                monthlyEstimate: { min: 100000, max: 500000 },
                factors: ['Specialization', 'Reputation', 'Experience', 'Location', 'Hospital type']
            }
        };

        const category = specialization && !['General Physician'].includes(specialization)
            ? 'Specialist'
            : 'General Physician';

        const info = earningsInfo[category];

        res.json({
            success: true,
            earningsInfo: {
                category,
                perConsultation: `₹${info.perConsultation.min} - ₹${info.perConsultation.max}`,
                monthlyEstimate: `₹${info.monthlyEstimate.min.toLocaleString()} - ₹${info.monthlyEstimate.max.toLocaleString()}`,
                factors: info.factors,
                disclaimer: '💰 Note: These are estimated ranges only. Actual earnings vary significantly based on experience, location, hospital policies, patient volume, and consultation hours. This information is for general guidance and does not constitute a guarantee or commitment.'
            }
        });
    } catch (error) {
        console.error('Doctor earnings error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;

const mongoose = require('mongoose');

const specializationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    keywords: [{
        type: String
    }],
    commonConditions: [{
        type: String
    }],
    averageFeeRange: {
        min: {
            type: Number,
            default: 300
        },
        max: {
            type: Number,
            default: 1500
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Specialization', specializationSchema);

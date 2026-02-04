const Specialization = require('../models/Specialization');

// Symptom severity categorization
const categorizeSeverity = (symptoms, duration, painLevel) => {
    const lowerSymptoms = symptoms.toLowerCase();

    // Serious symptoms requiring immediate attention
    const seriousKeywords = [
        'chest pain', 'difficulty breathing', 'severe bleeding', 'unconscious',
        'stroke', 'heart attack', 'seizure', 'severe head injury', 'poisoning',
        'severe burn', 'broken bone', 'suicidal', 'unable to move'
    ];

    // Moderate symptoms
    const moderateKeywords = [
        'fever', 'persistent pain', 'rash', 'vomiting', 'diarrhea',
        'stomach pain', 'back pain', 'joint pain', 'infection', 'swelling'
    ];

    // Check for serious symptoms
    for (const keyword of seriousKeywords) {
        if (lowerSymptoms.includes(keyword)) {
            return 'serious';
        }
    }

    // Check for moderate symptoms
    for (const keyword of moderateKeywords) {
        if (lowerSymptoms.includes(keyword) && (duration > 2 || painLevel === 'high')) {
            return 'moderate';
        }
    }

    return 'minor';
};

// Get medical advice based on severity
const getMedicalAdvice = (severity, symptoms) => {
    const advice = {
        minor: {
            message: "Your symptoms appear to be minor. Here are some general self-care tips:",
            tips: [
                "Rest adequately and stay hydrated",
                "For mild pain or fever, you may consider over-the-counter pain relievers (consult a pharmacist)",
                "Monitor your symptoms for any changes",
                "If symptoms persist for more than 3-5 days, please consult a doctor"
            ],
            disclaimer: "⚠️ This information is for guidance only and does not replace professional medical advice. If symptoms worsen or you're concerned, please consult a healthcare professional."
        },
        moderate: {
            message: "Your symptoms require medical attention. We recommend consulting a doctor.",
            tips: [
                "Book an appointment with an appropriate specialist",
                "Note down all your symptoms and their duration",
                "Prepare any questions you want to ask the doctor",
                "If symptoms worsen significantly, seek immediate medical care"
            ],
            disclaimer: "⚠️ This information is for guidance only and does not replace professional medical advice. Please consult a healthcare professional for proper diagnosis and treatment."
        },
        serious: {
            message: "⚠️ URGENT: Your symptoms may require immediate medical attention!",
            tips: [
                "Please visit the nearest hospital emergency department immediately",
                "Call emergency services if needed",
                "Do not delay medical care",
                "Have someone accompany you if possible"
            ],
            disclaimer: "⚠️ This is NOT a diagnosis. Please seek immediate professional medical care."
        }
    };

    return advice[severity] || advice.minor;
};

// Recommend specialization based on symptoms
const recommendSpecialization = async (symptoms) => {
    const lowerSymptoms = symptoms.toLowerCase();

    // Specialization keyword mapping
    const specializationMap = {
        'General Physician': ['fever', 'cold', 'cough', 'headache', 'fatigue', 'weakness', 'general', 'checkup'],
        'Cardiologist': ['chest pain', 'heart', 'palpitation', 'blood pressure', 'cardiac', 'cardiovascular'],
        'Dermatologist': ['skin', 'rash', 'acne', 'eczema', 'psoriasis', 'itching', 'allergic'],
        'Orthopedic': ['bone', 'joint', 'fracture', 'arthritis', 'back pain', 'knee pain', 'sprain'],
        'Pediatrician': ['child', 'baby', 'infant', 'vaccination', 'growth'],
        'Gynecologist': ['pregnancy', 'menstrual', 'pcos', 'gynec', 'women health'],
        'Gastroenterologist': ['stomach', 'digestion', 'acidity', 'constipation', 'diarrhea', 'liver', 'intestine'],
        'ENT Specialist': ['ear', 'nose', 'throat', 'sinus', 'tonsil', 'hearing'],
        'Neurologist': ['brain', 'headache', 'migraine', 'seizure', 'nerve', 'numbness', 'paralysis'],
        'Ophthalmologist': ['eye', 'vision', 'cataract', 'spectacles', 'glasses'],
        'Dentist': ['tooth', 'dental', 'gum', 'cavity', 'teeth', 'oral'],
        'Psychiatrist': ['mental', 'anxiety', 'depression', 'stress', 'sleep', 'mood']
    };

    let recommendedSpecs = [];

    for (const [spec, keywords] of Object.entries(specializationMap)) {
        for (const keyword of keywords) {
            if (lowerSymptoms.includes(keyword)) {
                recommendedSpecs.push(spec);
                break;
            }
        }
    }

    // Default to General Physician if no specific match
    if (recommendedSpecs.length === 0) {
        recommendedSpecs.push('General Physician');
    }

    // Remove duplicates
    recommendedSpecs = [...new Set(recommendedSpecs)];

    return recommendedSpecs;
};

// Get fee estimate for specialization
const getFeeEstimate = (specialization) => {
    const feeRanges = {
        'General Physician': { min: 300, max: 800 },
        'Cardiologist': { min: 800, max: 2000 },
        'Dermatologist': { min: 500, max: 1500 },
        'Orthopedic': { min: 600, max: 1500 },
        'Pediatrician': { min: 400, max: 1000 },
        'Gynecologist': { min: 500, max: 1500 },
        'Gastroenterologist': { min: 700, max: 1800 },
        'ENT Specialist': { min: 500, max: 1200 },
        'Neurologist': { min: 800, max: 2000 },
        'Ophthalmologist': { min: 500, max: 1500 },
        'Dentist': { min: 400, max: 1500 },
        'Psychiatrist': { min: 800, max: 2500 }
    };

    const range = feeRanges[specialization] || { min: 300, max: 1500 };

    return {
        range,
        message: `Consultation fees for ${specialization} typically range between ₹${range.min} - ₹${range.max} per visit.`,
        disclaimer: "💰 Note: Actual fees may vary based on the doctor's experience, hospital, and location."
    };
};

module.exports = {
    categorizeSeverity,
    getMedicalAdvice,
    recommendSpecialization,
    getFeeEstimate
};

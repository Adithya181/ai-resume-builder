const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'My Resume' },
    personalInfo: {
        name: String,
        email: String,
        phone: String,
        location: String,
        linkedin: String,
        github: String
    },
    summary: String,
    experience: [{
        company: String,
        position: String,
        startDate: String,
        endDate: String,
        description: String
    }],
    education: [{
        school: String,
        degree: String,
        field: String,
        startDate: String,
        endDate: String
    }],
    skills: [String],
    projects: [{
        name: String,
        description: String,
        technologies: String,
        link: String
    }],
    template: { type: String, default: 'modern' }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);

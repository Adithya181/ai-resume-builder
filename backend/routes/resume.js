const express = require('express');
const router = express.Router();
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');

// Get user's resume
router.get('/', auth, async (req, res) => {
    try {
        const resume = await Resume.findOne({ user: req.user.userId });
        res.json(resume);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create or update resume
router.post('/', auth, async (req, res) => {
    try {
        let resume = await Resume.findOne({ user: req.user.userId });
        if (resume) {
            resume = await Resume.findOneAndUpdate(
                { user: req.user.userId },
                { $set: req.body },
                { new: true }
            );
        } else {
            resume = new Resume({ ...req.body, user: req.user.userId });
            await resume.save();
        }
        res.json(resume);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});
module.exports = router;

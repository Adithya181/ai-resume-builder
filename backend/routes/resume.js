const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Resume = require('../models/Resume');
const auth = require('../middleware/auth');

// Get all resumes for user
router.get('/', auth, async (req, res) => {
    try {
        const resumes = await Resume.find({ user: req.user.userId }).sort({ updatedAt: -1 });
        res.json(resumes);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single resume
router.get('/:id', auth, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ message: 'Resume not found' });
    }
    try {
        const resume = await Resume.findOne({ _id: req.params.id, user: req.user.userId });
        if (!resume) return res.status(404).json({ message: 'Resume not found' });
        res.json(resume);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create new resume
router.post('/', auth, async (req, res) => {
    try {
        const { _id, user, ...payload } = req.body || {};
        const resume = new Resume({ ...payload, user: req.user.userId });
        await resume.save();
        res.status(201).json(resume);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update resume
router.put('/:id', auth, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ message: 'Resume not found' });
    }
    try {
        const { _id, user, createdAt, updatedAt, ...payload } = req.body || {};
        const resume = await Resume.findOneAndUpdate(
            { _id: req.params.id, user: req.user.userId },
            { $set: payload },
            { new: true }
        );
        if (!resume) return res.status(404).json({ message: 'Resume not found' });
        res.json(resume);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete resume
router.delete('/:id', auth, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ message: 'Resume not found' });
    }
    try {
        const deleted = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
        if (!deleted) return res.status(404).json({ message: 'Resume not found' });
        res.json({ message: 'Resume deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

const crypto = require('crypto');
const Resume = require('../models/Resume');

exports.getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort('-updatedAt');
    res.json({ success: true, resumes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createResume = async (req, res) => {
  try {
    const resume = await Resume.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    res.json({ success: true, message: 'Resume deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.duplicateResume = async (req, res) => {
  try {
    const original = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!original) return res.status(404).json({ success: false, message: 'Resume not found' });
    const { _id, shareToken, createdAt, updatedAt, __v, ...data } = original.toObject();
    const copy = await Resume.create({ ...data, title: `${data.title} (Copy)`, userId: req.user._id });
    res.status(201).json({ success: true, resume: copy });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.generateShareLink = async (req, res) => {
  try {
    const token = crypto.randomBytes(20).toString('hex');
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { shareToken: token, isPublic: true },
      { new: true }
    );
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });
    res.json({ success: true, shareToken: token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSharedResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ shareToken: req.params.token, isPublic: true });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found or not public' });
    res.json({ success: true, resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.calculateAtsScore = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) return res.status(404).json({ success: false, message: 'Resume not found' });

    let score = 0;
    const feedback = [];

    if (resume.personalInfo.fullName) score += 10; else feedback.push('Add your full name');
    if (resume.personalInfo.email) score += 10; else feedback.push('Add your email');
    if (resume.personalInfo.phone) score += 5; else feedback.push('Add your phone number');
    if (resume.personalInfo.summary?.length > 50) score += 15; else feedback.push('Write a detailed summary (50+ chars)');
    if (resume.experience?.length > 0) score += 20; else feedback.push('Add work experience');
    if (resume.education?.length > 0) score += 15; else feedback.push('Add education');
    if (resume.skills?.length >= 5) score += 15; else feedback.push('Add at least 5 skills');
    if (resume.personalInfo.linkedin) score += 5; else feedback.push('Add LinkedIn profile');
    if (resume.projects?.length > 0) score += 5; else feedback.push('Add projects');

    await Resume.findByIdAndUpdate(resume._id, { atsScore: score });
    res.json({ success: true, score, feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

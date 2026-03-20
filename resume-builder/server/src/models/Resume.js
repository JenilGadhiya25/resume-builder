const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'Untitled Resume' },
  template: { type: String, default: 'modern' },
  theme: { type: String, default: '#6366f1' },
  personalInfo: {
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    website: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    summary: { type: String, default: '' },
    jobTitle: { type: String, default: '' },
  },
  education: [{
    institution: String,
    degree: String,
    field: String,
    startDate: String,
    endDate: String,
    gpa: String,
    description: String,
  }],
  experience: [{
    company: String,
    position: String,
    location: String,
    startDate: String,
    endDate: String,
    current: { type: Boolean, default: false },
    description: String,
  }],
  skills: [{
    name: String,
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Intermediate' },
    category: String,
  }],
  projects: [{
    name: String,
    description: String,
    technologies: String,
    link: String,
    startDate: String,
    endDate: String,
  }],
  certifications: [{
    name: String,
    issuer: String,
    date: String,
    link: String,
  }],
  languages: [{
    name: String,
    proficiency: String,
  }],
  atsScore: { type: Number, default: 0 },
  feedbackScore: { type: Number, default: 0 },
  shareToken: { type: String, unique: true, sparse: true },
  isPublic: { type: Boolean, default: false },
  sectionOrder: {
    type: [String],
    default: ['personalInfo', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages'],
  },
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);

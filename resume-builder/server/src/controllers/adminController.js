const User = require('../models/User');
const Resume = require('../models/Resume');

exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalResumes, activeUsers, recentUsers] = await Promise.all([
      User.countDocuments(),
      Resume.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.find().sort('-createdAt').limit(5).select('username email createdAt role'),
    ]);
    const resumesPerUser = totalUsers > 0 ? (totalResumes / totalUsers).toFixed(1) : 0;
    res.json({ success: true, stats: { totalUsers, totalResumes, activeUsers, resumesPerUser, recentUsers } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';
    const query = search ? { $or: [{ username: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] } : {};
    const [users, total] = await Promise.all([
      User.find(query).sort('-createdAt').skip((page - 1) * limit).limit(limit),
      User.countDocuments(query),
    ]);
    res.json({ success: true, users, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Resume.deleteMany({ userId: req.params.id });
    res.json({ success: true, message: 'User and their resumes deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find().populate('userId', 'username email').sort('-createdAt').limit(50);
    res.json({ success: true, resumes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

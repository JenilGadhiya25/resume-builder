const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getStats, getUsers, toggleUserStatus, deleteUser, getAllResumes } = require('../controllers/adminController');

router.use(protect, adminOnly);
router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/resumes', getAllResumes);

module.exports = router;

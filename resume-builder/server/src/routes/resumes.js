const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getResumes, getResume, createResume, updateResume, deleteResume,
  duplicateResume, generateShareLink, getSharedResume, calculateAtsScore,
} = require('../controllers/resumeController');

router.use(protect);
router.get('/', getResumes);
router.post('/', createResume);
router.get('/shared/:token', getSharedResume);
router.get('/:id', getResume);
router.put('/:id', updateResume);
router.delete('/:id', deleteResume);
router.post('/:id/duplicate', duplicateResume);
router.post('/:id/share', generateShareLink);
router.get('/:id/ats-score', calculateAtsScore);

module.exports = router;

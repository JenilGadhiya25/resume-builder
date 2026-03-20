const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { generateSummary, improveDescription, suggestSkills, matchJobs, getResumeFeedback } = require('../controllers/aiController');

router.use(protect);
router.post('/summary', generateSummary);
router.post('/improve', improveDescription);
router.post('/skills', suggestSkills);
router.post('/match-jobs', matchJobs);
router.post('/feedback', getResumeFeedback);

module.exports = router;

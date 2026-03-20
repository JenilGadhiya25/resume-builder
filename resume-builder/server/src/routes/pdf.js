const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { generatePDF } = require('../controllers/pdfController');

router.get('/:id', protect, generatePDF);

module.exports = router;

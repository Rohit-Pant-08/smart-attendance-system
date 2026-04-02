const express = require('express');
const { generateQR, scanQR } = require('../controllers/qrController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/generate', protect, authorize('admin'), generateQR);
router.post('/scan', protect, authorize('student'), scanQR);

module.exports = router;

const express = require('express');
const {
  exportReport,
  exportStudentReport,
  sendEmailAlerts,
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/export', protect, authorize('admin'), exportReport);
router.get('/student-export/:id', protect, exportStudentReport);
router.post('/email-alerts', protect, authorize('admin'), sendEmailAlerts);

module.exports = router;

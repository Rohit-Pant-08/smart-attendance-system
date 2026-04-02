const express = require('express');
const {
  markAttendance,
  getStudentAttendance,
  getSubjectAttendance,
  getMonthlyAttendance,
  getAttendanceReport,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/mark', protect, authorize('admin'), markAttendance);
router.get('/student/:id', protect, getStudentAttendance);
router.get('/subject/:id', protect, authorize('admin'), getSubjectAttendance);
router.get('/monthly', protect, getMonthlyAttendance);
router.get('/report', protect, getAttendanceReport);

module.exports = router;

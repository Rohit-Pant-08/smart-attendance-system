const express = require('express');
const {
  getSubjects,
  addSubject,
  updateSubject,
  deleteSubject,
} = require('../controllers/subjectController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/').get(protect, getSubjects).post(protect, authorize('admin'), addSubject);
router
  .route('/:id')
  .put(protect, authorize('admin'), updateSubject)
  .delete(protect, authorize('admin'), deleteSubject);

module.exports = router;

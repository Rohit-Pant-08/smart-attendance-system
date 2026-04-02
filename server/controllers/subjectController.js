const Subject = require('../models/Subject');

// @desc    Get all subjects
// @route   GET /api/subjects
const getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find().populate('createdBy', 'name email').sort({ createdAt: -1 });
    res.json(subjects);
  } catch (error) {
    next(error);
  }
};

// @desc    Add subject
// @route   POST /api/subjects
const addSubject = async (req, res, next) => {
  try {
    const { name, code, department } = req.body;
    const subject = await Subject.create({
      name,
      code,
      department,
      createdBy: req.user._id,
    });
    res.status(201).json(subject);
  } catch (error) {
    next(error);
  }
};

// @desc    Update subject
// @route   PUT /api/subjects/:id
const updateSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      res.status(404);
      throw new Error('Subject not found');
    }

    const { name, code, department } = req.body;
    subject.name = name || subject.name;
    subject.code = code || subject.code;
    subject.department = department || subject.department;

    const updated = await subject.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete subject
// @route   DELETE /api/subjects/:id
const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      res.status(404);
      throw new Error('Subject not found');
    }
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ message: 'Subject removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSubjects, addSubject, updateSubject, deleteSubject };

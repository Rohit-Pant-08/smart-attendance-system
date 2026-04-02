const User = require('../models/User');

// @desc    Get all students
// @route   GET /api/students
const getStudents = async (req, res, next) => {
  try {
    const { search, department, page = 1, limit = 10 } = req.query;
    const query = { role: 'student' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) {
      query.department = department;
    }

    const total = await User.countDocuments(query);
    const students = await User.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    res.json({
      students,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
const getStudent = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id).select('-password');
    if (!student || student.role !== 'student') {
      res.status(404);
      throw new Error('Student not found');
    }
    res.json(student);
  } catch (error) {
    next(error);
  }
};

// @desc    Add student
// @route   POST /api/students
const addStudent = async (req, res, next) => {
  try {
    const { name, email, password, rollNumber, department } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      res.status(400);
      throw new Error('Email already in use');
    }

    const student = await User.create({
      name,
      email,
      password: password || 'student123',
      role: 'student',
      rollNumber,
      department,
    });

    res.status(201).json({
      _id: student._id,
      name: student.name,
      email: student.email,
      role: student.role,
      rollNumber: student.rollNumber,
      department: student.department,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
const updateStudent = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      res.status(404);
      throw new Error('Student not found');
    }

    const { name, email, rollNumber, department } = req.body;
    student.name = name || student.name;
    student.email = email || student.email;
    student.rollNumber = rollNumber || student.rollNumber;
    student.department = department || student.department;

    const updated = await student.save();
    res.json({
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      rollNumber: updated.rollNumber,
      department: updated.department,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
const deleteStudent = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      res.status(404);
      throw new Error('Student not found');
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStudents, getStudent, addStudent, updateStudent, deleteStudent };

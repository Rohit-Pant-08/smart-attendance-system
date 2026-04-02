const Attendance = require('../models/Attendance');
const User = require('../models/User');

// @desc    Mark attendance (bulk for a class)
// @route   POST /api/attendance/mark
const markAttendance = async (req, res, next) => {
  try {
    const { subjectId, date, records } = req.body;
    // records: [{ studentId, status }]

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    const bulkOps = records.map((record) => ({
      updateOne: {
        filter: {
          student: record.studentId,
          subject: subjectId,
          date: attendanceDate,
        },
        update: {
          $set: {
            status: record.status,
            markedVia: 'manual',
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOps);

    res.json({ message: 'Attendance marked successfully', count: records.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance for a student
// @route   GET /api/attendance/student/:id
const getStudentAttendance = async (req, res, next) => {
  try {
    const studentId = req.params.id;
    const { subjectId, month, year } = req.query;

    const query = { student: studentId };

    if (subjectId) query.subject = subjectId;

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .populate('subject', 'name code')
      .sort({ date: -1 });

    // Calculate percentage
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter((a) => a.status === 'present').length;
    const percentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(1) : 0;

    res.json({
      attendance,
      stats: {
        total: totalClasses,
        present: presentClasses,
        absent: totalClasses - presentClasses,
        percentage: parseFloat(percentage),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get subject-wise attendance
// @route   GET /api/attendance/subject/:id
const getSubjectAttendance = async (req, res, next) => {
  try {
    const subjectId = req.params.id;
    const { date } = req.query;

    const query = { subject: subjectId };
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const nextDay = new Date(d);
      nextDay.setDate(nextDay.getDate() + 1);
      query.date = { $gte: d, $lt: nextDay };
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name email rollNumber')
      .populate('subject', 'name code')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly attendance
// @route   GET /api/attendance/monthly
const getMonthlyAttendance = async (req, res, next) => {
  try {
    const { studentId, year } = req.query;
    const targetYear = parseInt(year) || new Date().getFullYear();

    const matchStage = {};
    if (studentId) matchStage.student = require('mongoose').Types.ObjectId.createFromHexString(studentId);

    const monthlyData = await Attendance.aggregate([
      {
        $match: {
          ...matchStage,
          date: {
            $gte: new Date(targetYear, 0, 1),
            $lte: new Date(targetYear, 11, 31),
          },
        },
      },
      {
        $group: {
          _id: { month: { $month: '$date' } },
          total: { $sum: 1 },
          present: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);

    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    const result = months.map((name, index) => {
      const found = monthlyData.find((m) => m._id.month === index + 1);
      return {
        month: name,
        total: found ? found.total : 0,
        present: found ? found.present : 0,
        absent: found ? found.total - found.present : 0,
        percentage: found && found.total > 0
          ? parseFloat(((found.present / found.total) * 100).toFixed(1))
          : 0,
      };
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance report data
// @route   GET /api/attendance/report
const getAttendanceReport = async (req, res, next) => {
  try {
    const { subjectId, month, year } = req.query;
    const query = {};

    if (subjectId) query.subject = subjectId;

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const students = await User.find({ role: 'student' }).select('name email rollNumber department');

    const reportData = await Promise.all(
      students.map(async (student) => {
        const attendance = await Attendance.find({ ...query, student: student._id });
        const total = attendance.length;
        const present = attendance.filter((a) => a.status === 'present').length;
        return {
          studentId: student._id,
          name: student.name,
          email: student.email,
          rollNumber: student.rollNumber,
          department: student.department,
          total,
          present,
          absent: total - present,
          percentage: total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0,
        };
      })
    );

    res.json(reportData);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  markAttendance,
  getStudentAttendance,
  getSubjectAttendance,
  getMonthlyAttendance,
  getAttendanceReport,
};

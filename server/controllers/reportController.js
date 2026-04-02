const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Subject = require('../models/Subject');
const generateExcel = require('../utils/excelExport');
const sendEmail = require('../utils/sendEmail');

// @desc    Export attendance report as Excel
// @route   GET /api/reports/export
const exportReport = async (req, res, next) => {
  try {
    const { subjectId, month, year } = req.query;
    const query = {};

    if (subjectId) query.subject = subjectId;
    if (month && year) {
      query.date = {
        $gte: new Date(year, month - 1, 1),
        $lte: new Date(year, month, 0),
      };
    }

    const students = await User.find({ role: 'student' }).select('name rollNumber department email');

    const data = await Promise.all(
      students.map(async (student) => {
        const attendance = await Attendance.find({ ...query, student: student._id });
        const total = attendance.length;
        const present = attendance.filter((a) => a.status === 'present').length;
        return {
          name: student.name,
          rollNumber: student.rollNumber || 'N/A',
          department: student.department || 'N/A',
          email: student.email,
          totalClasses: total,
          present,
          absent: total - present,
          percentage: total > 0 ? `${((present / total) * 100).toFixed(1)}%` : '0%',
        };
      })
    );

    const columns = [
      { header: 'Student Name', key: 'name', width: 25 },
      { header: 'Roll Number', key: 'rollNumber', width: 15 },
      { header: 'Department', key: 'department', width: 20 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Total Classes', key: 'totalClasses', width: 15 },
      { header: 'Present', key: 'present', width: 12 },
      { header: 'Absent', key: 'absent', width: 12 },
      { header: 'Percentage', key: 'percentage', width: 12 },
    ];

    const workbook = await generateExcel(data, columns);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=attendance_report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

// @desc    Export student's own report
// @route   GET /api/reports/student-export/:id
const exportStudentReport = async (req, res, next) => {
  try {
    const studentId = req.params.id;
    const student = await User.findById(studentId).select('name rollNumber');

    const subjects = await Subject.find();
    const data = await Promise.all(
      subjects.map(async (subject) => {
        const attendance = await Attendance.find({
          student: studentId,
          subject: subject._id,
        });
        const total = attendance.length;
        const present = attendance.filter((a) => a.status === 'present').length;
        return {
          subject: subject.name,
          code: subject.code,
          totalClasses: total,
          present,
          absent: total - present,
          percentage: total > 0 ? `${((present / total) * 100).toFixed(1)}%` : '0%',
        };
      })
    );

    const columns = [
      { header: 'Subject', key: 'subject', width: 25 },
      { header: 'Code', key: 'code', width: 12 },
      { header: 'Total Classes', key: 'totalClasses', width: 15 },
      { header: 'Present', key: 'present', width: 12 },
      { header: 'Absent', key: 'absent', width: 12 },
      { header: 'Percentage', key: 'percentage', width: 12 },
    ];

    const workbook = await generateExcel(data, columns);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${student.name}_attendance.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

// @desc    Send email alerts to low-attendance students
// @route   POST /api/reports/email-alerts
const sendEmailAlerts = async (req, res, next) => {
  try {
    const threshold = parseInt(req.body.threshold) || parseInt(process.env.ATTENDANCE_THRESHOLD) || 75;
    const students = await User.find({ role: 'student' }).select('name email');

    const alerts = [];

    for (const student of students) {
      const attendance = await Attendance.find({ student: student._id });
      const total = attendance.length;
      const present = attendance.filter((a) => a.status === 'present').length;
      const percentage = total > 0 ? (present / total) * 100 : 100;

      if (percentage < threshold && total > 0) {
        try {
          await sendEmail({
            to: student.email,
            subject: '⚠️ Low Attendance Alert - Smart Attendance System',
            html: `
              <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 24px; border-radius: 12px;">
                <div style="background: linear-gradient(135deg, #ef4444, #dc2626); padding: 24px; border-radius: 12px 12px 0 0; text-align: center;">
                  <h1 style="color: white; margin: 0; font-size: 24px;">⚠️ Attendance Alert</h1>
                </div>
                <div style="background: white; padding: 24px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
                  <p style="color: #334155; font-size: 16px;">Dear <strong>${student.name}</strong>,</p>
                  <p style="color: #475569;">Your current attendance is <strong style="color: #ef4444;">${percentage.toFixed(1)}%</strong>, which is below the required threshold of <strong>${threshold}%</strong>.</p>
                  <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 16px 0;">
                    <p style="color: #991b1b; margin: 0;">Please ensure you attend upcoming classes regularly to improve your attendance.</p>
                  </div>
                  <p style="color: #64748b; font-size: 14px;">— Smart Attendance System</p>
                </div>
              </div>
            `,
          });
          alerts.push({ student: student.name, email: student.email, percentage: percentage.toFixed(1), sent: true });
        } catch (emailErr) {
          alerts.push({ student: student.name, email: student.email, percentage: percentage.toFixed(1), sent: false, error: emailErr.message });
        }
      }
    }

    res.json({
      message: `Checked ${students.length} students, sent ${alerts.filter(a => a.sent).length} alerts`,
      threshold,
      alerts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { exportReport, exportStudentReport, sendEmailAlerts };

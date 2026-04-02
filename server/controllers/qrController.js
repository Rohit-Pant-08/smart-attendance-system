const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const Attendance = require('../models/Attendance');

// In-memory store for active QR sessions
const activeSessions = new Map();

// @desc    Generate QR code for a session
// @route   POST /api/qr/generate
const generateQR = async (req, res, next) => {
  try {
    const { subjectId } = req.body;
    const expiryMinutes = parseInt(process.env.QR_EXPIRY_MINUTES) || 5;

    const sessionId = uuidv4();
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const payload = JSON.stringify({
      sessionId,
      subjectId,
      date: today.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });

    // Store session
    activeSessions.set(sessionId, {
      subjectId,
      date: today,
      expiresAt,
    });

    // Auto-cleanup after expiry
    setTimeout(() => {
      activeSessions.delete(sessionId);
    }, expiryMinutes * 60 * 1000);

    const qrImage = await QRCode.toDataURL(payload, {
      width: 300,
      margin: 2,
      color: {
        dark: '#1a1a2e',
        light: '#ffffff',
      },
    });

    res.json({
      sessionId,
      qrImage,
      expiresAt,
      expiryMinutes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Scan QR to mark attendance
// @route   POST /api/qr/scan
const scanQR = async (req, res, next) => {
  try {
    const { sessionId, subjectId, date } = req.body;
    const studentId = req.user._id;

    // Validate session exists and not expired
    const session = activeSessions.get(sessionId);
    if (!session) {
      res.status(400);
      throw new Error('QR session expired or invalid');
    }

    if (new Date() > session.expiresAt) {
      activeSessions.delete(sessionId);
      res.status(400);
      throw new Error('QR session has expired');
    }

    // Check for duplicate
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    const existing = await Attendance.findOne({
      student: studentId,
      subject: subjectId,
      date: attendanceDate,
    });

    if (existing) {
      res.status(400);
      throw new Error('Attendance already marked for this session');
    }

    // Mark attendance
    const attendance = await Attendance.create({
      student: studentId,
      subject: subjectId,
      date: attendanceDate,
      status: 'present',
      markedVia: 'qr',
      qrSessionId: sessionId,
    });

    res.status(201).json({
      message: 'Attendance marked successfully via QR',
      attendance,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { generateQR, scanQR };

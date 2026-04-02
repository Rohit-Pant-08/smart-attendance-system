const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// In-memory reset token store (use Redis/DB in production)
const resetTokens = new Map();

// @desc    Register user
// @route   POST /api/auth/signup
const signup = async (req, res, next) => {
  try {
    const { name, email, password, role, rollNumber, department } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
      rollNumber,
      department,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      rollNumber: user.rollNumber,
      department: user.department,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    // If role is specified, validate it matches
    if (role && user.role !== role) {
      res.status(401);
      throw new Error(`This account is not registered as ${role}. Please select the correct role.`);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      rollNumber: user.rollNumber,
      department: user.department,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password — send reset token via email
// @route   POST /api/auth/forgot-password
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      res.status(404);
      throw new Error('No account found with this email');
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    resetTokens.set(email, { otp, expiresAt, userId: user._id });

    // Auto-cleanup after expiry
    setTimeout(() => resetTokens.delete(email), 10 * 60 * 1000);

    try {
      await sendEmail({
        to: email,
        subject: '🔐 Password Reset OTP - Smart Attendance System',
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 24px; border-radius: 12px;">
            <div style="background: linear-gradient(135deg, #4f46e5, #6366f1); padding: 24px; border-radius: 12px 12px 0 0; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">🔐 Password Reset</h1>
            </div>
            <div style="background: white; padding: 24px; border-radius: 0 0 12px 12px; border: 1px solid #e2e8f0;">
              <p style="color: #334155; font-size: 16px;">Dear <strong>${user.name}</strong>,</p>
              <p style="color: #475569;">Your password reset OTP is:</p>
              <div style="background: #f1f5f9; border-radius: 12px; padding: 20px; text-align: center; margin: 20px 0;">
                <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #4f46e5;">${otp}</span>
              </div>
              <p style="color: #64748b; font-size: 14px;">This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
              <p style="color: #64748b; font-size: 14px;">— Smart Attendance System</p>
            </div>
          </div>
        `,
      });
    } catch (emailErr) {
      // If email fails, still return OTP in response for dev/testing
      console.log('Email send failed, OTP:', otp);
    }

    res.json({
      message: 'Password reset OTP sent to your email',
      // Include OTP in dev mode for testing without email
      ...(process.env.NODE_ENV !== 'production' && { otp }),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password with OTP
// @route   POST /api/auth/reset-password
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    const stored = resetTokens.get(email);
    if (!stored) {
      res.status(400);
      throw new Error('No reset request found. Please request a new OTP.');
    }

    if (new Date() > stored.expiresAt) {
      resetTokens.delete(email);
      res.status(400);
      throw new Error('OTP has expired. Please request a new one.');
    }

    if (stored.otp !== otp) {
      res.status(400);
      throw new Error('Invalid OTP');
    }

    const user = await User.findById(stored.userId).select('+password');
    user.password = newPassword;
    await user.save();

    resetTokens.delete(email);

    res.json({
      message: 'Password reset successful! You can now sign in.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login, getMe, forgotPassword, resetPassword };

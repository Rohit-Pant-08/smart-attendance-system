import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { HiAcademicCap, HiMail, HiLockClosed, HiKey, HiArrowLeft, HiCheckCircle } from 'react-icons/hi';

const ForgotPasswordPage = () => {
  const [step, setStep] = useState(1); // 1: email, 2: OTP, 3: new password, 4: success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [devOtp, setDevOtp] = useState('');

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/auth/forgot-password', { email });
      toast.success(data.message);
      // In dev mode, the API returns the OTP for testing
      if (data.otp) {
        setDevOtp(data.otp);
      }
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }
    setStep(3);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post('/auth/reset-password', { email, otp, newPassword });
      toast.success(data.message);
      setStep(4);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-950 via-dark-900 to-primary-950 p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-primary-400/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-2xl shadow-primary-500/30 mb-4">
            <HiAcademicCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">
            {step === 4 ? 'Password Reset!' : 'Forgot Password'}
          </h1>
          <p className="text-primary-200/70 mt-2">
            {step === 1 && 'Enter your email to receive a reset OTP'}
            {step === 2 && 'Enter the 6-digit OTP sent to your email'}
            {step === 3 && 'Create a new password'}
            {step === 4 && 'Your password has been reset successfully'}
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  step >= s
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                    : 'bg-white/10 text-primary-300/40'
                } ${step === 4 ? 'bg-green-500 shadow-green-500/30' : ''}`}>
                  {step > s || step === 4 ? '✓' : s}
                </div>
                {s < 3 && <div className={`w-8 h-0.5 ${step > s ? 'bg-primary-500' : 'bg-white/10'}`} />}
              </div>
            ))}
          </div>

          {/* Step 1: Email */}
          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-primary-100 mb-2">Email Address</label>
                <div className="relative">
                  <HiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-300/50" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-primary-300/40 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all"
                    placeholder="you@example.com"
                    required
                    id="forgot-email"
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-semibold shadow-lg shadow-primary-500/30 transition-all duration-200 disabled:opacity-50" id="send-otp-btn">
                {loading ? 'Sending OTP...' : 'Send Reset OTP'}
              </button>
            </form>
          )}

          {/* Step 2: OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-5">
              {devOtp && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-center">
                  <p className="text-amber-300 text-xs">Dev Mode — OTP: <strong className="text-lg tracking-widest">{devOtp}</strong></p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-primary-100 mb-2">Enter OTP</label>
                <div className="relative">
                  <HiKey className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-300/50" />
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/5 border border-white/10 text-white text-center text-2xl tracking-[0.5em] placeholder:text-primary-300/40 placeholder:text-base placeholder:tracking-normal focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all"
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    required
                    id="otp-input"
                  />
                </div>
                <p className="text-xs text-primary-300/40 mt-2">Check your email for the OTP code</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-primary-200 font-medium hover:bg-white/10 transition-all">
                  Back
                </button>
                <button type="submit" className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold shadow-lg shadow-primary-500/30 transition-all" id="verify-otp-btn">
                  Verify OTP
                </button>
              </div>
            </form>
          )}

          {/* Step 3: New Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-primary-100 mb-2">New Password</label>
                <div className="relative">
                  <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-300/50" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-primary-300/40 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all"
                    placeholder="Min 6 characters"
                    minLength={6}
                    required
                    id="new-password"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary-100 mb-2">Confirm Password</label>
                <div className="relative">
                  <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-300/50" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 pl-10 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-primary-300/40 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all"
                    placeholder="Re-enter password"
                    required
                    id="confirm-password"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-primary-200 font-medium hover:bg-white/10 transition-all">
                  Back
                </button>
                <button type="submit" disabled={loading} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold shadow-lg shadow-primary-500/30 transition-all disabled:opacity-50" id="reset-password-btn">
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          )}

          {/* Step 4: Success */}
          {step === 4 && (
            <div className="text-center space-y-6 py-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-2xl shadow-green-500/30">
                <HiCheckCircle className="w-12 h-12 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-lg">Password changed successfully!</p>
                <p className="text-primary-200/60 text-sm mt-2">You can now sign in with your new password.</p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all"
                id="back-to-login"
              >
                <HiArrowLeft className="w-4 h-4" /> Back to Sign In
              </Link>
            </div>
          )}

          {step !== 4 && (
            <p className="text-center text-primary-200/60 text-sm mt-6">
              Remember your password?{' '}
              <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                Sign In
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

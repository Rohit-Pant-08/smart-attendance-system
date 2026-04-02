import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiAcademicCap, HiUser, HiMail, HiLockClosed, HiIdentification, HiOfficeBuilding, HiShieldCheck, HiUserGroup } from 'react-icons/hi';

const SignupPage = () => {
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '', department: '' });
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await signup({ ...form, role });
      navigate(user.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      // handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const commonFields = [
    { key: 'name', label: 'Full Name', type: 'text', icon: HiUser, placeholder: 'John Doe', required: true },
    { key: 'email', label: 'Email', type: 'email', icon: HiMail, placeholder: 'you@example.com', required: true },
    { key: 'password', label: 'Password', type: 'password', icon: HiLockClosed, placeholder: '••••••••', required: true },
  ];

  const studentFields = [
    { key: 'rollNumber', label: 'Roll Number', type: 'text', icon: HiIdentification, placeholder: 'CS2024001' },
    { key: 'department', label: 'Department', type: 'text', icon: HiOfficeBuilding, placeholder: 'Computer Science' },
  ];

  const adminFields = [
    { key: 'department', label: 'Department', type: 'text', icon: HiOfficeBuilding, placeholder: 'Computer Science' },
  ];

  const fields = [...commonFields, ...(role === 'student' ? studentFields : adminFields)];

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
          <h1 className="text-3xl font-bold text-white">Create Account</h1>
          <p className="text-primary-200/70 mt-2">Register to Smart Attendance System</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Role Selection Tabs */}
          <div className="flex rounded-xl bg-white/5 border border-white/10 p-1 mb-6" id="signup-role-tabs">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                role === 'student'
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/30'
                  : 'text-primary-200/60 hover:text-white'
              }`}
              id="signup-role-student"
            >
              <HiUserGroup className="w-4 h-4" />
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole('admin')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                role === 'admin'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30'
                  : 'text-primary-200/60 hover:text-white'
              }`}
              id="signup-role-admin"
            >
              <HiShieldCheck className="w-4 h-4" />
              Admin / Teacher
            </button>
          </div>

          {/* Role indicator */}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg mb-5 text-sm ${
            role === 'admin'
              ? 'bg-amber-500/10 border border-amber-500/20 text-amber-300'
              : 'bg-primary-500/10 border border-primary-500/20 text-primary-300'
          }`}>
            {role === 'admin' ? <HiShieldCheck className="w-4 h-4" /> : <HiUserGroup className="w-4 h-4" />}
            Registering as <strong className="ml-1">{role === 'admin' ? 'Admin / Teacher' : 'Student'}</strong>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-primary-100 mb-1.5">{f.label}</label>
                <div className="relative">
                  <f.icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-300/50" />
                  <input
                    type={f.type}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full px-4 py-2.5 pl-10 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-primary-300/40 focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 outline-none transition-all text-sm"
                    placeholder={f.placeholder}
                    required={f.required}
                  />
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl font-semibold shadow-lg transition-all duration-200 disabled:opacity-50 mt-2 ${
                role === 'admin'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/30'
                  : 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-primary-500/30'
              }`}
              id="signup-submit"
            >
              {loading ? 'Creating account...' : `Create ${role === 'admin' ? 'Admin' : 'Student'} Account`}
            </button>
          </form>

          <p className="text-center text-primary-200/60 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;

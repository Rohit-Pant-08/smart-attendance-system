import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

// Pages
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';

// Admin components
import StudentManager from './components/admin/StudentManager';
import SubjectManager from './components/admin/SubjectManager';
import MarkAttendance from './components/admin/MarkAttendance';
import AttendanceReport from './components/admin/AttendanceReport';
import EmailAlerts from './components/admin/EmailAlerts';

// Student components
import MyAttendance from './components/student/MyAttendance';
import SubjectAttendance from './components/student/SubjectAttendance';
import AttendanceSummary from './components/student/AttendanceSummary';

// QR components
import QRGenerator from './components/qr/QRGenerator';
import QRScanner from './components/qr/QRScanner';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/student'} /> : <LoginPage />} />
      <Route path="/signup" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/student'} /> : <SignupPage />} />
      <Route path="/forgot-password" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/student'} /> : <ForgotPasswordPage />} />

      {/* Admin routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="students" element={<StudentManager />} />
        <Route path="subjects" element={<SubjectManager />} />
        <Route path="attendance" element={<MarkAttendance />} />
        <Route path="reports" element={<AttendanceReport />} />
        <Route path="qr-generate" element={<QRGenerator />} />
        <Route path="export" element={<AttendanceReport />} />
        <Route path="email-alerts" element={<EmailAlerts />} />
      </Route>

      {/* Student routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="attendance" element={<MyAttendance />} />
        <Route path="subjects" element={<SubjectAttendance />} />
        <Route path="monthly" element={<AttendanceSummary />} />
        <Route path="qr-scan" element={<QRScanner />} />
        <Route path="download" element={<StudentDashboard />} />
      </Route>

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;

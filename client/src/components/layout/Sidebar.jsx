import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiUsers,
  HiBookOpen,
  HiClipboardCheck,
  HiChartBar,
  HiQrcode,
  HiDocumentReport,
  HiMail,
  HiHome,
  HiAcademicCap,
  HiCalendar,
  HiDownload,
  HiMenuAlt2,
  HiX,
} from 'react-icons/hi';
import { useState } from 'react';

const Sidebar = () => {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const adminLinks = [
    { to: '/admin', icon: HiHome, label: 'Dashboard', exact: true },
    { to: '/admin/students', icon: HiUsers, label: 'Students' },
    { to: '/admin/subjects', icon: HiBookOpen, label: 'Subjects' },
    { to: '/admin/attendance', icon: HiClipboardCheck, label: 'Mark Attendance' },
    { to: '/admin/reports', icon: HiChartBar, label: 'Reports' },
    { to: '/admin/qr-generate', icon: HiQrcode, label: 'QR Generator' },
    { to: '/admin/export', icon: HiDocumentReport, label: 'Export' },
    { to: '/admin/email-alerts', icon: HiMail, label: 'Email Alerts' },
  ];

  const studentLinks = [
    { to: '/student', icon: HiHome, label: 'Dashboard', exact: true },
    { to: '/student/attendance', icon: HiClipboardCheck, label: 'My Attendance' },
    { to: '/student/subjects', icon: HiBookOpen, label: 'Subject Wise' },
    { to: '/student/monthly', icon: HiCalendar, label: 'Monthly Summary' },
    { to: '/student/qr-scan', icon: HiQrcode, label: 'Scan QR' },
    { to: '/student/download', icon: HiDownload, label: 'Download Report' },
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="fixed top-4 left-4 z-50 p-2 rounded-xl bg-white dark:bg-dark-800 shadow-lg md:hidden"
      >
        {collapsed ? <HiX className="w-6 h-6" /> : <HiMenuAlt2 className="w-6 h-6" />}
      </button>

      {/* Overlay */}
      {collapsed && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setCollapsed(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full z-40 w-64 bg-white dark:bg-dark-800 border-r border-gray-200 dark:border-gray-700/50 flex flex-col transition-transform duration-300 md:translate-x-0 ${
          collapsed ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/30">
              <HiAcademicCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white text-sm">Smart Attendance</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role} Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.exact}
              onClick={() => setCollapsed(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <link.icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

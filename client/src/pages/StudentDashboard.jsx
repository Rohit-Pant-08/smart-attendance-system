import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiClipboardCheck, HiCheckCircle, HiXCircle, HiTrendingUp, HiDownload } from 'react-icons/hi';
import MonthlyTrendChart from '../components/charts/MonthlyTrendChart';
import OverallPercentageChart from '../components/charts/OverallPercentageChart';
import SubjectComparisonChart from '../components/charts/SubjectComparisonChart';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, percentage: 0 });
  const [monthlyData, setMonthlyData] = useState([]);
  const [subjectData, setSubjectData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attRes, monthRes, subRes] = await Promise.all([
          API.get(`/attendance/student/${user._id}`),
          API.get(`/attendance/monthly?studentId=${user._id}&year=${new Date().getFullYear()}`),
          API.get('/subjects'),
        ]);

        setStats(attRes.data.stats);
        setMonthlyData(monthRes.data);

        // Build subject data
        const subjectPromises = subRes.data.map(async (sub) => {
          const { data } = await API.get(`/attendance/student/${user._id}?subjectId=${sub._id}`);
          return { subject: sub.name, percentage: data.stats.percentage };
        });
        setSubjectData(await Promise.all(subjectPromises));
      } catch (err) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user._id]);

  const handleDownload = async () => {
    try {
      const response = await API.get(`/reports/student-export/${user._id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${user.name}_attendance.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded!');
    } catch (err) {
      toast.error('Download failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome, {user.name}!</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Your attendance overview</p>
        </div>
        <button onClick={handleDownload} className="btn-primary flex items-center gap-2" id="download-report-btn">
          <HiDownload className="w-5 h-5" /> Download Report
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Classes', value: stats.total, icon: HiClipboardCheck, gradient: 'from-blue-500 to-blue-600' },
          { label: 'Present', value: stats.present, icon: HiCheckCircle, gradient: 'from-green-500 to-green-600' },
          { label: 'Absent', value: stats.absent, icon: HiXCircle, gradient: 'from-red-500 to-red-600' },
          { label: 'Percentage', value: `${stats.percentage}%`, icon: HiTrendingUp, gradient: stats.percentage >= 75 ? 'from-emerald-500 to-emerald-600' : 'from-orange-500 to-orange-600' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${s.gradient} flex items-center justify-center shadow-lg`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Monthly Trend</h3>
          <MonthlyTrendChart data={monthlyData} />
        </div>
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Overall Attendance</h3>
          <OverallPercentageChart present={stats.present} absent={stats.absent} />
        </div>
      </div>

      {subjectData.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Subject-wise Attendance</h3>
          <SubjectComparisonChart data={subjectData} />
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;

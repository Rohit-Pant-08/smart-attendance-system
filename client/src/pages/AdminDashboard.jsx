import { useState, useEffect } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { HiUsers, HiBookOpen, HiClipboardCheck, HiChartBar } from 'react-icons/hi';
import MonthlyTrendChart from '../components/charts/MonthlyTrendChart';
import SubjectComparisonChart from '../components/charts/SubjectComparisonChart';
import OverallPercentageChart from '../components/charts/OverallPercentageChart';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ students: 0, subjects: 0, totalAttendance: 0 });
  const [monthlyData, setMonthlyData] = useState([]);
  const [subjectData, setSubjectData] = useState([]);
  const [overallStats, setOverallStats] = useState({ present: 0, absent: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [stuRes, subRes, monthRes, reportRes] = await Promise.all([
          API.get('/students?limit=1'),
          API.get('/subjects'),
          API.get(`/attendance/monthly?year=${new Date().getFullYear()}`),
          API.get('/attendance/report'),
        ]);

        setStats({
          students: stuRes.data.total || 0,
          subjects: subRes.data.length || 0,
          totalAttendance: reportRes.data.reduce((acc, r) => acc + r.total, 0),
        });

        setMonthlyData(monthRes.data);

        // Build subject comparison data
        const subjects = subRes.data;
        const subjectStatsPromises = subjects.map(async (sub) => {
          const { data: report } = await API.get(`/attendance/report?subjectId=${sub._id}`);
          const total = report.reduce((a, r) => a + r.total, 0);
          const present = report.reduce((a, r) => a + r.present, 0);
          return {
            subject: sub.name,
            percentage: total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0,
          };
        });
        setSubjectData(await Promise.all(subjectStatsPromises));

        // Overall stats
        const totalPresent = reportRes.data.reduce((a, r) => a + r.present, 0);
        const totalAbsent = reportRes.data.reduce((a, r) => a + r.absent, 0);
        setOverallStats({ present: totalPresent, absent: totalAbsent });
      } catch (err) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const statCards = [
    { label: 'Total Students', value: stats.students, icon: HiUsers, gradient: 'from-blue-500 to-blue-600' },
    { label: 'Total Subjects', value: stats.subjects, icon: HiBookOpen, gradient: 'from-purple-500 to-purple-600' },
    { label: 'Total Records', value: stats.totalAttendance, icon: HiClipboardCheck, gradient: 'from-green-500 to-green-600' },
    {
      label: 'Overall %',
      value: overallStats.present + overallStats.absent > 0
        ? `${((overallStats.present / (overallStats.present + overallStats.absent)) * 100).toFixed(1)}%`
        : '—',
      icon: HiChartBar,
      gradient: 'from-amber-500 to-amber-600',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Overview of attendance system</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${s.gradient} flex items-center justify-center shadow-lg`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Monthly Trend</h3>
          <MonthlyTrendChart data={monthlyData} />
        </div>
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Overall Attendance</h3>
          <OverallPercentageChart present={overallStats.present} absent={overallStats.absent} />
        </div>
      </div>

      {subjectData.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Subject-wise Comparison</h3>
          <SubjectComparisonChart data={subjectData} />
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

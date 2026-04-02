import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { HiClipboardCheck, HiCheckCircle, HiXCircle } from 'react-icons/hi';

const MyAttendance = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const { data } = await API.get(`/attendance/student/${user._id}`);
        setAttendance(data.attendance);
        setStats(data.stats);
      } catch (err) {
        toast.error('Failed to load attendance');
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, [user._id]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Attendance</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Classes', value: stats.total, color: 'from-blue-500 to-blue-600', icon: HiClipboardCheck },
          { label: 'Present', value: stats.present, color: 'from-green-500 to-green-600', icon: HiCheckCircle },
          { label: 'Absent', value: stats.absent, color: 'from-red-500 to-red-600', icon: HiXCircle },
          { label: 'Percentage', value: `${stats.percentage}%`, color: stats.percentage >= 75 ? 'from-emerald-500 to-emerald-600' : 'from-orange-500 to-orange-600', icon: HiClipboardCheck },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${s.color} flex items-center justify-center shadow-lg`}>
              <s.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="text-center py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-center py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Method</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((a) => (
                <tr key={a._id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">{new Date(a.date).toLocaleDateString()}</td>
                  <td className="py-3 px-6 font-medium text-gray-900 dark:text-white">{a.subject?.name || '—'}</td>
                  <td className="py-3 px-6 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${a.status === 'present' ? 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-center text-xs text-gray-500 capitalize">{a.markedVia}</td>
                </tr>
              ))}
              {attendance.length === 0 && (
                <tr><td colSpan="4" className="py-12 text-center text-gray-400">{loading ? 'Loading...' : 'No attendance records'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MyAttendance;

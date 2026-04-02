import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import MonthlyTrendChart from '../charts/MonthlyTrendChart';

const AttendanceSummary = () => {
  const { user } = useAuth();
  const [monthlyData, setMonthlyData] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMonthly = async () => {
      try {
        const { data } = await API.get(`/attendance/monthly?studentId=${user._id}&year=${year}`);
        setMonthlyData(data);
      } catch (err) {
        toast.error('Failed to load monthly data');
      } finally {
        setLoading(false);
      }
    };
    fetchMonthly();
  }, [user._id, year]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Monthly Summary</h2>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="input-field w-32">
          {[2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div className="glass-card p-6">
        <MonthlyTrendChart data={monthlyData} />
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Month</th>
                <th className="text-center py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Total</th>
                <th className="text-center py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Present</th>
                <th className="text-center py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Absent</th>
                <th className="text-center py-4 px-6 text-xs font-semibold text-gray-500 uppercase">%</th>
              </tr>
            </thead>
            <tbody>
              {monthlyData.filter((m) => m.total > 0).map((m) => (
                <tr key={m.month} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3 px-6 font-medium text-gray-900 dark:text-white">{m.month}</td>
                  <td className="py-3 px-6 text-center text-sm">{m.total}</td>
                  <td className="py-3 px-6 text-center text-sm text-green-600">{m.present}</td>
                  <td className="py-3 px-6 text-center text-sm text-red-600">{m.absent}</td>
                  <td className="py-3 px-6 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${m.percentage >= 75 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {m.percentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceSummary;

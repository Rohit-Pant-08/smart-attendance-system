import { useState } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { HiMail, HiExclamation } from 'react-icons/hi';

const EmailAlerts = () => {
  const [threshold, setThreshold] = useState(75);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSendAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await API.post('/reports/email-alerts', { threshold });
      setResults(data);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send alerts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Email Alerts</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Send attendance alerts to low-attendance students</p>
      </div>

      <div className="glass-card p-6 max-w-lg">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Attendance Threshold (%)</label>
            <input type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)} className="input-field" min="0" max="100" />
          </div>
          <button onClick={handleSendAlerts} disabled={loading} className="btn-danger flex items-center gap-2" id="send-alerts-btn">
            <HiMail className="w-5 h-5" /> {loading ? 'Sending...' : 'Send Alerts'}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-3">Students with attendance below {threshold}% will receive an email alert.</p>
      </div>

      {results && (
        <div className="space-y-4">
          <div className="glass-card p-4">
            <p className="font-medium text-gray-900 dark:text-white">{results.message}</p>
          </div>
          {results.alerts?.length > 0 && (
            <div className="table-container">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Student</th>
                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Email</th>
                    <th className="text-center py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Attendance</th>
                    <th className="text-center py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.alerts.map((a, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="py-3 px-6 font-medium text-gray-900 dark:text-white">{a.student}</td>
                      <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">{a.email}</td>
                      <td className="py-3 px-6 text-center text-sm text-red-600 dark:text-red-400 font-semibold">{a.percentage}%</td>
                      <td className="py-3 px-6 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${a.sent ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {a.sent ? '✓ Sent' : '✗ Failed'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmailAlerts;

import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const SubjectAttendance = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [subjectStats, setSubjectStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: subs } = await API.get('/subjects');
        setSubjects(subs);

        const statsPromises = subs.map(async (sub) => {
          const { data } = await API.get(`/attendance/student/${user._id}?subjectId=${sub._id}`);
          return { subject: sub, stats: data.stats };
        });

        const stats = await Promise.all(statsPromises);
        setSubjectStats(stats);
      } catch (err) {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user._id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Subject-wise Attendance</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subjectStats.map(({ subject, stats }) => (
          <div key={subject._id} className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{subject.name}</h3>
                <p className="text-sm text-primary-500 font-mono">{subject.code}</p>
              </div>
              <span className={`text-2xl font-bold ${stats.percentage >= 75 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {stats.percentage}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-3 rounded-full bg-gray-100 dark:bg-dark-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  stats.percentage >= 75
                    ? 'bg-gradient-to-r from-green-400 to-green-500'
                    : stats.percentage >= 50
                    ? 'bg-gradient-to-r from-yellow-400 to-yellow-500'
                    : 'bg-gradient-to-r from-red-400 to-red-500'
                }`}
                style={{ width: `${stats.percentage}%` }}
              />
            </div>

            <div className="flex items-center justify-between mt-3 text-sm text-gray-500 dark:text-gray-400">
              <span>Present: {stats.present}</span>
              <span>Absent: {stats.absent}</span>
              <span>Total: {stats.total}</span>
            </div>
          </div>
        ))}
        {subjectStats.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">No subjects found</div>
        )}
      </div>
    </div>
  );
};

export default SubjectAttendance;

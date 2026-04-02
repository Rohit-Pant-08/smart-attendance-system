import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { HiCheck, HiX, HiSave } from 'react-icons/hi';

const MarkAttendance = () => {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [subRes, stuRes] = await Promise.all([
          API.get('/subjects'),
          API.get('/students?limit=200'),
        ]);
        setSubjects(subRes.data);
        setStudents(stuRes.data.students);
        setRecords(stuRes.data.students.map((s) => ({ studentId: s._id, name: s.name, rollNumber: s.rollNumber, status: 'present' })));
      } catch (err) {
        toast.error('Failed to load data');
      }
    };
    loadData();
  }, []);

  const toggleStatus = (studentId) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.studentId === studentId
          ? { ...r, status: r.status === 'present' ? 'absent' : 'present' }
          : r
      )
    );
  };

  const markAll = (status) => {
    setRecords((prev) => prev.map((r) => ({ ...r, status })));
  };

  const handleSubmit = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject');
      return;
    }
    setSaving(true);
    try {
      await API.post('/attendance/mark', {
        subjectId: selectedSubject,
        date,
        records: records.map(({ studentId, status }) => ({ studentId, status })),
      });
      toast.success('Attendance saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const presentCount = records.filter((r) => r.status === 'present').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mark Attendance</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Record daily attendance for students</p>
      </div>

      <div className="glass-card p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Subject</label>
            <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="input-field" id="subject-select">
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 dark:bg-green-950/30">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-sm font-medium text-green-700 dark:text-green-400">Present: {presentCount}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-950/30">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-sm font-medium text-red-700 dark:text-red-400">Absent: {absentCount}</span>
        </div>
        <div className="flex-1" />
        <button onClick={() => markAll('present')} className="text-sm px-3 py-1.5 rounded-lg bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 hover:bg-green-200 transition-colors">Mark All Present</button>
        <button onClick={() => markAll('absent')} className="text-sm px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 hover:bg-red-200 transition-colors">Mark All Absent</button>
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Student</th>
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Roll No</th>
                <th className="text-center py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.studentId} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-3 px-6 font-medium text-gray-900 dark:text-white">{r.name}</td>
                  <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">{r.rollNumber || '—'}</td>
                  <td className="py-3 px-6 text-center">
                    <button
                      onClick={() => toggleStatus(r.studentId)}
                      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                        r.status === 'present'
                          ? 'bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400'
                          : 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                      }`}
                    >
                      {r.status === 'present' ? <HiCheck className="w-4 h-4" /> : <HiX className="w-4 h-4" />}
                      {r.status === 'present' ? 'Present' : 'Absent'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={handleSubmit} disabled={saving} className="btn-primary flex items-center gap-2" id="save-attendance-btn">
          <HiSave className="w-5 h-5" /> {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </div>
    </div>
  );
};

export default MarkAttendance;

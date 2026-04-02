import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import SearchFilter from '../common/SearchFilter';
import Pagination from '../common/Pagination';
import { HiPlus, HiPencil, HiTrash, HiX } from 'react-icons/hi';

const StudentManager = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '', department: '' });
  const [loading, setLoading] = useState(false);

  const fetchStudents = async () => {
    try {
      const { data } = await API.get(`/students?page=${page}&limit=10&search=${search}`);
      setStudents(data.students);
      setTotalPages(data.pages);
    } catch (err) {
      toast.error('Failed to fetch students');
    }
  };

  useEffect(() => { fetchStudents(); }, [page, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await API.put(`/students/${editing._id}`, form);
        toast.success('Student updated');
      } else {
        await API.post('/students', { ...form, password: form.password || 'student123' });
        toast.success('Student added');
      }
      setShowModal(false);
      setEditing(null);
      setForm({ name: '', email: '', password: '', rollNumber: '', department: '' });
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await API.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetchStudents();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const openEdit = (student) => {
    setEditing(student);
    setForm({ name: student.name, email: student.email, password: '', rollNumber: student.rollNumber || '', department: student.department || '' });
    setShowModal(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Students</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage student accounts</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ name: '', email: '', password: '', rollNumber: '', department: '' }); setShowModal(true); }} className="btn-primary flex items-center gap-2" id="add-student-btn">
          <HiPlus className="w-5 h-5" /> Add Student
        </button>
      </div>

      <div className="max-w-sm">
        <SearchFilter value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search students..." />
      </div>

      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email</th>
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Roll No</th>
                <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</th>
                <th className="text-right py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-medium">
                        {s.name.charAt(0)}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{s.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600 dark:text-gray-400 text-sm">{s.email}</td>
                  <td className="py-4 px-6 text-gray-600 dark:text-gray-400 text-sm">{s.rollNumber || '—'}</td>
                  <td className="py-4 px-6 text-gray-600 dark:text-gray-400 text-sm">{s.department || '—'}</td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(s)} className="p-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-950/30 text-gray-400 hover:text-primary-500 transition-colors">
                        <HiPencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(s._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-500 transition-colors">
                        <HiTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan="5" className="py-12 text-center text-gray-400">No students found</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editing ? 'Edit' : 'Add'} Student</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"><HiX className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" required />
              {!editing && <input type="password" placeholder="Password (default: student123)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" />}
              <input type="text" placeholder="Roll Number" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} className="input-field" />
              <input type="text" placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1">{loading ? 'Saving...' : editing ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManager;

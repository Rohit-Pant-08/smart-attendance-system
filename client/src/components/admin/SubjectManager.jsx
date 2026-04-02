import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiX } from 'react-icons/hi';

const SubjectManager = () => {
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', department: '' });
  const [loading, setLoading] = useState(false);

  const fetchSubjects = async () => {
    try {
      const { data } = await API.get('/subjects');
      setSubjects(data);
    } catch (err) {
      toast.error('Failed to fetch subjects');
    }
  };

  useEffect(() => { fetchSubjects(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        await API.put(`/subjects/${editing._id}`, form);
        toast.success('Subject updated');
      } else {
        await API.post('/subjects', form);
        toast.success('Subject added');
      }
      setShowModal(false);
      setEditing(null);
      setForm({ name: '', code: '', department: '' });
      fetchSubjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await API.delete(`/subjects/${id}`);
      toast.success('Subject deleted');
      fetchSubjects();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Subjects</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage subjects</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ name: '', code: '', department: '' }); setShowModal(true); }} className="btn-primary flex items-center gap-2" id="add-subject-btn">
          <HiPlus className="w-5 h-5" /> Add Subject
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((s) => (
          <div key={s._id} className="glass-card p-5 hover:scale-[1.02] transition-transform duration-200">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{s.name}</h3>
                <p className="text-sm text-primary-600 dark:text-primary-400 font-mono mt-1">{s.code}</p>
                {s.department && <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{s.department}</p>}
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditing(s); setForm({ name: s.name, code: s.code, department: s.department || '' }); setShowModal(true); }} className="p-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-950/30 text-gray-400 hover:text-primary-500 transition-colors">
                  <HiPencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(s._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-400 hover:text-red-500 transition-colors">
                  <HiTrash className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {subjects.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">No subjects added yet</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editing ? 'Edit' : 'Add'} Subject</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"><HiX className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Subject Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              <input type="text" placeholder="Subject Code (e.g. CS101)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field" required />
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

export default SubjectManager;

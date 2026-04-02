import { useState } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import { HiQrcode, HiRefresh } from 'react-icons/hi';

const QRGenerator = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  useState(() => {
    API.get('/subjects').then(({ data }) => setSubjects(data)).catch(() => {});
  }, []);

  const generateQR = async () => {
    if (!selectedSubject) {
      toast.error('Please select a subject');
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post('/qr/generate', { subjectId: selectedSubject });
      setQrData(data);

      // Countdown timer
      const expiryMs = data.expiryMinutes * 60;
      setTimeLeft(expiryMs);
      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setQrData(null);
            toast('QR code expired', { icon: '⏰' });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      toast.error('Failed to generate QR');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">QR Code Generator</h2>

      <div className="glass-card p-6 max-w-lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Subject</label>
            <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="input-field" id="qr-subject-select">
              <option value="">Choose subject...</option>
              {subjects.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <button onClick={generateQR} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2" id="generate-qr-btn">
            {qrData ? <HiRefresh className="w-5 h-5" /> : <HiQrcode className="w-5 h-5" />}
            {loading ? 'Generating...' : qrData ? 'Regenerate QR' : 'Generate QR Code'}
          </button>
        </div>
      </div>

      {qrData && (
        <div className="glass-card p-8 max-w-lg flex flex-col items-center gap-6 animate-scale-in">
          <div className="p-6 bg-white rounded-2xl shadow-inner">
            <QRCodeSVG
              value={JSON.stringify({
                sessionId: qrData.sessionId,
                subjectId: selectedSubject,
                date: new Date().toISOString().split('T')[0],
              })}
              size={250}
              level="H"
              includeMargin
              fgColor="#1e1b4b"
            />
          </div>

          <div className="text-center">
            <div className={`text-3xl font-bold ${timeLeft <= 60 ? 'text-red-500 animate-pulse' : 'text-primary-600 dark:text-primary-400'}`}>
              {formatTime(timeLeft)}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Time remaining</p>
          </div>

          <p className="text-xs text-gray-400 text-center">
            Students can scan this QR code to mark their attendance. The code will expire automatically.
          </p>
        </div>
      )}
    </div>
  );
};

export default QRGenerator;

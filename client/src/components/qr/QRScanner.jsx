import { useState, useRef, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { HiCamera, HiStop, HiCheckCircle } from 'react-icons/hi';

const QRScanner = () => {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  const startScanning = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setScanning(true);

      // Poll for QR codes using canvas
      intervalRef.current = setInterval(() => {
        captureAndDecode();
      }, 500);
    } catch (err) {
      toast.error('Camera access denied');
    }
  };

  const stopScanning = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (intervalRef.current) clearInterval(intervalRef.current);
    setScanning(false);
  };

  const captureAndDecode = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);

    // Use BarcodeDetector if available
    if ('BarcodeDetector' in window) {
      const detector = new BarcodeDetector({ formats: ['qr_code'] });
      detector.detect(canvas).then((barcodes) => {
        if (barcodes.length > 0) {
          handleQRData(barcodes[0].rawValue);
        }
      }).catch(() => {});
    }
  };

  const handleQRData = async (rawData) => {
    if (processing) return;
    setProcessing(true);
    stopScanning();

    try {
      const data = JSON.parse(rawData);
      const { data: response } = await API.post('/qr/scan', {
        sessionId: data.sessionId,
        subjectId: data.subjectId,
        date: data.date,
      });
      setResult({ success: true, message: response.message });
      toast.success('Attendance marked successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to mark attendance';
      setResult({ success: false, message: msg });
      toast.error(msg);
    } finally {
      setProcessing(false);
    }
  };

  // Manual input fallback
  const [manualCode, setManualCode] = useState('');
  const handleManualSubmit = () => {
    if (manualCode.trim()) {
      handleQRData(manualCode);
    }
  };

  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Scan QR Code</h2>

      <div className="glass-card p-6 max-w-lg mx-auto">
        {!scanning && !result && (
          <div className="text-center space-y-4">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <HiCamera className="w-10 h-10 text-white" />
            </div>
            <p className="text-gray-500 dark:text-gray-400">Scan the QR code displayed by your teacher to mark attendance</p>
            <button onClick={startScanning} className="btn-primary w-full" id="start-scan-btn">
              Start Camera
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-gray-700" /></div>
              <div className="relative flex justify-center"><span className="px-3 bg-white dark:bg-dark-800 text-sm text-gray-400">or paste QR data</span></div>
            </div>

            <div className="flex gap-2">
              <input type="text" value={manualCode} onChange={(e) => setManualCode(e.target.value)} placeholder="Paste QR data..." className="input-field flex-1" />
              <button onClick={handleManualSubmit} className="btn-primary">Submit</button>
            </div>
          </div>
        )}

        {scanning && (
          <div className="space-y-4">
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
              <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
              <div className="absolute inset-0 border-2 border-primary-500/50 rounded-xl" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-primary-400 rounded-xl animate-pulse" />
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <button onClick={stopScanning} className="btn-danger w-full flex items-center justify-center gap-2">
              <HiStop className="w-5 h-5" /> Stop Scanning
            </button>
          </div>
        )}

        {result && (
          <div className={`text-center space-y-4 py-4 ${result.success ? 'text-green-600' : 'text-red-600'}`}>
            <HiCheckCircle className={`w-16 h-16 mx-auto ${result.success ? 'text-green-500' : 'text-red-500'}`} />
            <p className="text-lg font-semibold">{result.message}</p>
            <button onClick={() => setResult(null)} className="btn-secondary">Scan Again</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScanner;

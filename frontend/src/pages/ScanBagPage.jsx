import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import apiClient from '../services/apiClient';

// The QR on the bag encodes https://<app>/pair?t=<token>. Accept that URL,
// or a bare token pasted by hand.
const extractToken = (text) => {
  try {
    const t = new URL(text).searchParams.get('t');
    if (t) return t;
  } catch {
    /* not a URL */
  }
  return /^[A-Za-z0-9_-]{20,}$/.test(text.trim()) ? text.trim() : null;
};

/**
 * In-app camera scanner for the dynamic QR shown on a SmartClip's OLED.
 * Scanning claims the one-time token, which starts the shopping session on
 * that bag for the logged-in user. Camera access needs HTTPS (or localhost).
 */
export default function ScanBagPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('starting'); // starting | scanning | pairing | done | error
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState('');
  const scannerRef = useRef(null);
  const handled = useRef(false);

  const claim = async (token) => {
    if (handled.current) return;
    handled.current = true;
    setStatus('pairing');
    try {
      await stopScanner();
      const res = await apiClient.post('/devices/pair', { token });
      setStatus('done');
      setMessage(res?.message || 'Bag connected');
      setTimeout(() => navigate('/bag', { replace: true }), 1000);
    } catch (err) {
      handled.current = false;
      setStatus('error');
      setMessage(err.message);
    }
  };

  const stopScanner = async () => {
    const s = scannerRef.current;
    scannerRef.current = null;
    if (s) {
      try {
        if (s.isScanning) await s.stop();
        s.clear();
      } catch {
        /* already stopped */
      }
    }
  };

  const startScanner = async () => {
    handled.current = false;
    setMessage('');
    setStatus('starting');

    if (!window.isSecureContext) {
      setStatus('error');
      setMessage('Camera needs a secure (https) connection. Open this site with https://, or paste the bag link below.');
      return;
    }

    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (text) => {
          const token = extractToken(text);
          if (token) claim(token);
        },
        () => {} // per-frame "no QR found" noise
      );
      setStatus('scanning');
    } catch (err) {
      setStatus('error');
      setMessage(`Could not open the camera (${err?.message || err}). Allow camera permission, or paste the bag link below.`);
    }
  };

  useEffect(() => {
    startScanner();
    return () => {
      stopScanner();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submitManual = (e) => {
    e.preventDefault();
    const token = extractToken(manual);
    if (!token) {
      setStatus('error');
      setMessage('That does not look like a bag QR link.');
      return;
    }
    claim(token);
  };

  return (
    <div className="max-w-md mx-auto py-8 px-4">
      <div className="bg-white rounded-3xl shadow-lg border border-slate-200 p-6 text-center space-y-4">
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center justify-center gap-2">
          <Camera className="w-5 h-5 text-brand-600" /> Scan your SmartClip
        </h1>
        <p className="text-sm text-slate-500">Point the camera at the QR code on the bag&apos;s display.</p>

        <div id="qr-reader" className="w-full overflow-hidden rounded-2xl bg-slate-900 min-h-[260px]" />

        {status === 'starting' && <p className="text-sm text-slate-500">Starting camera...</p>}
        {status === 'pairing' && (
          <p className="text-sm font-bold text-brand-600 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Connecting to your bag...
          </p>
        )}
        {status === 'done' && (
          <p className="text-sm font-bold text-emerald-600 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {message}
          </p>
        )}
        {status === 'error' && (
          <div className="space-y-2">
            <p className="text-sm text-red-600 flex items-start justify-center gap-2">
              <XCircle className="w-4 h-4 mt-0.5 shrink-0" /> <span>{message}</span>
            </p>
            <button onClick={startScanner} className="text-sm font-bold text-brand-600">Try camera again</button>
          </div>
        )}

        <form onSubmit={submitManual} className="pt-2 border-t border-slate-100 space-y-2">
          <p className="text-xs text-slate-400">No camera? Paste the bag link instead</p>
          <div className="flex gap-2">
            <input
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              placeholder="https://.../pair?t=..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-brand-500"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-bold">Connect</button>
          </div>
        </form>
      </div>
    </div>
  );
}

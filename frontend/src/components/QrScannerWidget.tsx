import React, { useEffect, useRef, useState } from 'react';
import { Camera, QrCode, X } from 'lucide-react';

interface QrScannerWidgetProps {
  onDetected: (qrRaw: string) => void;
  busy?: boolean;
}

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<{ rawValue?: string }[]>;
}

export const QrScannerWidget: React.FC<QrScannerWidgetProps> = ({
  onDetected,
  busy = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStatus, setCameraStatus] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);

  const stopCamera = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleOpenCamera = async () => {
    setCameraStatus(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('Camera scanning is not available in this browser. Use the helper link below to enter a badge code.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);

      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);

      const DetectorCtor = (
        window as unknown as {
          BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
        }
      ).BarcodeDetector;

      if (!DetectorCtor) {
        setCameraStatus(
          'Camera is open. Automatic QR detection requires Chrome/Android BarcodeDetector; use the helper link below if needed.'
        );
        return;
      }

      const detector = new DetectorCtor({ formats: ['qr_code'] });
      const scanLoop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          if (videoRef.current.readyState >= 2) {
            const results = await detector.detect(videoRef.current);
            const raw = results[0]?.rawValue;
            if (raw) {
              stopCamera();
              onDetected(raw);
              return;
            }
          }
        } catch {
          // Continue scanning frame
        }
        if (streamRef.current) {
          window.setTimeout(() => void scanLoop(), 350);
        }
      };
      void scanLoop();
    } catch {
      setCameraStatus(
        'Camera permission was declined or unavailable. You can enter a badge code using the helper link below.'
      );
      stopCamera();
    }
  };

  const handleSubmitManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onDetected(manualCode.trim());
  };

  return (
    <div className="space-y-4">
      {!cameraOpen ? (
        <button
          type="button"
          onClick={() => void handleOpenCamera()}
          disabled={busy}
          className="w-full py-4 px-5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-base font-semibold rounded-xl flex items-center justify-center gap-2.5 cursor-pointer min-h-[56px] transition-colors shadow-xs"
        >
          <Camera className="w-5 h-5 shrink-0" />
          <span>Scan Printed Patient QR Badge</span>
        </button>
      ) : (
        <div className="space-y-3 border border-stone-200 rounded-xl p-3 bg-stone-900">
          <div className="flex items-center justify-between text-xs text-stone-200 px-1">
            <span>Point camera at the printed Patient QR Badge</span>
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-stone-800 rounded-md hover:bg-stone-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>
          </div>
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full rounded-lg max-h-56 object-cover bg-black"
          />
        </div>
      )}

      {cameraStatus && (
        <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          {cameraStatus}
        </p>
      )}

      <div className="pt-2 border-t border-stone-200/80 text-center">
        <button
          type="button"
          onClick={() => setShowManualEntry((v) => !v)}
          className="text-xs font-medium text-stone-500 hover:text-teal-800 underline underline-offset-4 cursor-pointer py-1"
        >
          Helper: Enter manual badge code
        </button>

        {showManualEntry && (
          <form onSubmit={handleSubmitManual} className="mt-3 space-y-2 text-left bg-[#FAF7F2] border border-stone-200 rounded-xl p-3.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <QrCode className="w-3.5 h-3.5 text-amber-600" />
              <span>Enter printed Badge Code (for shared tablets without camera)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g., BADGE-7K9M-2P"
                className="flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-mono uppercase tracking-wider text-stone-900"
              />
              <button
                type="submit"
                disabled={busy || !manualCode.trim()}
                className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-semibold rounded-xl cursor-pointer shrink-0"
              >
                Open
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

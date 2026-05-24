import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Simulated camera vitals scan for demo purposes
 * Generates random SpO2, HR, and BP readings after 3s animation
 */
export default function VitalsModal({ isOpen, onClose, onComplete }) {
  const { t } = useLanguage();
  const [scanning, setScanning] = useState(false);
  const [vitals, setVitals] = useState(null);
  const timerRef = useRef(null);

  // Reset modal state each time it opens
  useEffect(() => {
    if (isOpen) {
      setScanning(false);
      setVitals(null);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isOpen]);

  // Lock body scroll while modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const startScan = () => {
    setScanning(true);
    setVitals(null);

    timerRef.current = setTimeout(() => {
      const result = {
        spo2: Math.floor(Math.random() * 6) + 94,
        heartRate: Math.floor(Math.random() * 28) + 68,
        bp: `${Math.floor(Math.random() * 21) + 110}/${Math.floor(Math.random() * 16) + 70}`,
      };
      setVitals(result);
      setScanning(false);
    }, 3000);
  };

  const handleConfirm = () => {
    if (vitals) onComplete?.(vitals);
    onClose?.();
  };

  const handleClose = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setScanning(false);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('cameraVitals')}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1B4F72] text-white p-4 flex justify-between items-center">
          <h3 className="font-bold text-lg">📷 {t('cameraVitals')}</h3>
          <button
            type="button"
            onClick={handleClose}
            className="text-2xl leading-none w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          <div className="relative bg-gray-900 rounded-xl h-48 flex items-center justify-center overflow-hidden mb-4">
            {scanning ? (
              <>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 border-4 border-[#27AE60] rounded-full animate-ping opacity-50" />
                </div>
                <div className="absolute left-0 right-0 h-0.5 bg-[#27AE60] scan-line" />
                <p className="text-white text-sm z-10 font-medium">{t('scanning')}</p>
              </>
            ) : vitals ? (
              <div className="text-center text-white">
                <p className="text-4xl font-bold text-[#27AE60]">{vitals.spo2}%</p>
                <p className="text-sm mt-1 opacity-80">SpO2 detected</p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-4xl mb-2">📸</p>
                <p className="text-gray-400 text-sm">Point camera at finger</p>
              </div>
            )}
          </div>

          {vitals && (
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-green-50 rounded-lg p-3 text-center border border-green-100">
                <p className="text-2xl font-bold text-[#27AE60]">{vitals.spo2}%</p>
                <p className="text-xs text-gray-500">SpO2</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-100">
                <p className="text-2xl font-bold text-[#1B4F72]">{vitals.heartRate}</p>
                <p className="text-xs text-gray-500">HR bpm</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-3 text-center border border-orange-100">
                <p className="text-lg font-bold text-[#F39C12]">{vitals.bp}</p>
                <p className="text-xs text-gray-500">BP mmHg</p>
              </div>
            </div>
          )}

          <p className="text-xs text-gray-400 text-center mb-4 italic">
            ⚠ {t('screeningEstimate')}
          </p>

          {!vitals && !scanning && (
            <button
              type="button"
              onClick={startScan}
              className="w-full py-4 bg-[#1B4F72] text-white rounded-xl font-semibold text-lg active:scale-[0.98] transition-transform"
            >
              ▶ Start Scan
            </button>
          )}

          {scanning && (
            <button
              type="button"
              disabled
              className="w-full py-4 bg-gray-300 text-gray-500 rounded-xl font-semibold text-lg cursor-not-allowed"
            >
              {t('scanning')}
            </button>
          )}

          {vitals && !scanning && (
            <button
              type="button"
              onClick={handleConfirm}
              className="w-full py-4 bg-[#27AE60] text-white rounded-xl font-semibold text-lg active:scale-[0.98] transition-transform"
            >
              ✓ Use These Readings
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useOffline } from '../context/OfflineContext';
import { useLanguage } from '../context/LanguageContext';

export default function OfflineBanner() {
  const { isOnline, pendingCount } = useOffline();
  const { t } = useLanguage();

  if (isOnline && pendingCount === 0) return null;

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 px-4 py-2 text-center text-white text-sm font-medium ${
        isOnline ? 'bg-warning' : 'bg-danger'
      }`}
    >
      {!isOnline ? (
        <span>⚠ {t('offline')} — Data will be saved locally</span>
      ) : (
        <span>⏳ {pendingCount} {t('pendingSync')}</span>
      )}
    </div>
  );
}

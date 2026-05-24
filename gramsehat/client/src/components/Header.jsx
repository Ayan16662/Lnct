import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Header({ title, showBack = false }) {
  const { t, lang, toggleLang } = useLanguage();
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-primary text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-40">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            className="text-2xl leading-none p-1"
            aria-label={t('back')}
          >
            ←
          </button>
        )}
        <div>
          <h1 className="text-lg font-bold">{title || t('appName')}</h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleLang}
          className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium"
        >
          {lang === 'hi' ? 'EN' : 'हि'}
        </button>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="px-3 py-1 bg-white/20 rounded-full text-sm"
        >
          {t('logout')}
        </button>
      </div>
    </header>
  );
}

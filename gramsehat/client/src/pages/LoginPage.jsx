import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { authAPI } from '../services/api';

export default function LoginPage() {
  const [role, setRole] = useState('asha');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { t, lang, toggleLang } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const credentials =
        role === 'asha'
          ? { role, phone, pin }
          : { role, email, password };

      const { data } = await authAPI.login(credentials);
      login(data.token, data.user);
      toast.success(`Welcome, ${data.user.name}!`);

      const routes = { asha: '/dashboard', doctor: '/doctor', admin: '/admin' };
      navigate(routes[data.user.role]);
    } catch (error) {
      const msg = error.response?.data?.message
        || (error.code === 'ERR_NETWORK' ? 'Backend not running — start server on port 5000' : 'Login failed');
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'asha', label: t('ashaLogin'), icon: '👩‍⚕️' },
    { id: 'doctor', label: t('doctorLogin'), icon: '👨‍⚕️' },
    { id: 'admin', label: t('adminLogin'), icon: '🏛️' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-primary-light flex flex-col">
      {/* Language toggle */}
      <div className="flex justify-end p-4">
        <button
          onClick={toggleLang}
          className="px-4 py-2 bg-white/20 text-white rounded-full text-sm font-medium"
        >
          {lang === 'hi' ? 'English' : 'हिंदी'}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🏥</div>
          <h1 className="text-3xl font-bold text-white">{t('appName')}</h1>
          <p className="text-blue-200 mt-1">{t('tagline')}</p>
        </div>

        {/* Role tabs */}
        <div className="flex gap-2 mb-6 w-full max-w-sm">
          {roles.map((r) => (
            <button
              key={r.id}
              onClick={() => setRole(r.id)}
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                role === r.id
                  ? 'bg-white text-primary shadow-lg'
                  : 'bg-white/20 text-white'
              }`}
            >
              <span className="block text-xl mb-1">{r.icon}</span>
              {r.label}
            </button>
          ))}
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
          {role === 'asha' ? (
            <>
              <input
                type="tel"
                placeholder={t('phone')}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-4 rounded-xl text-lg border-0 shadow-md focus:ring-2 focus:ring-success outline-none"
                required
              />
              <input
                type="password"
                placeholder={t('pin')}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full px-4 py-4 rounded-xl text-lg border-0 shadow-md focus:ring-2 focus:ring-success outline-none"
                required
                maxLength={4}
              />
            </>
          ) : (
            <>
              <input
                type="email"
                placeholder={t('email')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-4 rounded-xl text-lg border-0 shadow-md focus:ring-2 focus:ring-success outline-none"
                required
              />
              <input
                type="password"
                placeholder={t('password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-4 rounded-xl text-lg border-0 shadow-md focus:ring-2 focus:ring-success outline-none"
                required
              />
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-success text-white rounded-xl text-lg font-bold shadow-lg hover:bg-green-600 transition-colors disabled:opacity-60"
          >
            {loading ? t('loading') : t('login')}
          </button>
        </form>

        {/* Demo credentials hint */}
        <div className="mt-6 text-center text-blue-200 text-xs space-y-1">
          <p>Demo: ASHA 9876543210 / 1234</p>
          <p>Doctor: doctor@gramsehat.in / admin123</p>
          <p>Admin: admin@gramsehat.in / admin123</p>
        </div>
      </div>
    </div>
  );
}

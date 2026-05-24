import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useOffline } from '../context/OfflineContext';
import { patientAPI } from '../services/api';
import Header from '../components/Header';
import TriageBadge from '../components/TriageBadge';

export default function AshaDashboard() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { t } = useLanguage();
  const { isOnline, pendingCount } = useOffline();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const { data } = await patientAPI.getAll();
      const today = new Date().toDateString();
      const todayPatients = data.filter(
        (p) => new Date(p.createdAt).toDateString() === today
      );
      setPatients(todayPatients);
    } catch {
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <Header title={`${t('appName')} — ${user?.name}`} />

      <div className="p-4 space-y-4">
        {/* Sync status bar */}
        <div className="flex items-center justify-between bg-white rounded-xl p-3 shadow-sm">
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${isOnline ? 'bg-success' : 'bg-danger'}`} />
            <span className="text-sm font-medium">
              {t('syncStatus')}: {isOnline ? t('online') : t('offline')}
            </span>
          </div>
          {pendingCount > 0 && (
            <span className="bg-danger text-white text-xs px-2 py-1 rounded-full font-bold">
              {pendingCount} {t('pendingSync')}
            </span>
          )}
        </div>

        {/* New Patient button - prominent */}
        <button
          onClick={() => navigate('/new-patient')}
          className="w-full py-6 bg-success text-white rounded-2xl text-xl font-bold shadow-lg flex items-center justify-center gap-3 hover:bg-green-600 transition-colors"
        >
          <span className="text-3xl">➕</span>
          {t('newPatient')}
        </button>

        {/* Today's patients */}
        <div>
          <h2 className="text-lg font-bold text-primary mb-3">{t('todayPatients')}</h2>

          {loading ? (
            <p className="text-gray-400 text-center py-8">{t('loading')}</p>
          ) : patients.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center text-gray-400 shadow-sm">
              <span className="text-4xl block mb-2">📋</span>
              {t('noPatients')}
            </div>
          ) : (
            <div className="space-y-3">
              {patients.map((p) => (
                <div
                  key={p._id}
                  onClick={() => navigate(`/triage/${p._id}`, { state: { patient: p } })}
                  className="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{p.name}</p>
                    <p className="text-sm text-gray-500">
                      {p.age}y • {p.gender} • {p.village}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {p.symptoms?.slice(0, 3).join(', ')}
                    </p>
                  </div>
                  <TriageBadge triage={p.triage} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

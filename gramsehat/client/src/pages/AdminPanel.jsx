import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dashboardAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';

const COLORS = ['#27AE60', '#F39C12', '#E74C3C'];

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const triagePie = stats
    ? [
        { name: 'GREEN', value: stats.triageCounts?.GREEN || 0 },
        { name: 'YELLOW', value: stats.triageCounts?.YELLOW || 0 },
        { name: 'RED', value: stats.triageCounts?.RED || 0 },
      ]
    : [];

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <Header title={t('districtOverview')} />

      <div className="p-4 max-w-4xl mx-auto space-y-4">
        {loading ? (
          <p className="text-center py-12 text-gray-400">{t('loading')}</p>
        ) : stats ? (
          <>
            {/* Stats cards */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: t('totalPatients'), value: stats.totalPatients, icon: '👥', color: 'bg-primary' },
                { label: t('ashasActive'), value: stats.ashasActive, icon: '👩‍⚕️', color: 'bg-success' },
                { label: t('outbreaks'), value: stats.outbreakCount, icon: '🚨', color: 'bg-danger' },
              ].map((card) => (
                <div key={card.label} className={`${card.color} text-white rounded-xl p-4 text-center shadow-md`}>
                  <span className="text-2xl">{card.icon}</span>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                  <p className="text-xs opacity-80">{card.label}</p>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Triage pie chart */}
              <div className="bg-white rounded-xl shadow-sm p-4">
                <h3 className="font-bold text-primary mb-3">Triage Overview</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={triagePie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                      {triagePie.map((_, i) => (
                        <Cell key={i} fill={COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Today's patients */}
              <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col justify-center items-center">
                <p className="text-gray-500 text-sm">Patients Today</p>
                <p className="text-5xl font-bold text-primary">{stats.patientsToday}</p>
                <p className="text-sm text-gray-400 mt-1">District: {stats.district}</p>
              </div>
            </div>

            {/* Village performance table */}
            <div className="bg-white rounded-xl shadow-sm p-4 overflow-x-auto">
              <h3 className="font-bold text-primary mb-3">{t('villagePerformance')}</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-left">
                    <th className="py-2 pr-4">Village</th>
                    <th className="py-2 px-2 text-center">Total</th>
                    <th className="py-2 px-2 text-center text-success">🟢</th>
                    <th className="py-2 px-2 text-center text-warning">🟡</th>
                    <th className="py-2 px-2 text-center text-danger">🔴</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.villageStats?.map((v) => (
                    <tr key={v._id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{v._id}</td>
                      <td className="py-3 px-2 text-center font-bold">{v.total}</td>
                      <td className="py-3 px-2 text-center text-success">{v.green}</td>
                      <td className="py-3 px-2 text-center text-warning">{v.yellow}</td>
                      <td className="py-3 px-2 text-center text-danger">{v.red}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Outbreak alerts */}
            {stats.outbreaks?.length > 0 && (
              <div className="bg-red-50 border-2 border-danger rounded-xl p-4">
                <h3 className="font-bold text-danger mb-3">🚨 Active Outbreaks</h3>
                {stats.outbreaks.map((o, i) => (
                  <div key={i} className="bg-white rounded-lg p-3 mb-2">
                    <p className="font-semibold">{o.village}</p>
                    <p className="text-sm">{o.alert_level} — {o.suspected_disease}</p>
                    <p className="text-xs text-gray-500 mt-1">{o.recommendation}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-center text-gray-400">Failed to load stats</p>
        )}
      </div>
    </div>
  );
}

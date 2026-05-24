import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { patientAPI, outbreakAPI, dashboardAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import TriageBadge from '../components/TriageBadge';

const TRIAGE_COLORS = { GREEN: '#27AE60', YELLOW: '#F39C12', RED: '#E74C3C' };

export default function DoctorDashboard() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [outbreaks, setOutbreaks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [patientsRes, heatmapRes, statsRes] = await Promise.all([
        patientAPI.getAll(),
        dashboardAPI.getHeatmap(),
        dashboardAPI.getStats(),
      ]);
      setPatients(patientsRes.data);
      setHeatmap(heatmapRes.data);
      setOutbreaks(statsRes.data.outbreaks || []);
    } catch {
      // Demo fallback
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const triageData = ['GREEN', 'YELLOW', 'RED'].map((level) => ({
    name: level,
    count: patients.filter((p) => p.triage === level).length,
    fill: TRIAGE_COLORS[level],
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={`${t('doctorLogin')} Dashboard`} />

      <div className="p-4 space-y-4 max-w-6xl mx-auto">
        {/* Outbreak alerts panel */}
        {outbreaks.length > 0 && (
          <div className="bg-red-50 border-2 border-danger rounded-xl p-4">
            <h3 className="font-bold text-danger text-lg mb-2">🚨 {t('outbreakAlerts')}</h3>
            {outbreaks.map((o, i) => (
              <div
                key={i}
                onClick={() => navigate(`/outbreak/${encodeURIComponent(o.village)}`)}
                className="bg-white rounded-lg p-3 mb-2 cursor-pointer hover:shadow-md"
              >
                <p className="font-semibold">{o.village}</p>
                <p className="text-sm text-danger">
                  {o.alert_level} — {o.suspected_disease} ({o.patient_count} patients)
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {/* Patient list */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-bold text-primary mb-3">{t('patientList')}</h3>
            {loading ? (
              <p className="text-gray-400">{t('loading')}</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {patients.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => setSelectedPatient(p)}
                    className={`p-3 rounded-lg cursor-pointer border ${
                      selectedPatient?._id === p._id
                        ? 'border-primary bg-blue-50'
                        : 'border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.village} • {p.age}y</p>
                      </div>
                      <TriageBadge triage={p.triage} size="sm" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Patient detail / history */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-bold text-primary mb-3">{t('history')}</h3>
            {selectedPatient ? (
              <div className="space-y-3">
                <div>
                  <p className="font-bold text-lg">{selectedPatient.name}</p>
                  <p className="text-gray-500 text-sm">
                    {selectedPatient.age}y • {selectedPatient.gender} • {selectedPatient.village}
                  </p>
                </div>
                <TriageBadge triage={selectedPatient.triage} />
                <p className="text-sm"><strong>{t('reason')}:</strong> {selectedPatient.triageReason}</p>
                <p className="text-sm"><strong>{t('possibleCondition')}:</strong> {selectedPatient.possibleCondition}</p>
                <div>
                  <p className="text-sm font-medium mb-1">{t('symptoms')}:</p>
                  <p className="text-sm text-gray-600">{selectedPatient.symptoms?.join(', ')}</p>
                </div>
                {/* Timeline */}
                <div className="border-l-2 border-primary pl-4 mt-4">
                  <div className="relative">
                    <div className="absolute -left-[21px] w-3 h-3 bg-primary rounded-full" />
                    <p className="text-xs text-gray-400">
                      {new Date(selectedPatient.createdAt).toLocaleString()}
                    </p>
                    <p className="text-sm">Triage: {selectedPatient.triage}</p>
                    <p className="text-sm text-gray-600">{selectedPatient.triageAction}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-400 text-sm">Select a patient to view details</p>
            )}
          </div>
        </div>

        {/* Charts row */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-bold text-primary mb-3">Triage Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={triageData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {triageData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <h3 className="font-bold text-primary mb-3">Village Patient Count</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={heatmap}>
                <XAxis dataKey="village" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#1B4F72" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Village map */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <h3 className="font-bold text-primary mb-3">Village Map</h3>
          <div className="h-64 rounded-lg overflow-hidden">
            <MapContainer center={[25.45, 77.75]} zoom={9} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {heatmap.map((v) => (
                <CircleMarker
                  key={v.village}
                  center={[v.lat, v.lng]}
                  radius={Math.max(v.count * 3, 8)}
                  pathOptions={{
                    color: v.red > 0 ? '#E74C3C' : v.yellow > 0 ? '#F39C12' : '#27AE60',
                    fillOpacity: 0.6,
                  }}
                >
                  <Popup>
                    <strong>{v.village}</strong><br />
                    Total: {v.count}<br />
                    🔴 {v.red} 🟡 {v.yellow} 🟢 {v.green}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

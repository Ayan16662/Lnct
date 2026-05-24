import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { outbreakAPI, dashboardAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';

const ALERT_STYLES = {
  NONE: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'none' },
  WATCH: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'watch' },
  WARNING: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'warning' },
  DANGER: { bg: 'bg-red-100', text: 'text-red-700', label: 'danger' },
};

export default function OutbreakAlertPage() {
  const { village } = useParams();
  const { t } = useLanguage();
  const [outbreak, setOutbreak] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOutbreak();
  }, [village]);

  const loadOutbreak = async () => {
    try {
      const [outbreakRes, heatmapRes] = await Promise.all([
        outbreakAPI.check(village),
        dashboardAPI.getHeatmap(),
      ]);
      setOutbreak(outbreakRes.data);
      setHeatmap(heatmapRes.data);
    } catch {
      setOutbreak(null);
    } finally {
      setLoading(false);
    }
  };

  const alertStyle = ALERT_STYLES[outbreak?.alert_level] || ALERT_STYLES.NONE;

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <Header title={t('outbreakAlerts')} showBack />

      <div className="p-4 max-w-2xl mx-auto space-y-4">
        {loading ? (
          <p className="text-center py-12 text-gray-400">{t('loading')}</p>
        ) : outbreak ? (
          <>
            {/* Alert level banner */}
            <div className={`rounded-2xl p-6 text-center ${alertStyle.bg}`}>
              <p className="text-sm font-medium uppercase tracking-wide">Village: {village}</p>
              <p className={`text-4xl font-bold mt-2 ${alertStyle.text}`}>
                {t(alertStyle.label).toUpperCase()}
              </p>
              {outbreak.outbreak_detected && (
                <p className="text-lg font-semibold mt-2 text-danger">
                  🦠 Outbreak Detected
                </p>
              )}
            </div>

            {/* Details */}
            <div className="bg-white rounded-xl shadow-sm p-4 space-y-4">
              <div>
                <p className="text-sm text-gray-500">{t('alertLevel')}</p>
                <p className="text-xl font-bold">{outbreak.alert_level}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Suspected Disease</p>
                <p className="text-lg font-semibold text-primary">
                  {outbreak.suspected_disease || 'Under investigation'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">{t('affectedCount')}</p>
                <p className="text-2xl font-bold text-danger">{outbreak.patient_count}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">{t('actionRecommendations')}</p>
                <p className="text-base">{outbreak.recommendation}</p>
              </div>
            </div>

            {/* Affected patients list */}
            {outbreak.patients?.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-4">
                <h3 className="font-bold text-primary mb-3">Affected Patients (7 days)</h3>
                <div className="space-y-2">
                  {outbreak.patients.map((p, i) => (
                    <div key={i} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.symptoms?.join(', ')}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-bold text-white ${
                        p.triage === 'RED' ? 'bg-danger' : p.triage === 'YELLOW' ? 'bg-warning' : 'bg-success'
                      }`}>
                        {p.triage}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Village heatmap */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-bold text-primary mb-3">Village Heatmap</h3>
              <div className="h-64 rounded-lg overflow-hidden">
                <MapContainer center={[25.45, 77.75]} zoom={9} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  {heatmap.map((v) => (
                    <CircleMarker
                      key={v.village}
                      center={[v.lat, v.lng]}
                      radius={Math.max(v.count * 4, 10)}
                      pathOptions={{
                        color: v.village.toLowerCase().includes(village.toLowerCase().split(' ')[0])
                          ? '#E74C3C'
                          : '#1B4F72',
                        fillOpacity: 0.7,
                      }}
                    >
                      <Popup>
                        {v.village}: {v.count} patients
                      </Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>
            </div>
          </>
        ) : (
          <p className="text-center text-gray-400">No outbreak data available</p>
        )}
      </div>
    </div>
  );
}

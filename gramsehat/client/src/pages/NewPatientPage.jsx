import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useOffline } from '../context/OfflineContext';
import { patientAPI } from '../services/api';
import Header from '../components/Header';
import VoiceInput from '../components/VoiceInput';
import SymptomChecklist from '../components/SymptomChecklist';
import VitalsModal from '../components/VitalsModal';

export default function NewPatientPage() {
  const { user } = useAuth();
  const { t, lang } = useLanguage();
  const { isOnline, saveOffline } = useOffline();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'male',
    village: user?.village || '',
    symptoms: [],
    duration: 3,
    vitals: null,
  });
  const [showVitals, setShowVitals] = useState(false);
  const [loading, setLoading] = useState(false);
  const [voiceNotes, setVoiceNotes] = useState('');

  const handleSymptomsFromVoice = (detected) => {
    setForm((prev) => ({
      ...prev,
      symptoms: [...new Set([...prev.symptoms, ...detected])],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.symptoms.length === 0) {
      toast.error('Please select at least one symptom');
      return;
    }

    setLoading(true);
    const payload = {
      ...form,
      age: Number(form.age),
      duration: Number(form.duration),
    };

    try {
      if (!isOnline) {
        saveOffline(payload);
        navigate('/dashboard');
        return;
      }

      const { data } = await patientAPI.create(payload);
      toast.success('AI Triage complete!');
      navigate(`/triage/${data._id}`, { state: { patient: data } });
    } catch (error) {
      if (!navigator.onLine) {
        saveOffline(payload);
        navigate('/dashboard');
      } else {
        toast.error(error.response?.data?.message || 'Failed to submit patient');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <Header title={t('newPatient')} showBack />

      <form onSubmit={handleSubmit} className="p-4 space-y-5 max-w-lg mx-auto">
        {/* Basic info */}
        <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
          <input
            type="text"
            placeholder={t('patientName')}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-lg focus:ring-2 focus:ring-primary outline-none"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder={t('age')}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="px-4 py-3 rounded-lg border border-gray-200 text-lg focus:ring-2 focus:ring-primary outline-none"
              required
              min={0}
              max={120}
            />
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="px-4 py-3 rounded-lg border border-gray-200 text-lg focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="male">{t('male')}</option>
              <option value="female">{t('female')}</option>
              <option value="other">{t('other')}</option>
            </select>
          </div>
          <input
            type="text"
            placeholder={t('village')}
            value={form.village}
            onChange={(e) => setForm({ ...form, village: e.target.value })}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-lg focus:ring-2 focus:ring-primary outline-none"
            required
          />
        </div>

        {/* Voice input */}
        <VoiceInput
          onTranscript={setVoiceNotes}
          onSymptomsDetected={handleSymptomsFromVoice}
        />

        {/* Symptoms checklist */}
        <div>
          <h3 className="font-bold text-primary mb-3">{t('symptoms')}</h3>
          <SymptomChecklist
            selected={form.symptoms}
            onChange={(symptoms) => setForm({ ...form, symptoms })}
            lang={lang}
          />
        </div>

        {/* Duration slider */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <label className="font-bold text-primary block mb-2">
            {t('duration')}: <span className="text-success">{form.duration}</span>
          </label>
          <input
            type="range"
            min={1}
            max={30}
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            className="w-full accent-primary h-3"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>1 day</span>
            <span>30 days</span>
          </div>
        </div>

        {/* Camera vitals */}
        <button
          type="button"
          onClick={() => setShowVitals(true)}
          className="w-full py-4 bg-primary text-white rounded-xl font-semibold text-lg flex items-center justify-center gap-2"
        >
          📷 {t('cameraVitals')}
          {form.vitals && <span className="text-success text-sm">✓ Done</span>}
        </button>

        <VitalsModal
          isOpen={showVitals}
          onClose={() => setShowVitals(false)}
          onComplete={(vitals) => {
            setForm((prev) => ({ ...prev, vitals }));
            setShowVitals(false);
            toast.success(`Vitals captured: SpO2 ${vitals.spo2}%, HR ${vitals.heartRate} bpm`);
          }}
        />

        {/* Vitals summary after scan */}
        {form.vitals && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex justify-between items-center text-sm">
            <span className="font-medium text-[#27AE60]">✓ Vitals recorded</span>
            <span className="text-gray-600">
              SpO2 {form.vitals.spo2}% · HR {form.vitals.heartRate} · BP {form.vitals.bp}
            </span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-5 bg-success text-white rounded-2xl text-xl font-bold shadow-lg disabled:opacity-60"
        >
          {loading ? t('loading') : `🤖 ${t('submitTriage')}`}
        </button>
      </form>
    </div>
  );
}

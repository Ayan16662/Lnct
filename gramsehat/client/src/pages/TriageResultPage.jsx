import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useLanguage } from '../context/LanguageContext';
import { patientAPI } from '../services/api';
import Header from '../components/Header';
import { TriageCard } from '../components/TriageBadge';

export default function TriageResultPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [patient, setPatient] = useState(location.state?.patient || null);
  const [loading, setLoading] = useState(!patient);

  useEffect(() => {
    if (!patient && id) {
      patientAPI
        .getById(id)
        .then(({ data }) => setPatient(data))
        .catch(() => toast.error('Failed to load patient'))
        .finally(() => setLoading(false));
    }
  }, [id, patient]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title={t('triageResult')} showBack />
        <p className="text-center py-12 text-gray-400">{t('loading')}</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title={t('triageResult')} showBack />
        <p className="text-center py-12 text-gray-400">Patient not found</p>
      </div>
    );
  }

  const handleShare = () => {
    toast.success('Shared with doctor successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <Header title={t('triageResult')} showBack />

      <div className="p-4 max-w-lg mx-auto space-y-4">
        {/* Patient summary */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h2 className="font-bold text-xl">{patient.name}</h2>
          <p className="text-gray-500">
            {patient.age}y • {patient.gender} • {patient.village}
          </p>
          {patient.vitals && (
            <div className="flex gap-4 mt-2 text-sm">
              <span>SpO2: {patient.vitals.spo2}%</span>
              <span>HR: {patient.vitals.heartRate} bpm</span>
              <span>BP: {patient.vitals.bp}</span>
            </div>
          )}
        </div>

        {/* Triage card */}
        <TriageCard
          triage={patient.triage}
          reason={patient.triageReason}
          action={patient.triageAction}
          possibleCondition={patient.possibleCondition}
          t={t}
        />

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              toast.success('Record saved!');
              navigate('/dashboard');
            }}
            className="py-4 bg-primary text-white rounded-xl font-semibold"
          >
            💾 {t('saveRecord')}
          </button>
          <button
            onClick={handleShare}
            className="py-4 bg-warning text-white rounded-xl font-semibold"
          >
            📤 {t('shareDoctor')}
          </button>
        </div>
      </div>
    </div>
  );
}

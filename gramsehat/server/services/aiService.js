const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

/**
 * Call AI service for patient triage classification
 */
async function getTriageResult(patientData) {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/triage`, patientData, {
      timeout: 30000,
    });
    return response.data;
  } catch (error) {
  // Fallback when AI service is unavailable
    console.error('AI triage service error:', error.message);
    return getFallbackTriage(patientData);
  }
}

/**
 * Call AI service for outbreak detection in a village
 */
async function checkOutbreak(patientList) {
  try {
    const response = await axios.post(
      `${AI_SERVICE_URL}/outbreak`,
      { patients: patientList },
      { timeout: 30000 }
    );
    return response.data;
  } catch (error) {
    console.error('AI outbreak service error:', error.message);
    return getFallbackOutbreak(patientList);
  }
}

/**
 * Rule-based fallback triage when AI is offline
 */
function getFallbackTriage({ symptoms = [], duration, age, vitals = {} }) {
  const symptomStr = symptoms.join(' ').toLowerCase();
  const spo2 = vitals.spo2 || 97;
  const hr = vitals.heartRate || 80;

  let triage = 'GREEN';
  let reason = 'लक्षण हल्के हैं, घर पर देखभाल पर्याप्त है';
  let action = 'पर्याप्त आराम और तरल पदार्थ दें, 2 दिन में फिर जांच करें';
  let possible_condition = 'सामान्य viral infection';

  if (
    spo2 < 92 ||
    hr > 120 ||
    symptomStr.includes('chest pain') ||
    symptomStr.includes('breathing')
  ) {
    triage = 'RED';
    reason = 'गंभीर लक्षण — तुरंत चिकित्सा सहायता आवश्यक';
    action = 'तुरंत नजदीकी PHC/अस्पताल भेजें';
    possible_condition = 'respiratory distress';
  } else if (
    duration > 5 ||
    symptomStr.includes('fever') ||
    symptomStr.includes('cough') ||
    spo2 < 95
  ) {
    triage = 'YELLOW';
    reason = 'लक्षण मध्यम हैं, डॉक्टर से परामर्श आवश्यक';
    action = '24 घंटे में PHC ले जाएं';
    possible_condition = 'respiratory infection';
  }

  return { triage, reason, action, possible_condition };
}

/**
 * Rule-based fallback outbreak detection
 */
function getFallbackOutbreak(patientList) {
  if (patientList.length < 3) {
    return {
      outbreak_detected: false,
      alert_level: 'NONE',
      suspected_disease: '',
      recommendation: 'No outbreak detected',
    };
  }

  const feverCoughCount = patientList.filter((p) => {
    const syms = (p.symptoms || []).map((s) => s.toLowerCase());
    return syms.includes('fever') && syms.includes('cough');
  }).length;

  if (feverCoughCount >= 3) {
    return {
      outbreak_detected: true,
      alert_level: 'WARNING',
      suspected_disease: 'Influenza-like illness',
      recommendation: 'Activate village surveillance, notify district health officer',
    };
  }

  return {
    outbreak_detected: false,
    alert_level: 'WATCH',
    suspected_disease: '',
    recommendation: 'Continue monitoring',
  };
}

module.exports = { getTriageResult, checkOutbreak };

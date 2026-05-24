/**
 * In-memory demo store — used when MongoDB is unavailable (DEMO_MODE=true)
 * Allows login and full app flow without Atlas setup
 */

const ASHA_ID = 'demo-asha-1';

const demoUsers = {
  asha: {
    id: ASHA_ID,
    name: 'Sunita Devi',
    phone: '9876543210',
    pin: '1234',
    village: 'Bamori village',
    district: 'Shivpuri',
    role: 'asha',
  },
  doctor: {
    id: 'demo-doctor-1',
    name: 'Dr. Rajesh Sharma',
    email: 'doctor@gramsehat.in',
    password: 'admin123',
    district: 'Shivpuri',
    role: 'doctor',
  },
  admin: {
    id: 'demo-admin-1',
    name: 'Admin User',
    email: 'admin@gramsehat.in',
    password: 'admin123',
    district: 'Shivpuri',
    role: 'admin',
  },
};

let demoPatients = [
  {
    _id: 'demo-p1',
    name: 'Ram Kumar',
    age: 45,
    gender: 'male',
    village: 'Bamori village',
    district: 'Shivpuri',
    symptoms: ['fever', 'cough', 'fatigue'],
    duration: 4,
    vitals: { spo2: 96, heartRate: 88, bp: '120/80' },
    triage: 'YELLOW',
    triageReason: 'बुखार और खांसी 4 दिन से — डॉक्टर से मिलें',
    triageAction: '24 घंटे में PHC ले जाएं',
    possibleCondition: 'respiratory infection',
    ashaId: { _id: ASHA_ID, name: 'Sunita Devi', village: 'Bamori village' },
    createdAt: new Date().toISOString(),
    synced: true,
  },
  {
    _id: 'demo-p2',
    name: 'Geeta Bai',
    age: 32,
    gender: 'female',
    village: 'Bamori village',
    district: 'Shivpuri',
    symptoms: ['fever', 'cough', 'headache'],
    duration: 3,
    vitals: { spo2: 95, heartRate: 92, bp: '118/76' },
    triage: 'YELLOW',
    triageReason: 'बुखार और खांसी — निगरानी आवश्यक',
    triageAction: 'PHC में जांच करवाएं',
    possibleCondition: 'Influenza-like illness',
    ashaId: { _id: ASHA_ID, name: 'Sunita Devi', village: 'Bamori village' },
    createdAt: new Date().toISOString(),
    synced: true,
  },
  {
    _id: 'demo-p3',
    name: 'Mohan Lal',
    age: 58,
    gender: 'male',
    village: 'Bamori village',
    district: 'Shivpuri',
    symptoms: ['fever', 'cough', 'body ache'],
    duration: 5,
    vitals: { spo2: 94, heartRate: 95, bp: '130/85' },
    triage: 'YELLOW',
    triageReason: 'लंबे समय से बुखार — चिकित्सा परामर्श जरूरी',
    triageAction: 'तुरंत PHC ले जाएं',
    possibleCondition: 'Influenza-like illness',
    ashaId: { _id: ASHA_ID, name: 'Sunita Devi', village: 'Bamori village' },
    createdAt: new Date().toISOString(),
    synced: true,
  },
  {
    _id: 'demo-p4',
    name: 'Priya Sharma',
    age: 8,
    gender: 'female',
    village: 'Karera village',
    district: 'Shivpuri',
    symptoms: ['mild cough'],
    duration: 2,
    vitals: { spo2: 98, heartRate: 78, bp: '110/70' },
    triage: 'GREEN',
    triageReason: 'हल्की खांसी — घर पर देखभाल पर्याप्त',
    triageAction: 'आराम करें, गर्म पानी पिएं',
    possibleCondition: 'common cold',
    ashaId: { _id: ASHA_ID, name: 'Sunita Devi', village: 'Bamori village' },
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    synced: true,
  },
  {
    _id: 'demo-p5',
    name: 'Ramesh Patel',
    age: 50,
    gender: 'male',
    village: 'Pichhore village',
    district: 'Shivpuri',
    symptoms: ['chest pain', 'breathing difficulty', 'fever'],
    duration: 2,
    vitals: { spo2: 89, heartRate: 115, bp: '140/90' },
    triage: 'RED',
    triageReason: 'गंभीर — सांस लेने में कठिनाई',
    triageAction: 'तुरंत अस्पताल भेजें',
    possibleCondition: 'respiratory distress',
    ashaId: { _id: ASHA_ID, name: 'Sunita Devi', village: 'Bamori village' },
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    synced: true,
  },
];

function loginDemo(role, { phone, pin, email, password }) {
  if (role === 'asha') {
    const user = demoUsers.asha;
    if (phone === user.phone && pin === user.pin) {
      return { id: user.id, name: user.name, phone: user.phone, village: user.village, district: user.district, role: 'asha' };
    }
    return null;
  }
  if (role === 'doctor') {
    const user = demoUsers.doctor;
    if (email === user.email && password === user.password) {
      return { id: user.id, name: user.name, email: user.email, district: user.district, role: 'doctor' };
    }
    return null;
  }
  if (role === 'admin') {
    const user = demoUsers.admin;
    if (email === user.email && password === user.password) {
      return { id: user.id, name: user.name, email: user.email, district: user.district, role: 'admin' };
    }
    return null;
  }
  return null;
}

function getPatients(user) {
  if (user.role === 'asha') {
    return demoPatients.filter((p) => p.ashaId._id === user.id || p.ashaId === user.id);
  }
  return [...demoPatients];
}

function getPatientById(id) {
  return demoPatients.find((p) => p._id === id) || null;
}

function createPatient(data, userId) {
  const patient = {
    _id: `demo-p${Date.now()}`,
    ...data,
    district: data.district || 'Shivpuri',
    ashaId: { _id: ASHA_ID, name: 'Sunita Devi', village: 'Bamori village' },
    createdAt: new Date().toISOString(),
    synced: true,
  };
  demoPatients.unshift(patient);
  return patient;
}

function getDashboardStats() {
  const triageCounts = { GREEN: 0, YELLOW: 0, RED: 0 };
  demoPatients.forEach((p) => {
    if (p.triage) triageCounts[p.triage] = (triageCounts[p.triage] || 0) + 1;
  });

  const villageMap = {};
  demoPatients.forEach((p) => {
    if (!villageMap[p.village]) {
      villageMap[p.village] = { _id: p.village, total: 0, green: 0, yellow: 0, red: 0 };
    }
    villageMap[p.village].total++;
    if (p.triage === 'GREEN') villageMap[p.village].green++;
    if (p.triage === 'YELLOW') villageMap[p.village].yellow++;
    if (p.triage === 'RED') villageMap[p.village].red++;
  });

  const bamoriPatients = demoPatients.filter((p) => p.village === 'Bamori village');

  return {
    district: 'Shivpuri',
    totalPatients: demoPatients.length,
    patientsToday: demoPatients.filter((p) => new Date(p.createdAt).toDateString() === new Date().toDateString()).length,
    ashasActive: 1,
    triageCounts,
    villageStats: Object.values(villageMap),
    outbreaks: bamoriPatients.length >= 3 ? [{
      village: 'Bamori village',
      outbreak_detected: true,
      alert_level: 'WARNING',
      suspected_disease: 'Influenza-like illness',
      recommendation: 'Activate village surveillance, notify district health officer',
      patient_count: bamoriPatients.length,
    }] : [],
    outbreakCount: bamoriPatients.length >= 3 ? 1 : 0,
  };
}

function getHeatmap() {
  const villageCoords = {
    'Bamori village': { lat: 25.4231, lng: 77.6603 },
    'Karera village': { lat: 25.4589, lng: 78.1345 },
    'Pichhore village': { lat: 25.5123, lng: 77.8234 },
  };

  const villageMap = {};
  demoPatients.forEach((p) => {
    if (!villageMap[p.village]) {
      villageMap[p.village] = { village: p.village, count: 0, red: 0, yellow: 0, green: 0 };
    }
    villageMap[p.village].count++;
    if (p.triage === 'RED') villageMap[p.village].red++;
    if (p.triage === 'YELLOW') villageMap[p.village].yellow++;
    if (p.triage === 'GREEN') villageMap[p.village].green++;
  });

  return Object.values(villageMap).map((v) => ({
    ...v,
    lat: villageCoords[v.village]?.lat || 25.45,
    lng: villageCoords[v.village]?.lng || 77.75,
  }));
}

function checkOutbreakDemo(village) {
  const sevenDaysAgo = Date.now() - 7 * 86400000;
  const patients = demoPatients.filter(
    (p) => p.village.toLowerCase().includes(village.toLowerCase()) && new Date(p.createdAt).getTime() >= sevenDaysAgo
  );

  if (patients.length < 3) {
    return {
      outbreak_detected: false,
      alert_level: 'NONE',
      suspected_disease: '',
      recommendation: 'Insufficient data for outbreak analysis.',
      patient_count: patients.length,
      patients,
      village,
    };
  }

  const feverCough = patients.filter((p) =>
    p.symptoms.includes('fever') && p.symptoms.includes('cough')
  );

  if (feverCough.length >= 3) {
    return {
      outbreak_detected: true,
      alert_level: 'WARNING',
      suspected_disease: 'Influenza-like illness',
      recommendation: 'Activate village surveillance, notify district health officer',
      patient_count: patients.length,
      patients,
      village,
    };
  }

  return {
    outbreak_detected: false,
    alert_level: 'WATCH',
    suspected_disease: '',
    recommendation: 'Continue monitoring',
    patient_count: patients.length,
    patients,
    village,
  };
}

module.exports = {
  loginDemo,
  getPatients,
  getPatientById,
  createPatient,
  getDashboardStats,
  getHeatmap,
  checkOutbreakDemo,
};

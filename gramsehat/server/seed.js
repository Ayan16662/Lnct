require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Asha = require('./models/Asha');
const Doctor = require('./models/Doctor');
const Admin = require('./models/Admin');
const Patient = require('./models/Patient');

/**
 * Seed demo data: 1 ASHA, 1 Doctor, 1 Admin, 10 Patients
 * Run: npm run seed
 */
const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Promise.all([
      Asha.deleteMany({}),
      Doctor.deleteMany({}),
      Admin.deleteMany({}),
      Patient.deleteMany({}),
    ]);

    const hashedPin = await bcrypt.hash('1234', 10);
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Create ASHA worker
    const asha = await Asha.create({
      name: 'Sunita Devi',
      phone: '9876543210',
      pin: hashedPin,
      village: 'Bamori village',
      district: 'Shivpuri',
      patientsToday: 0,
    });

    // Create Doctor
    await Doctor.create({
      name: 'Dr. Rajesh Sharma',
      email: 'doctor@gramsehat.in',
      password: hashedPassword,
      district: 'Shivpuri',
      hospital: 'District Hospital Shivpuri',
    });

    // Create Admin
    await Admin.create({
      name: 'Admin User',
      email: 'admin@gramsehat.in',
      password: hashedPassword,
      district: 'Shivpuri',
    });

    console.log('Created users: ASHA (9876543210/1234), Doctor (doctor@gramsehat.in/admin123), Admin (admin@gramsehat.in/admin123)');

    // 10 demo patients as specified
    const patients = [
      // 3 from Bamori village with fever+cough (outbreak trigger)
      {
        name: 'Ram Kumar',
        age: 45,
        gender: 'male',
        village: 'Bamori village',
        symptoms: ['fever', 'cough', 'fatigue'],
        duration: 4,
        vitals: { spo2: 96, heartRate: 88, bp: '120/80' },
        triage: 'YELLOW',
        triageReason: 'बुखार और खांसी 4 दिन से — डॉक्टर से मिलें',
        triageAction: '24 घंटे में PHC ले जाएं',
        possibleCondition: 'respiratory infection',
      },
      {
        name: 'Geeta Bai',
        age: 32,
        gender: 'female',
        village: 'Bamori village',
        symptoms: ['fever', 'cough', 'headache'],
        duration: 3,
        vitals: { spo2: 95, heartRate: 92, bp: '118/76' },
        triage: 'YELLOW',
        triageReason: 'बुखार और खांसी — निगरानी आवश्यक',
        triageAction: 'PHC में जांच करवाएं',
        possibleCondition: 'Influenza-like illness',
      },
      {
        name: 'Mohan Lal',
        age: 58,
        gender: 'male',
        village: 'Bamori village',
        symptoms: ['fever', 'cough', 'body ache'],
        duration: 5,
        vitals: { spo2: 94, heartRate: 95, bp: '130/85' },
        triage: 'YELLOW',
        triageReason: 'लंबे समय से बुखार — चिकित्सा परामर्श जरूरी',
        triageAction: 'तुरंत PHC ले जाएं',
        possibleCondition: 'Influenza-like illness',
      },
      // 2 GREEN triage
      {
        name: 'Priya Sharma',
        age: 8,
        gender: 'female',
        village: 'Karera village',
        symptoms: ['mild cough'],
        duration: 2,
        vitals: { spo2: 98, heartRate: 78, bp: '110/70' },
        triage: 'GREEN',
        triageReason: 'हल्की खांसी — घर पर देखभाल पर्याप्त',
        triageAction: 'आराम करें, गर्म पानी पिएं',
        possibleCondition: 'common cold',
      },
      {
        name: 'Arjun Singh',
        age: 25,
        gender: 'male',
        village: 'Pichhore village',
        symptoms: ['fatigue'],
        duration: 1,
        vitals: { spo2: 99, heartRate: 72, bp: '115/75' },
        triage: 'GREEN',
        triageReason: 'थकान — कोई गंभीर लक्षण नहीं',
        triageAction: 'पर्याप्त आराम लें',
        possibleCondition: 'general fatigue',
      },
      // 3 YELLOW triage
      {
        name: 'Lakshmi Devi',
        age: 40,
        gender: 'female',
        village: 'Kolaras village',
        symptoms: ['fever', 'nausea'],
        duration: 3,
        vitals: { spo2: 96, heartRate: 90, bp: '122/78' },
        triage: 'YELLOW',
        triageReason: 'बुखार और मतली — जांच आवश्यक',
        triageAction: 'PHC में जाएं',
        possibleCondition: 'viral fever',
      },
      {
        name: 'Suresh Yadav',
        age: 55,
        gender: 'male',
        village: 'Narwar village',
        symptoms: ['fever', 'diarrhea'],
        duration: 4,
        vitals: { spo2: 97, heartRate: 85, bp: '125/82' },
        triage: 'YELLOW',
        triageReason: 'बुखार और दस्त — हाइड्रेशन जरूरी',
        triageAction: 'ORS दें, PHC ले जाएं',
        possibleCondition: 'gastroenteritis',
      },
      {
        name: 'Kamla Bai',
        age: 65,
        gender: 'female',
        village: 'Karera village',
        symptoms: ['fever', 'body ache', 'weakness'],
        duration: 6,
        vitals: { spo2: 95, heartRate: 98, bp: '128/84' },
        triage: 'YELLOW',
        triageReason: 'बुजुर्ग रोगी — सावधानी बरतें',
        triageAction: 'PHC में जांच करवाएं',
        possibleCondition: 'viral infection',
      },
      // 2 RED triage
      {
        name: 'Ramesh Patel',
        age: 50,
        gender: 'male',
        village: 'Pichhore village',
        symptoms: ['chest pain', 'breathing difficulty', 'fever'],
        duration: 2,
        vitals: { spo2: 89, heartRate: 115, bp: '140/90' },
        triage: 'RED',
        triageReason: 'गंभीर — सांस लेने में कठिनाई',
        triageAction: 'तुरंत अस्पताल भेजें',
        possibleCondition: 'respiratory distress',
      },
      {
        name: 'Anita Kumari',
        age: 5,
        gender: 'female',
        village: 'Narwar village',
        symptoms: ['high fever', 'breathing difficulty'],
        duration: 1,
        vitals: { spo2: 91, heartRate: 130, bp: '100/65' },
        triage: 'RED',
        triageReason: 'बच्चे में गंभीर लक्षण',
        triageAction: 'तुरंत अस्पताल भेजें',
        possibleCondition: 'pediatric emergency',
      },
    ];

    for (const p of patients) {
      await Patient.create({ ...p, district: 'Shivpuri', ashaId: asha._id, synced: true });
    }

    console.log('Seeded 10 demo patients successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();

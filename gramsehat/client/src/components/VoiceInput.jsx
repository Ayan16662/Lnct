import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function VoiceInput({ onTranscript, onSymptomsDetected }) {
  const { t } = useLanguage();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let final = '';
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }

      const fullText = final || interim;
      setTranscript(fullText);
      onTranscript?.(fullText);

      // Map Hindi/English symptom keywords
      const symptomMap = {
        'बुखार': 'fever', 'fever': 'fever',
        'खांसी': 'cough', 'cough': 'cough',
        'थकान': 'fatigue', 'fatigue': 'fatigue',
        'सिरदर्द': 'headache', 'headache': 'headache',
        'उल्टी': 'nausea', 'nausea': 'nausea',
        'दस्त': 'diarrhea', 'diarrhea': 'diarrhea',
        'सांस': 'breathing difficulty',
        'दर्द': 'body ache', 'pain': 'body ache',
        'कमजोरी': 'weakness', 'weakness': 'weakness',
      };

      const detected = [];
      Object.entries(symptomMap).forEach(([keyword, symptom]) => {
        if (fullText.toLowerCase().includes(keyword.toLowerCase()) && !detected.includes(symptom)) {
          detected.push(symptom);
        }
      });

      if (detected.length > 0) {
        onSymptomsDetected?.(detected);
      }
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
  }, [onTranscript, onSymptomsDetected]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition not supported in this browser.');
      return;
    }

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      setTranscript('');
      recognitionRef.current.start();
      setListening(true);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={toggleListening}
        className={`w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-3 transition-all ${
          listening
            ? 'bg-danger text-white animate-pulse'
            : 'bg-primary text-white hover:bg-primary-light'
        }`}
      >
        <span className="text-2xl">{listening ? '🔴' : '🎤'}</span>
        {listening ? 'Listening... (Tap to stop)' : t('voiceInput')}
      </button>
      {transcript && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-gray-700">
          <span className="font-medium text-primary">Live transcript: </span>
          {transcript}
        </div>
      )}
    </div>
  );
}

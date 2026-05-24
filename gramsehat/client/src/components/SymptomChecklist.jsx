const SYMPTOMS = [
  { id: 'fever', label: 'Fever', labelHi: 'बुखार', icon: '🌡️' },
  { id: 'cough', label: 'Cough', labelHi: 'खांसी', icon: '😷' },
  { id: 'fatigue', label: 'Fatigue', labelHi: 'थकान', icon: '😴' },
  { id: 'headache', label: 'Headache', labelHi: 'सिरदर्द', icon: '🤕' },
  { id: 'nausea', label: 'Nausea', labelHi: 'मतली', icon: '🤢' },
  { id: 'diarrhea', label: 'Diarrhea', labelHi: 'दस्त', icon: '💧' },
  { id: 'body ache', label: 'Body Ache', labelHi: 'शरीर दर्द', icon: '💪' },
  { id: 'breathing difficulty', label: 'Breathing', labelHi: 'सांस', icon: '🫁' },
  { id: 'weakness', label: 'Weakness', labelHi: 'कमजोरी', icon: '😔' },
  { id: 'chest pain', label: 'Chest Pain', labelHi: 'छाती दर्द', icon: '❤️‍🩹' },
];

export default function SymptomChecklist({ selected, onChange, lang }) {
  const toggle = (id) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {SYMPTOMS.map((sym) => {
        const isSelected = selected.includes(sym.id);
        return (
          <button
            key={sym.id}
            type="button"
            onClick={() => toggle(sym.id)}
            className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all text-left ${
              isSelected
                ? 'border-primary bg-blue-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <span className="text-2xl">{sym.icon}</span>
            <span className="text-sm font-medium">
              {lang === 'hi' ? sym.labelHi : sym.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export { SYMPTOMS };

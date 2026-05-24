export default function TriageBadge({ triage, size = 'md' }) {
  const colors = {
    GREEN: 'bg-success text-white',
    YELLOW: 'bg-warning text-white',
    RED: 'bg-danger text-white animate-pulse-red',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-6 py-3 text-xl font-bold',
  };

  return (
    <span className={`inline-block rounded-full font-semibold ${colors[triage] || 'bg-gray-400 text-white'} ${sizes[size]}`}>
      {triage || 'N/A'}
    </span>
  );
}

export function TriageCard({ triage, reason, action, possibleCondition, t }) {
  const cardStyles = {
    GREEN: 'border-success bg-green-50',
    YELLOW: 'border-warning bg-yellow-50',
    RED: 'border-danger bg-red-50',
  };

  const labels = {
    GREEN: t('green'),
    YELLOW: t('yellow'),
    RED: t('red'),
  };

  return (
    <div className={`border-4 rounded-2xl p-6 space-y-4 ${cardStyles[triage]}`}>
      <div className="text-center">
        <TriageBadge triage={triage} size="lg" />
        <p className="mt-2 text-lg font-semibold">{labels[triage]}</p>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{t('reason')}</p>
          <p className="text-base font-semibold">{reason}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">{t('recommendedAction')}</p>
          <p className="text-base">{action}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">{t('possibleCondition')}</p>
          <p className="text-base font-medium text-primary">{possibleCondition}</p>
        </div>
      </div>
    </div>
  );
}

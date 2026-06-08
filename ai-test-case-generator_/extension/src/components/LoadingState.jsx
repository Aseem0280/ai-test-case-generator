import { useEffect, useState } from 'react';

const STEPS = [
  { label: 'Reading page structure...', icon: '🔍' },
  { label: 'Identifying test scenarios...', icon: '🧠' },
  { label: 'Generating functional cases...', icon: '✅' },
  { label: 'Mapping edge & boundary cases...', icon: '⚡' },
  { label: 'Analyzing risk areas...', icon: '🛡' },
  { label: 'Calculating coverage score...', icon: '📊' },
];

export default function LoadingState() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep(prev => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full px-8 py-6">
      {/* Animated orb */}
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl relative z-10"
          style={{ background: 'linear-gradient(135deg, rgba(91,91,214,0.2), rgba(159,122,234,0.2))', border: '1px solid rgba(91,91,214,0.3)' }}>
          🧪
          <div className="absolute inset-0 rounded-full border-2 border-transparent anim-spin"
            style={{ borderTopColor: '#5b5bd6', borderRightColor: 'rgba(91,91,214,0.3)' }} />
        </div>
        <div className="absolute inset-[-8px] rounded-full border border-[rgba(91,91,214,0.15)] scan-pulse" />
        <div className="absolute inset-[-16px] rounded-full border border-[rgba(91,91,214,0.08)] scan-pulse" style={{ animationDelay: '0.3s' }} />
      </div>

      <p className="text-sm font-bold text-slate-200 mb-1 font-mono">Generating Test Cases</p>
      <p className="text-[11px] text-slate-500 mb-6 text-center">AI is analyzing your requirement</p>

      {/* Steps */}
      <div className="w-full max-w-[220px] space-y-2">
        {STEPS.map((step, i) => {
          const isDone = i < activeStep;
          const isActive = i === activeStep;
          return (
            <div key={i} className="flex items-center gap-2.5 transition-all duration-300"
              style={{ opacity: i > activeStep ? 0.25 : 1 }}>
              <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px] transition-all"
                style={{
                  background: isDone ? 'rgba(52,211,153,0.15)' : isActive ? 'rgba(91,91,214,0.2)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isDone ? 'rgba(52,211,153,0.3)' : isActive ? 'rgba(91,91,214,0.4)' : 'rgba(255,255,255,0.08)'}`,
                }}>
                {isDone ? '✓' : isActive ? (
                  <div className="w-2 h-2 rounded-full bg-[#5b5bd6] scan-pulse" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                )}
              </div>
              <span className="text-[10px] font-medium" style={{ color: isDone ? '#34d399' : isActive ? '#e2e8f0' : '#475569' }}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

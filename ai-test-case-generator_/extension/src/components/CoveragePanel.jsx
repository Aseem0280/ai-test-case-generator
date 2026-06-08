import { useEffect, useState } from 'react';

function ProgressBar({ label, value, color, delay = 0 }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(value), 150 + delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  const getGrade = (v) => {
    if (v >= 90) return { label: 'Excellent', color: '#34d399' };
    if (v >= 75) return { label: 'Good', color: '#5b5bd6' };
    if (v >= 60) return { label: 'Fair', color: '#fbbf24' };
    return { label: 'Low', color: '#f87171' };
  };
  const grade = getGrade(value);

  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-[11px] text-slate-400 font-medium">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
            style={{ color: grade.color, background: `${grade.color}12` }}>
            {grade.label}
          </span>
          <span className="font-mono text-[11px] font-bold" style={{ color }}>{value}%</span>
        </div>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${width}%`, background: `linear-gradient(90deg, ${color}80, ${color})` }} />
      </div>
    </div>
  );
}

export default function CoveragePanel({ analysis, results }) {
  if (!analysis) return (
    <div className="flex items-center justify-center h-32">
      <p className="text-slate-600 text-sm">No coverage data available</p>
    </div>
  );

  const score = analysis.coverageScore || 0;
  const scoreColor = score >= 85 ? '#34d399' : score >= 70 ? '#5b5bd6' : score >= 55 ? '#fbbf24' : '#f87171';
  const issues = analysis.requirementQuality?.issues || [];
  const suggestions = analysis.requirementQuality?.suggestions || [];
  const bugProne = analysis.bugProneAreas || [];

  return (
    <div className="space-y-3 anim-scaleIn">

      {/* Overall Score */}
      <div className="glass accent-ring p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-1">Overall Coverage</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black font-mono" style={{ color: scoreColor }}>{score}</span>
              <span className="text-xl font-bold text-slate-500">%</span>
            </div>
          </div>
          <div className="relative w-16 h-16">
            <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90">
              <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <circle cx="32" cy="32" r="26" fill="none" stroke={scoreColor} strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 26}`}
                strokeDashoffset={`${2 * Math.PI * 26 * (1 - score / 100)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.34,1.56,0.64,1)' }} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-bold font-mono" style={{ color: scoreColor }}>{score}%</span>
            </div>
          </div>
        </div>

        <ProgressBar label="Functional" value={analysis.functionalCoverage || 0} color="#5b5bd6" delay={0} />
        <ProgressBar label="Negative" value={analysis.negativeCoverage || 0} color="#f87171" delay={100} />
        <ProgressBar label="Edge Cases" value={analysis.edgeCoverage || 0} color="#fbbf24" delay={200} />
        <ProgressBar label="Boundary Values" value={analysis.boundaryCoverage || 0} color="#34d399" delay={300} />
      </div>

      {/* Summary */}
      {analysis.summary && (
        <div className="glass-sm p-3">
          <p className="text-[9px] text-[#7c7cf8] font-semibold uppercase tracking-wider mb-1.5">AI Summary</p>
          <p className="text-[11px] text-slate-300 leading-relaxed">{analysis.summary}</p>
        </div>
      )}

      {/* Requirement Quality */}
      {(issues.length > 0 || suggestions.length > 0) && (
        <div className="glass-sm p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">Requirement Quality</p>
            <span className="font-mono text-[11px] font-bold text-[#fbbf24]">{analysis.requirementQuality?.score || 0}%</span>
          </div>
          {issues.length > 0 && (
            <div className="mb-2.5">
              <p className="text-[9px] text-[#f87171] font-semibold mb-1 flex items-center gap-1">⚠ Issues Detected</p>
              {issues.map((issue, i) => (
                <p key={i} className="text-[10px] text-slate-400 mb-0.5 flex gap-1.5">
                  <span className="text-[#f87171] shrink-0">•</span>{issue}
                </p>
              ))}
            </div>
          )}
          {suggestions.length > 0 && (
            <div>
              <p className="text-[9px] text-[#34d399] font-semibold mb-1">💡 Suggestions</p>
              {suggestions.map((s, i) => (
                <p key={i} className="text-[10px] text-slate-400 mb-0.5 flex gap-1.5">
                  <span className="text-[#34d399] shrink-0">•</span>{s}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bug Prone Areas */}
      {bugProne.length > 0 && (
        <div className="glass-sm p-3">
          <p className="text-[9px] text-[#f87171] font-semibold uppercase tracking-wider mb-2">🐛 Bug-Prone Areas</p>
          <div className="flex flex-wrap gap-1.5">
            {bugProne.map((area, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ color: '#f87171', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)' }}>
                {area}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Test Data */}
      {results?.testData?.length > 0 && (
        <div className="glass-sm p-3">
          <p className="text-[9px] text-[#34d399] font-semibold uppercase tracking-wider mb-2">🗃 Test Data</p>
          {results.testData.map((td, i) => (
            <div key={i} className="mb-2.5 last:mb-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="font-mono text-[10px] text-[#34d399] font-semibold">{td.field}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold"
                  style={{ color: '#34d399', background: 'rgba(52,211,153,0.1)' }}>{td.type}</span>
                {td.notes && <span className="text-[9px] text-slate-500">{td.notes}</span>}
              </div>
              <div className="flex flex-wrap gap-1">
                {td.values?.map((v, j) => (
                  <span key={j} className="font-mono text-[10px] px-1.5 py-0.5 rounded"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#cbd5e1' }}>
                    {v}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

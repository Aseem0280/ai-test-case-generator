import { useState } from 'react';
import { ChevronDown, ChevronUp, Circle } from 'lucide-react';

const P_STYLE = {
  High: 'priority-high',
  Medium: 'priority-medium',
  Low: 'priority-low',
};

const CAT_COLOR = {
  Functional: '#5b5bd6',
  Negative: '#f87171',
  'Edge Case': '#fbbf24',
  'Boundary Value': '#34d399',
};

export default function TestCaseCard({ tc, index }) {
  const [open, setOpen] = useState(false);
  const pClass = P_STYLE[(tc.priority)] || P_STYLE.Low;
  const catColor = CAT_COLOR[tc.category] || '#5b5bd6';

  return (
    <div
      onClick={() => setOpen(!open)}
      className={`glass-sm card-hover cursor-pointer p-3 mb-2 anim-fadeUp delay-${Math.min(index + 1, 5)}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="w-1 h-full min-h-[20px] rounded-full shrink-0 mt-1" style={{ background: catColor, minHeight: 20 }} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-md font-semibold" style={{ color: catColor, background: `${catColor}12` }}>
                {tc.id}
              </span>
              <span className="text-[11px] font-semibold text-slate-200 leading-snug">{tc.title}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${pClass}`}>{tc.priority}</span>
              {open ? <ChevronUp size={11} className="text-slate-600" /> : <ChevronDown size={11} className="text-slate-600" />}
            </div>
          </div>

          {open && (
            <div className="mt-2.5 space-y-2 anim-fadeUp">
              {tc.description && (
                <p className="text-[11px] text-slate-400 leading-relaxed">{tc.description}</p>
              )}
              {tc.preconditions && (
                <div className="glass-sm p-2">
                  <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider mb-0.5">Preconditions</p>
                  <p className="text-[11px] text-slate-400">{tc.preconditions}</p>
                </div>
              )}
              {tc.steps?.length > 0 && (
                <div>
                  <p className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Steps</p>
                  <ol className="space-y-0.5">
                    {tc.steps.map((s, i) => (
                      <li key={i} className="flex gap-1.5 text-[11px] text-slate-300">
                        <span className="text-[#5b5bd6] font-mono shrink-0">{i + 1}.</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {tc.expectedResult && (
                <div className="rounded-lg p-2" style={{ background: `${catColor}08`, border: `1px solid ${catColor}20` }}>
                  <p className="text-[9px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: catColor }}>Expected Result</p>
                  <p className="text-[11px] text-slate-300">{tc.expectedResult}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

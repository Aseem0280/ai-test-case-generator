import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const P_STYLE = {
  'Must Have': { color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.2)' },
  'Should Have': { color: '#fbbf24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)' },
  'Nice to Have': { color: '#34d399', bg: 'rgba(52,211,153,0.08)', border: 'rgba(52,211,153,0.2)' },
};

export default function AcceptanceCriteriaCard({ ac, index }) {
  const [open, setOpen] = useState(false);
  const ps = P_STYLE[ac.priority] || P_STYLE['Nice to Have'];

  return (
    <div onClick={() => setOpen(!open)}
      className={`glass-sm card-hover cursor-pointer p-3 mb-2 anim-fadeUp delay-${Math.min(index + 1, 5)}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-md shrink-0 mt-0.5 font-semibold text-[#34d399]" style={{ background: 'rgba(52,211,153,0.1)' }}>
            {ac.id}
          </span>
          <span className="text-[11px] font-semibold text-slate-200 leading-snug">{ac.scenario}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full"
            style={{ color: ps.color, background: ps.bg, border: `1px solid ${ps.border}` }}>
            {ac.priority}
          </span>
          {open ? <ChevronUp size={11} className="text-slate-600" /> : <ChevronDown size={11} className="text-slate-600" />}
        </div>
      </div>

      {open && (
        <div className="mt-2.5 space-y-1.5 pl-2 anim-fadeUp">
          {[
            { label: 'Given', val: ac.given, color: '#a78bfa' },
            { label: 'When', val: ac.when, color: '#5b5bd6' },
            { label: 'Then', val: ac.then, color: '#34d399' },
          ].map(({ label, val, color }) => (
            <div key={label} className="flex gap-2">
              <span className="text-[10px] font-bold w-10 shrink-0 pt-0.5" style={{ color }}>{label}</span>
              <p className="text-[11px] text-slate-300 leading-relaxed">{val}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

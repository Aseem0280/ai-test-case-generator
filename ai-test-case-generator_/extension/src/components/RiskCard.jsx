import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const IMPACT_COLOR = { High: '#f87171', Medium: '#fbbf24', Low: '#34d399' };
const CAT_EMOJI = { Security: '🔒', Performance: '⚡', Usability: '👤', Data: '💾', Integration: '🔗', Compliance: '📋' };

export default function RiskCard({ risk, index }) {
  const [open, setOpen] = useState(false);
  const color = IMPACT_COLOR[risk.impact] || '#34d399';

  return (
    <div onClick={() => setOpen(!open)}
      className={`glass-sm card-hover cursor-pointer p-3 mb-2 anim-fadeUp delay-${Math.min(index + 1, 5)}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <span className="text-sm shrink-0">{CAT_EMOJI[risk.category] || '⚠️'}</span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-md font-semibold text-[#f87171]" style={{ background: 'rgba(248,113,113,0.1)' }}>
                {risk.id}
              </span>
              <span className="text-[11px] font-semibold text-slate-200">{risk.area}</span>
              <span className="text-[9px] text-slate-500">{risk.category}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full"
            style={{ color, background: `${color}12`, border: `1px solid ${color}30` }}>
            {risk.impact}
          </span>
          {open ? <ChevronUp size={11} className="text-slate-600" /> : <ChevronDown size={11} className="text-slate-600" />}
        </div>
      </div>

      {open && (
        <div className="mt-2.5 space-y-2 anim-fadeUp">
          <div className="flex gap-4 text-[10px]">
            <span className="text-slate-500">Impact: <span style={{ color }} className="font-semibold">{risk.impact}</span></span>
            <span className="text-slate-500">Likelihood: <span className="text-[#fbbf24] font-semibold">{risk.likelihood}</span></span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">{risk.description}</p>
          {risk.mitigation && (
            <div className="glass-sm p-2 border-[rgba(91,91,214,0.2)]">
              <p className="text-[9px] font-semibold text-[#7c7cf8] uppercase tracking-wider mb-0.5">Mitigation</p>
              <p className="text-[11px] text-slate-300">{risk.mitigation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

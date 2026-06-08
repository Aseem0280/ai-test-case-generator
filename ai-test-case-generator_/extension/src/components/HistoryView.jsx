import { useState, useEffect } from 'react';
import { Trash2, FolderOpen, Clock, BarChart2, Trash, Search } from 'lucide-react';
import { getHistory, deleteHistoryEntry, clearHistory } from '../services/storage';

export default function HistoryView({ onOpenReport }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    const data = await getHistory();
    setHistory(data);
    setLoading(false);
  }

  async function handleDelete(id, e) {
    e.stopPropagation();
    await deleteHistoryEntry(id);
    setHistory(prev => prev.filter(h => h.id !== id));
  }

  async function handleClear() {
    if (window.confirm('Clear all history? This cannot be undone.')) {
      await clearHistory();
      setHistory([]);
    }
  }

  const filtered = history.filter(h =>
    h.requirement?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center h-40">
      <div className="w-5 h-5 rounded-full border-2 border-[#5b5bd6] border-t-transparent anim-spin" />
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-slate-300">{history.length} saved report{history.length !== 1 ? 's' : ''}</p>
        {history.length > 0 && (
          <button onClick={handleClear}
            className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-[#f87171] transition-colors px-2 py-1 rounded-lg hover:bg-[rgba(248,113,113,0.08)]">
            <Trash size={10} /> Clear All
          </button>
        )}
      </div>

      {history.length > 3 && (
        <div className="relative mb-3">
          <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search history..."
            className="w-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.07)] rounded-lg pl-7 pr-3 py-1.5 text-[11px] text-slate-300 placeholder-slate-600 outline-none focus:border-[rgba(91,91,214,0.4)]" />
        </div>
      )}

      {!filtered.length ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center py-12">
          <Clock size={28} className="text-slate-700 mb-2" />
          <p className="text-sm text-slate-600">
            {search ? 'No matching reports' : 'No history yet'}
          </p>
          <p className="text-[11px] text-slate-700 mt-1">Generated reports will appear here</p>
        </div>
      ) : (
        <div className="overflow-y-auto space-y-2 flex-1">
          {filtered.map((entry, i) => (
            <div key={entry.id} onClick={() => onOpenReport(entry)}
              className={`glass-sm card-hover cursor-pointer p-3 anim-fadeUp delay-${Math.min(i + 1, 5)}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-slate-200 truncate mb-1.5">{entry.requirement}</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1 text-[9px] text-slate-500">
                      <Clock size={8} /> {new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="flex items-center gap-1 text-[9px] text-[#5b5bd6] font-semibold">
                      <BarChart2 size={8} /> {entry.counts?.total || 0} test cases
                    </span>
                    {entry.coverageScore > 0 && (
                      <span className="text-[9px] font-semibold"
                        style={{ color: entry.coverageScore >= 80 ? '#34d399' : entry.coverageScore >= 60 ? '#fbbf24' : '#f87171' }}>
                        {entry.coverageScore}% coverage
                      </span>
                    )}
                  </div>
                  {entry.counts && (
                    <div className="flex gap-1.5 mt-1.5 flex-wrap">
                      {[
                        { label: 'F', count: entry.counts.functional, color: '#5b5bd6' },
                        { label: 'N', count: entry.counts.negative, color: '#f87171' },
                        { label: 'E', count: entry.counts.edgeCases, color: '#fbbf24' },
                        { label: 'B', count: entry.counts.boundaryCases, color: '#34d399' },
                      ].filter(t => t.count > 0).map(t => (
                        <span key={t.label} className="font-mono text-[9px] px-1.5 py-0.5 rounded font-bold"
                          style={{ color: t.color, background: `${t.color}12` }}>
                          {t.label}:{t.count}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0 mt-0.5">
                  <div className="p-1.5 text-[#5b5bd6] hover:text-[#7c7cf8] transition-colors rounded-lg hover:bg-[rgba(91,91,214,0.1)]">
                    <FolderOpen size={12} />
                  </div>
                  <button onClick={(e) => handleDelete(entry.id, e)}
                    className="p-1.5 text-slate-600 hover:text-[#f87171] transition-colors rounded-lg hover:bg-[rgba(248,113,113,0.08)]">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

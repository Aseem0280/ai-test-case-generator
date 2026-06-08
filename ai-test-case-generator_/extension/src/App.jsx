import { useState, useEffect, useCallback } from 'react';
import {
  Zap, CheckCircle, XCircle, AlertTriangle, Target, ClipboardList,
  ShieldAlert, History, Download, Copy, FileSpreadsheet, Sparkles,
  RotateCcw, ScanSearch, PenLine, Globe, Clock, X, Settings,
  ChevronRight, Check
} from 'lucide-react';
import { generateTestCases } from './services/api';
import { saveToHistory, getPendingRequirement, clearPendingRequirement } from './services/storage';
import { copyAllToClipboard, exportToExcel, exportToPDF } from './services/exportService';
import TestCaseCard from './components/TestCaseCard';
import AcceptanceCriteriaCard from './components/AcceptanceCriteriaCard';
import RiskCard from './components/RiskCard';
import CoveragePanel from './components/CoveragePanel';
import HistoryView from './components/HistoryView';
import LoadingState from './components/LoadingState';

const TABS = [
  { id: 'functional',   label: 'Functional',  shortLabel: 'Func',   icon: CheckCircle,   color: '#5b5bd6', key: 'functional' },
  { id: 'negative',     label: 'Negative',    shortLabel: 'Neg',    icon: XCircle,       color: '#f87171', key: 'negative' },
  { id: 'edge',         label: 'Edge Cases',  shortLabel: 'Edge',   icon: AlertTriangle, color: '#fbbf24', key: 'edgeCases' },
  { id: 'boundary',     label: 'Boundary',    shortLabel: 'Bound',  icon: Target,        color: '#34d399', key: 'boundaryCases' },
  { id: 'acceptance',   label: 'Acceptance',  shortLabel: 'Accept', icon: ClipboardList, color: '#a78bfa', key: 'acceptanceCriteria' },
  { id: 'risks',        label: 'Risks',       shortLabel: 'Risks',  icon: ShieldAlert,   color: '#fb7185', key: 'risks' },
  { id: 'coverage',     label: 'Coverage',    shortLabel: 'Score',  icon: Sparkles,      color: '#34d399', key: null },
];

export default function App() {
  const [mode, setMode] = useState('auto');
  const [requirement, setRequirement] = useState('');
  const [pageData, setPageData] = useState(null);
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('functional');
  const [view, setView] = useState('generate');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    getPendingRequirement().then(data => {
      if (data?.pendingRequirement) {
        setMode('manual');
        setRequirement(data.pendingRequirement);
        clearPendingRequirement();
      } else {
        scrapeCurrentPage();
      }
    }).catch(() => scrapeCurrentPage());
  }, []);

  const scrapeCurrentPage = useCallback(async () => {
    setScraping(true);
    setScrapeError('');
    setPageData(null);
    setRequirement('');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('No active tab found');

      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] }).catch(() => {});

      const response = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Page scan timed out')), 5000);
        chrome.tabs.sendMessage(tab.id, { type: 'SCRAPE_PAGE' }, (res) => {
          clearTimeout(timeout);
          if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
          else resolve(res);
        });
      });

      if (response?.success) {
        setPageData(response.pageData);
        setRequirement(response.requirement);
      } else throw new Error(response?.error || 'Scan failed');
    } catch (e) {
      setScrapeError(e.message?.includes('Extension context') || e.message?.includes('timed out')
        ? 'Cannot scan this page. Try refreshing or use Manual mode.'
        : 'Page scan failed. Switch to Manual mode or refresh the page.');
    } finally {
      setScraping(false);
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    const req = requirement.trim();
    if (!req || req.length < 10) {
      setError('Please provide at least 10 characters of context.');
      return;
    }
    setLoading(true);
    setError('');
    setResults(null);
    try {
      const data = await generateTestCases(req);
      setResults(data);
      setActiveTab('functional');
      await saveToHistory(req, data);
      showToast(`Generated ${(data.functional?.length || 0) + (data.negative?.length || 0)} test cases`);
    } catch (err) {
      setError(err.message || 'Generation failed. Ensure backend is running on port 3001.');
    } finally {
      setLoading(false);
    }
  }, [requirement]);

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setResults(null);
    setError('');
    if (newMode === 'auto') {
      setRequirement('');
      setPageData(null);
      scrapeCurrentPage();
    } else {
      setPageData(null);
      setRequirement('');
    }
  };

  const handleCopy = () => {
    if (!results) return;
    copyAllToClipboard(results, requirement);
    setCopied(true);
    showToast('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenReport = (entry) => {
    setRequirement(entry.requirement);
    setResults(entry.results);
    setActiveTab('functional');
    setView('generate');
    setMode('manual');
  };

  const handleReset = () => {
    setResults(null);
    setError('');
    if (mode === 'auto') {
      setRequirement('');
      setPageData(null);
      scrapeCurrentPage();
    } else {
      setRequirement('');
    }
  };

  const activeItems = results && activeTab !== 'coverage'
    ? results[TABS.find(t => t.id === activeTab)?.key] || []
    : [];

  const totalCount = results
    ? (results.functional?.length || 0) + (results.negative?.length || 0) +
      (results.edgeCases?.length || 0) + (results.boundaryCases?.length || 0)
    : 0;

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: '#080810' }}>
      {/* Subtle grid background */}
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(91,91,214,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(91,91,214,0.03) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }} />

      {/* Toast */}
      {toast && (
        <div className="fixed top-3 right-3 z-50 flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold anim-fadeUp"
          style={{
            background: toast.type === 'success' ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)',
            border: `1px solid ${toast.type === 'success' ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'}`,
            color: toast.type === 'success' ? '#34d399' : '#f87171',
          }}>
          {toast.type === 'success' ? <Check size={11} /> : <X size={11} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 py-2.5 shrink-0"
        style={{ background: 'rgba(8,8,16,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold relative"
            style={{ background: 'linear-gradient(135deg, #5b5bd6, #9f7aea)' }}>
            🧪
          </div>
          <div>
            <h1 className="text-[13px] font-bold text-slate-100 leading-tight tracking-tight">AI Test Case Generator</h1>
            <p className="text-[9px] leading-tight" style={{ color: 'rgba(255,255,255,0.3)' }}>Groq · llama-3.3-70b · v2.0</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {results && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg"
              style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.15)' }}>
              <div className="w-1.5 h-1.5 rounded-full bg-[#34d399]" style={{ animation: 'scanPulse 2s infinite' }} />
              <span className="text-[10px] font-semibold text-[#34d399]">{totalCount} tests</span>
            </div>
          )}
          <button onClick={() => setView(v => v === 'history' ? 'generate' : 'history')}
            className="p-1.5 rounded-lg transition-all"
            style={{
              background: view === 'history' ? 'rgba(91,91,214,0.15)' : 'transparent',
              color: view === 'history' ? '#7c7cf8' : 'rgba(255,255,255,0.3)',
              border: view === 'history' ? '1px solid rgba(91,91,214,0.25)' : '1px solid transparent',
            }}>
            <History size={14} />
          </button>
        </div>
      </header>

      {view === 'history' ? (
        <div className="flex-1 overflow-y-auto p-4 relative z-10">
          <HistoryView onOpenReport={handleOpenReport} />
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden relative z-10">

          {/* ─── Left Sidebar ─── */}
          <div className="w-[240px] shrink-0 flex flex-col overflow-hidden"
            style={{ borderRight: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.015)' }}>
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">

              {/* Mode Switch */}
              <div className="flex rounded-xl p-0.5 gap-0.5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                {[
                  { id: 'auto', label: 'Auto Detect', icon: ScanSearch },
                  { id: 'manual', label: 'Manual', icon: PenLine },
                ].map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => handleModeSwitch(id)}
                    className={`mode-tab flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg ${mode === id ? 'active' : 'text-slate-500 hover:text-slate-400'}`}>
                    <Icon size={11} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* AUTO — Page scan result */}
              {mode === 'auto' && (
                <div>
                  {scraping ? (
                    <div className="glass-sm p-3 flex items-center gap-2.5">
                      <div className="w-4 h-4 rounded-full border-2 border-[#5b5bd6] border-t-transparent anim-spin shrink-0" />
                      <div>
                        <p className="text-[11px] font-semibold text-slate-300">Scanning page</p>
                        <p className="text-[9px] text-slate-500">Reading DOM structure...</p>
                      </div>
                    </div>
                  ) : scrapeError ? (
                    <div className="glass-sm p-3" style={{ borderColor: 'rgba(248,113,113,0.2)' }}>
                      <p className="text-[10px] font-semibold text-[#f87171] mb-1">Scan failed</p>
                      <p className="text-[9px] text-slate-500 mb-2">{scrapeError}</p>
                      <button onClick={scrapeCurrentPage}
                        className="text-[10px] text-[#5b5bd6] hover:text-[#7c7cf8] flex items-center gap-1 transition-colors">
                        <RotateCcw size={9} /> Retry scan
                      </button>
                    </div>
                  ) : pageData ? (
                    <div className="glass-sm p-3" style={{ borderColor: 'rgba(52,211,153,0.15)' }}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <Globe size={10} className="text-[#34d399]" />
                          <span className="text-[10px] font-bold text-[#34d399]">{pageData.pageType}</span>
                        </div>
                        <button onClick={scrapeCurrentPage}
                          className="text-slate-600 hover:text-slate-400 transition-colors">
                          <RotateCcw size={9} />
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-600 truncate mb-2">{pageData.url}</p>
                      <div className="grid grid-cols-2 gap-1">
                        {[
                          { label: 'Inputs', count: pageData.inputs?.length, color: '#5b5bd6' },
                          { label: 'Buttons', count: pageData.buttons?.length, color: '#34d399' },
                          { label: 'Forms', count: pageData.forms?.length, color: '#fbbf24' },
                          { label: 'Labels', count: pageData.labels?.length, color: '#a78bfa' },
                        ].filter(i => i.count > 0).map(item => (
                          <div key={item.label} className="flex items-center gap-1.5 rounded-lg px-2 py-1"
                            style={{ background: `${item.color}08` }}>
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: item.color }} />
                            <span className="text-[9px]" style={{ color: item.color }}>{item.count} {item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {/* MANUAL — Textarea */}
              {mode === 'manual' && (
                <div>
                  <textarea value={requirement} onChange={e => setRequirement(e.target.value)}
                    placeholder="Paste requirement, user story, or feature description...&#10;&#10;Example: User can register with email and password. Email must be unique. Password min 8 chars."
                    disabled={loading}
                    className="w-full h-40 rounded-xl p-3 text-[11px] placeholder-slate-700 resize-none outline-none transition-all font-mono leading-relaxed"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#cbd5e1',
                      boxShadow: 'none',
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(91,91,214,0.4)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-[9px] font-mono text-slate-700">{requirement.length}/8000</span>
                    {requirement && (
                      <button onClick={() => setRequirement('')}
                        className="text-[9px] text-slate-700 hover:text-slate-400 flex items-center gap-0.5 transition-colors">
                        <X size={8} /> Clear
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Auto mode — preview what AI will receive */}
              {mode === 'auto' && pageData && requirement && (
                <div>
                  <p className="text-[9px] text-slate-600 uppercase tracking-widest font-bold mb-1">AI Context Preview</p>
                  <div className="rounded-xl p-2.5 max-h-[72px] overflow-hidden relative"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="text-[9px] text-slate-600 font-mono leading-relaxed">{requirement.substring(0, 240)}...</p>
                    <div className="absolute bottom-0 left-0 right-0 h-6"
                      style={{ background: 'linear-gradient(transparent, rgba(8,8,16,0.8))' }} />
                  </div>
                </div>
              )}

              {/* Generate Button */}
              <button onClick={handleGenerate}
                disabled={loading || scraping || !requirement.trim() || requirement.trim().length < 10}
                className="btn-primary w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-[12px]">
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full anim-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap size={13} />
                    {mode === 'auto' ? 'Generate for This Page' : 'Generate Test Cases'}
                  </>
                )}
              </button>

              {error && (
                <div className="rounded-xl p-2.5 anim-fadeUp"
                  style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
                  <p className="text-[10px] text-[#f87171] leading-relaxed">{error}</p>
                </div>
              )}

              {/* Reset */}
              {results && (
                <button onClick={handleReset}
                  className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-xl text-[10px] text-slate-600 hover:text-slate-400 transition-colors"
                  style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                  <RotateCcw size={10} />
                  {mode === 'auto' ? 'Re-scan Page' : 'Reset'}
                </button>
              )}

              {/* Export */}
              {results && (
                <div className="space-y-1">
                  <p className="text-[9px] text-slate-700 uppercase tracking-widest font-bold px-0.5">Export</p>
                  {[
                    { icon: copied ? Check : Copy, label: copied ? 'Copied!' : 'Copy All', action: handleCopy, color: copied ? '#34d399' : '#94a3b8' },
                    { icon: FileSpreadsheet, label: 'Excel (.xlsx)', action: () => { exportToExcel(results, requirement); showToast('Excel exported!'); }, color: '#34d399' },
                    { icon: Download, label: 'Report (.html)', action: () => { exportToPDF(results, requirement); showToast('Report exported!'); }, color: '#5b5bd6' },
                  ].map(({ icon: Icon, label, action, color }) => (
                    <button key={label} onClick={action}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-all hover:bg-[rgba(255,255,255,0.04)]"
                      style={{ color, border: '1px solid rgba(255,255,255,0.06)' }}>
                      <Icon size={11} />
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stats footer */}
            {results && (
              <div className="shrink-0 p-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="grid grid-cols-2 gap-1">
                  {TABS.filter(t => t.key && results[t.key]?.length).map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className="flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all hover:bg-[rgba(255,255,255,0.04)]"
                        style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
                        <Icon size={9} style={{ color: tab.color }} />
                        <span className="font-mono text-[9px] font-bold" style={{ color: tab.color }}>{results[tab.key]?.length}</span>
                        <span className="text-[9px] text-slate-600 truncate">{tab.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ─── Right Panel ─── */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {loading ? (
              <LoadingState />
            ) : !results ? (
              <EmptyPanel mode={mode} pageData={pageData} scraping={scraping} />
            ) : (
              <>
                {/* Tab Bar */}
                <div className="flex shrink-0 overflow-x-auto"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)' }}>
                  {TABS.map(tab => {
                    const Icon = tab.icon;
                    const count = tab.key ? results[tab.key]?.length : null;
                    const isActive = activeTab === tab.id;
                    return (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className={`tab-btn flex items-center gap-1.5 px-3 py-2.5 text-[10px] border-b-2 ${isActive ? 'active' : 'border-transparent text-slate-600 hover:text-slate-400'}`}
                        style={isActive ? { color: tab.color, borderBottomColor: tab.color, background: `${tab.color}06` } : {}}>
                        <Icon size={10} />
                        {tab.label}
                        {count != null && (
                          <span className="font-mono px-1 rounded text-[9px] font-bold"
                            style={isActive
                              ? { background: `${tab.color}18`, color: tab.color }
                              : { background: 'rgba(255,255,255,0.04)', color: '#475569' }}>
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3">
                  {activeTab === 'coverage' ? (
                    <CoveragePanel analysis={results.qualityAnalysis} results={results} />
                  ) : activeTab === 'acceptance' ? (
                    results.acceptanceCriteria?.length
                      ? results.acceptanceCriteria.map((ac, i) => <AcceptanceCriteriaCard key={ac.id || i} ac={ac} index={i} />)
                      : <EmptyTabState />
                  ) : activeTab === 'risks' ? (
                    results.risks?.length
                      ? results.risks.map((r, i) => <RiskCard key={r.id || i} risk={r} index={i} />)
                      : <EmptyTabState />
                  ) : (
                    activeItems.length
                      ? activeItems.map((tc, i) => <TestCaseCard key={tc.id || i} tc={tc} index={i} />)
                      : <EmptyTabState />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyPanel({ mode, pageData, scraping }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8">
      <div className="text-4xl mb-5 anim-float">🧪</div>
      {mode === 'auto' ? (
        scraping ? (
          <>
            <p className="text-sm font-bold text-slate-300 mb-1">Scanning Page</p>
            <p className="text-[11px] text-slate-600 max-w-[220px]">Detecting forms, inputs, buttons and page structure...</p>
          </>
        ) : pageData ? (
          <>
            <p className="text-sm font-bold text-slate-300 mb-1">Page Detected</p>
            <p className="text-[11px] text-slate-600 max-w-[220px]">
              Found {pageData.inputs?.length || 0} inputs and {pageData.buttons?.length || 0} buttons on this <span className="text-[#5b5bd6]">{pageData.pageType}</span>.
            </p>
            <p className="text-[10px] text-slate-700 mt-2">Click Generate to create test cases →</p>
          </>
        ) : (
          <>
            <p className="text-sm font-bold text-slate-300 mb-1">Auto Detect Mode</p>
            <p className="text-[11px] text-slate-600 max-w-[220px]">Navigate to any webpage with forms or UI elements, then click Generate.</p>
          </>
        )
      ) : (
        <>
          <p className="text-sm font-bold text-slate-300 mb-1">Manual Mode</p>
          <p className="text-[11px] text-slate-600 max-w-[220px]">Paste your requirement or user story on the left, then click Generate.</p>
        </>
      )}
      <div className="mt-6 flex flex-wrap gap-1.5 justify-center">
        {['Functional', 'Negative', 'Edge', 'Boundary', 'Acceptance', 'Risks'].map(t => (
          <span key={t} className="text-[9px] px-2 py-1 rounded-full font-semibold"
            style={{ background: 'rgba(91,91,214,0.08)', color: 'rgba(91,91,214,0.6)', border: '1px solid rgba(91,91,214,0.12)' }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function EmptyTabState() {
  return (
    <div className="flex items-center justify-center h-24">
      <p className="text-[11px] text-slate-700">No items in this category</p>
    </div>
  );
}

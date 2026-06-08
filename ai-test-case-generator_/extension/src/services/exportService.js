import * as XLSX from 'xlsx';

export function copyAllToClipboard(results, requirement) {
  let text = `AI TEST CASE REPORT\n${'═'.repeat(60)}\n\nRequirement:\n${requirement}\n\n`;

  const addSection = (title, items, formatFn) => {
    if (!items?.length) return;
    text += `\n${title} (${items.length})\n${'─'.repeat(40)}\n`;
    items.forEach(item => { text += formatFn(item) + '\n'; });
  };

  addSection('FUNCTIONAL TEST CASES', results.functional, tc =>
    `[${tc.id}] ${tc.title} [${tc.priority}]\nDescription: ${tc.description}\nPreconditions: ${tc.preconditions}\nSteps:\n${tc.steps?.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}\nExpected: ${tc.expectedResult}`
  );
  addSection('NEGATIVE TEST CASES', results.negative, tc =>
    `[${tc.id}] ${tc.title} [${tc.priority}]\n${tc.description}\nExpected: ${tc.expectedResult}`
  );
  addSection('EDGE CASES', results.edgeCases, tc =>
    `[${tc.id}] ${tc.title}\n${tc.description}\nExpected: ${tc.expectedResult}`
  );
  addSection('BOUNDARY VALUE CASES', results.boundaryCases, tc =>
    `[${tc.id}] ${tc.title}\n${tc.description}\nExpected: ${tc.expectedResult}`
  );
  addSection('ACCEPTANCE CRITERIA', results.acceptanceCriteria, ac =>
    `[${ac.id}] ${ac.scenario}\nGiven: ${ac.given}\nWhen: ${ac.when}\nThen: ${ac.then}\nPriority: ${ac.priority}`
  );
  addSection('RISK AREAS', results.risks, r =>
    `[${r.id}] ${r.area} [${r.category}] Impact:${r.impact} Likelihood:${r.likelihood}\n${r.description}\nMitigation: ${r.mitigation}`
  );

  if (results.qualityAnalysis) {
    const qa = results.qualityAnalysis;
    text += `\nCOVERAGE SCORE\n${'─'.repeat(40)}\nOverall: ${qa.coverageScore}%\nFunctional: ${qa.functionalCoverage}% | Negative: ${qa.negativeCoverage}% | Edge: ${qa.edgeCoverage}% | Boundary: ${qa.boundaryCoverage}%\n${qa.summary || ''}\n`;
  }

  try {
    navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  }
}

export function exportToExcel(results, requirement) {
  const wb = XLSX.utils.book_new();
  const date = new Date().toLocaleString();

  // Summary
  const qa = results.qualityAnalysis || {};
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
    ['AI Test Case Generator Report', '', ''],
    ['Generated', date, ''],
    ['', '', ''],
    ['Requirement', requirement, ''],
    ['', '', ''],
    ['Category', 'Count', 'Coverage'],
    ['Functional Test Cases', results.functional?.length || 0, `${qa.functionalCoverage || 0}%`],
    ['Negative Test Cases', results.negative?.length || 0, `${qa.negativeCoverage || 0}%`],
    ['Edge Cases', results.edgeCases?.length || 0, `${qa.edgeCoverage || 0}%`],
    ['Boundary Cases', results.boundaryCases?.length || 0, `${qa.boundaryCoverage || 0}%`],
    ['Acceptance Criteria', results.acceptanceCriteria?.length || 0, ''],
    ['Risk Areas', results.risks?.length || 0, ''],
    ['', '', ''],
    ['Overall Coverage Score', `${qa.coverageScore || 0}%`, ''],
    ['Requirement Quality', `${qa.requirementQuality?.score || 0}%`, ''],
    ['', '', ''],
    ['AI Summary', qa.summary || '', ''],
  ]), 'Summary');

  const tcHeaders = ['ID', 'Title', 'Priority', 'Description', 'Preconditions', 'Steps', 'Expected Result'];
  const tcRows = tc => [tc.id, tc.title, tc.priority, tc.description, tc.preconditions, tc.steps?.join(' → '), tc.expectedResult];

  if (results.functional?.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([tcHeaders, ...results.functional.map(tcRows)]), 'Functional');
  if (results.negative?.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([tcHeaders, ...results.negative.map(tcRows)]), 'Negative');
  if (results.edgeCases?.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([tcHeaders, ...results.edgeCases.map(tcRows)]), 'Edge Cases');
  if (results.boundaryCases?.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([tcHeaders, ...results.boundaryCases.map(tcRows)]), 'Boundary Values');

  if (results.acceptanceCriteria?.length) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ['ID', 'Scenario', 'Given', 'When', 'Then', 'Priority'],
      ...results.acceptanceCriteria.map(ac => [ac.id, ac.scenario, ac.given, ac.when, ac.then, ac.priority])
    ]), 'Acceptance Criteria');
  }

  if (results.risks?.length) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ['ID', 'Area', 'Category', 'Impact', 'Likelihood', 'Description', 'Mitigation'],
      ...results.risks.map(r => [r.id, r.area, r.category, r.impact, r.likelihood, r.description, r.mitigation])
    ]), 'Risks');
  }

  if (results.testData?.length) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([
      ['ID', 'Field', 'Type', 'Values', 'Notes'],
      ...results.testData.map(td => [td.id, td.field, td.type, td.values?.join(', '), td.notes])
    ]), 'Test Data');
  }

  XLSX.writeFile(wb, `test-cases-${Date.now()}.xlsx`);
}

export function exportToPDF(results, requirement) {
  const date = new Date().toLocaleString();
  const qa = results.qualityAnalysis || {};

  const scoreColor = (qa.coverageScore || 0) >= 85 ? '#10b981' : (qa.coverageScore || 0) >= 70 ? '#5b5bd6' : '#f59e0b';

  let html = `<!DOCTYPE html><html><head>
<title>Test Case Report — ${new Date().toLocaleDateString()}</title>
<meta charset="utf-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Space Grotesk', sans-serif; background: #f8fafc; color: #1e293b; padding: 32px; font-size: 12px; line-height: 1.5; }
  .header { background: linear-gradient(135deg, #5b5bd6, #9f7aea); padding: 24px 28px; border-radius: 12px; color: white; margin-bottom: 24px; }
  .header h1 { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
  .header p { opacity: 0.8; font-size: 11px; }
  .score-badge { display: inline-block; font-size: 28px; font-weight: 900; font-family: 'JetBrains Mono', monospace; }
  .req-box { background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 24px; }
  .req-box label { font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em; display: block; margin-bottom: 6px; }
  .req-box p { color: #334155; line-height: 1.6; }
  h2 { font-size: 13px; font-weight: 700; color: #1e293b; margin: 24px 0 10px; padding: 6px 10px; background: #f1f5f9; border-radius: 6px; border-left: 3px solid #5b5bd6; }
  .card { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; margin-bottom: 8px; page-break-inside: avoid; }
  .card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .id { font-family: 'JetBrains Mono', monospace; font-size: 9px; font-weight: 600; padding: 2px 6px; border-radius: 4px; background: #f1f5f9; color: #5b5bd6; }
  .title { font-weight: 600; font-size: 12px; color: #1e293b; }
  .badge { font-size: 9px; font-weight: 700; text-transform: uppercase; padding: 2px 6px; border-radius: 99px; margin-left: auto; }
  .badge-high { background: #fee2e2; color: #dc2626; }
  .badge-medium { background: #fef3c7; color: #d97706; }
  .badge-low { background: #d1fae5; color: #059669; }
  .field-label { font-size: 9px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 3px; margin-top: 8px; }
  .steps-list { margin: 4px 0 4px 14px; }
  .steps-list li { color: #475569; margin-bottom: 2px; }
  .expected { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 8px 10px; margin-top: 8px; }
  .expected .field-label { color: #059669; }
  .gherkin-grid { display: grid; grid-template-columns: 60px 1fr; gap: 4px 8px; margin-top: 8px; }
  .gherkin-key { font-weight: 700; }
  .given { color: #7c3aed; }
  .when { color: #5b5bd6; }
  .then { color: #059669; }
  .risk-meta { display: flex; gap: 12px; font-size: 10px; color: #94a3b8; margin: 6px 0; }
  .coverage-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
  .coverage-item { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .coverage-label { font-size: 10px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; }
  .coverage-value { font-size: 22px; font-weight: 800; font-family: 'JetBrains Mono', monospace; }
  @media print { body { padding: 16px; } }
</style>
</head><body>

<div class="header">
  <div style="display:flex; justify-content:space-between; align-items:flex-start">
    <div>
      <h1>🧪 AI Test Case Report</h1>
      <p>Generated: ${date}</p>
    </div>
    <div style="text-align:right">
      <div class="score-badge" style="color:white">${qa.coverageScore || 0}%</div>
      <div style="font-size:11px; opacity:0.8">Coverage Score</div>
    </div>
  </div>
</div>

<div class="req-box">
  <label>Requirement / Page Context</label>
  <p>${requirement.replace(/\n/g, '<br>')}</p>
</div>`;

  const addTCSection = (title, emoji, items, borderColor) => {
    if (!items?.length) return;
    html += `<h2>${emoji} ${title} <span style="font-weight:400;color:#94a3b8">(${items.length})</span></h2>`;
    items.forEach(tc => {
      const pClass = `badge-${(tc.priority || 'low').toLowerCase()}`;
      html += `<div class="card">
        <div class="card-header">
          <span class="id">${tc.id}</span>
          <span class="title">${tc.title}</span>
          <span class="badge ${pClass}">${tc.priority}</span>
        </div>
        ${tc.description ? `<p style="color:#475569">${tc.description}</p>` : ''}
        ${tc.preconditions ? `<div class="field-label">Preconditions</div><p style="color:#64748b">${tc.preconditions}</p>` : ''}
        ${tc.steps?.length ? `<div class="field-label">Steps</div><ol class="steps-list">${tc.steps.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}
        ${tc.expectedResult ? `<div class="expected"><div class="field-label">Expected Result</div><p style="color:#166534">${tc.expectedResult}</p></div>` : ''}
      </div>`;
    });
  };

  addTCSection('Functional Test Cases', '✅', results.functional, '#5b5bd6');
  addTCSection('Negative Test Cases', '❌', results.negative, '#f87171');
  addTCSection('Edge Cases', '⚡', results.edgeCases, '#fbbf24');
  addTCSection('Boundary Value Cases', '🎯', results.boundaryCases, '#34d399');

  if (results.acceptanceCriteria?.length) {
    html += `<h2>📋 Acceptance Criteria <span style="font-weight:400;color:#94a3b8">(${results.acceptanceCriteria.length})</span></h2>`;
    results.acceptanceCriteria.forEach(ac => {
      html += `<div class="card">
        <div class="card-header"><span class="id">${ac.id}</span><span class="title">${ac.scenario}</span></div>
        <div class="gherkin-grid">
          <span class="gherkin-key given">Given</span><span>${ac.given}</span>
          <span class="gherkin-key when">When</span><span>${ac.when}</span>
          <span class="gherkin-key then">Then</span><span>${ac.then}</span>
        </div>
      </div>`;
    });
  }

  if (results.risks?.length) {
    html += `<h2>⚠️ Risk Areas <span style="font-weight:400;color:#94a3b8">(${results.risks.length})</span></h2>`;
    results.risks.forEach(r => {
      html += `<div class="card">
        <div class="card-header"><span class="id">${r.id}</span><span class="title">${r.area}</span><span style="margin-left:auto;font-size:10px;color:#94a3b8">${r.category}</span></div>
        <div class="risk-meta"><span>Impact: <strong>${r.impact}</strong></span><span>Likelihood: <strong>${r.likelihood}</strong></span></div>
        <p style="color:#475569">${r.description}</p>
        ${r.mitigation ? `<div class="field-label">Mitigation</div><p style="color:#334155">${r.mitigation}</p>` : ''}
      </div>`;
    });
  }

  if (qa.coverageScore) {
    html += `<h2>📊 Coverage Analysis</h2>
    <div class="coverage-grid">
      <div class="coverage-item"><div class="coverage-label">Overall</div><div class="coverage-value" style="color:${scoreColor}">${qa.coverageScore}%</div></div>
      <div class="coverage-item"><div class="coverage-label">Req. Quality</div><div class="coverage-value" style="color:#f59e0b">${qa.requirementQuality?.score || 0}%</div></div>
      <div class="coverage-item"><div class="coverage-label">Functional</div><div class="coverage-value" style="color:#5b5bd6">${qa.functionalCoverage || 0}%</div></div>
      <div class="coverage-item"><div class="coverage-label">Negative</div><div class="coverage-value" style="color:#f87171">${qa.negativeCoverage || 0}%</div></div>
    </div>
    ${qa.summary ? `<div class="req-box" style="margin-top:12px"><label>Summary</label><p>${qa.summary}</p></div>` : ''}`;
  }

  html += '</body></html>';

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `test-report-${Date.now()}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

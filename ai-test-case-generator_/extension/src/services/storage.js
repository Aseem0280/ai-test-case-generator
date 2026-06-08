const HISTORY_KEY = 'testCaseHistory_v2';
const MAX = 50;

export async function saveToHistory(requirement, results) {
  return new Promise(resolve => {
    chrome.storage.local.get([HISTORY_KEY], data => {
      const history = data[HISTORY_KEY] || [];
      const entry = {
        id: Date.now().toString(),
        requirement: requirement.substring(0, 300),
        timestamp: Date.now(),
        results,
        counts: {
          functional: results.functional?.length || 0,
          negative: results.negative?.length || 0,
          edgeCases: results.edgeCases?.length || 0,
          boundaryCases: results.boundaryCases?.length || 0,
          total: (results.functional?.length || 0) + (results.negative?.length || 0) +
                 (results.edgeCases?.length || 0) + (results.boundaryCases?.length || 0),
        },
        coverageScore: results.qualityAnalysis?.coverageScore || 0,
      };
      chrome.storage.local.set({ [HISTORY_KEY]: [entry, ...history].slice(0, MAX) }, () => resolve(entry));
    });
  });
}

export async function getHistory() {
  return new Promise(resolve => {
    chrome.storage.local.get([HISTORY_KEY], data => resolve(data[HISTORY_KEY] || []));
  });
}

export async function deleteHistoryEntry(id) {
  return new Promise(resolve => {
    chrome.storage.local.get([HISTORY_KEY], data => {
      const updated = (data[HISTORY_KEY] || []).filter(e => e.id !== id);
      chrome.storage.local.set({ [HISTORY_KEY]: updated }, resolve);
    });
  });
}

export async function clearHistory() {
  return new Promise(resolve => chrome.storage.local.remove([HISTORY_KEY], resolve));
}

export async function getPendingRequirement() {
  return new Promise(resolve => {
    chrome.runtime.sendMessage({ type: 'GET_SELECTED_TEXT' }, data => {
      if (chrome.runtime.lastError) return resolve({});
      resolve(data || {});
    });
  });
}

export async function clearPendingRequirement() {
  return new Promise(resolve => {
    chrome.runtime.sendMessage({ type: 'CLEAR_PENDING' }, () => resolve());
  });
}

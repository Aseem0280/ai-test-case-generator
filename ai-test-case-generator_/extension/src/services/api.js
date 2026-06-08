const API_BASE = 'https://ai-test-case-generator-production.up.railway.app/api';

export async function generateTestCases(requirement) {
  let response;
  try {
    response = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requirement }),
      signal: AbortSignal.timeout(60000),
    });
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Request timed out. The AI is taking too long — try a shorter requirement.');
    throw new Error('Cannot reach backend. Make sure it is running on http://localhost:3001');
  }

  let data;
  try { data = await response.json(); } catch { throw new Error('Invalid response from backend.'); }

  if (!response.ok) throw new Error(data?.error || `Server error (${response.status})`);
  return data;
}

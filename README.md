# 🧪 AI Test Case Generator v2.0

A production-ready Chrome Extension that uses **Groq AI (llama-3.3-70b)** to generate comprehensive test cases — automatically from any webpage, or from manual requirements.

---

## ⚡ Quick Start (5 minutes)

### 1. Get a Free Groq API Key
→ [console.groq.com](https://console.groq.com) · Sign in · API Keys · Create key

### 2. Backend Setup
```bash
cd backend
cp .env.example .env        # then open .env and paste your GROQ_API_KEY
npm install
npm run dev
# ✅ Running at http://localhost:3001
```

### 3. Build Extension
```bash
cd extension
npm install
npm run build
# ✅ Built to extension/dist/
```

### 4. Load in Chrome
1. Open `chrome://extensions/`
2. Enable **Developer Mode** (top right)
3. Click **Load unpacked** → select `extension/dist/`
4. Pin the 🧪 icon

---

## 🎯 Two Modes

### Auto Detect
Open any webpage → click 🧪 → extension scans forms, inputs, buttons automatically → click **Generate for This Page**

### Manual
Click 🧪 → switch to Manual tab → paste your requirement → click **Generate Test Cases**

### Context Menu
Highlight any text on a webpage → right-click → **🧪 Generate Test Cases**

---

## 📦 What Gets Generated

| Tab | Contents |
|-----|----------|
| ✅ Functional | 5+ happy-path test cases with steps |
| ❌ Negative | 4+ invalid input & error scenarios |
| ⚡ Edge Cases | 4+ unusual & boundary scenarios |
| 🎯 Boundary Values | 4+ min/max value tests |
| 📋 Acceptance Criteria | 4+ Gherkin Given/When/Then |
| ⚠️ Risks | 4+ risk items with mitigation |
| 📊 Coverage | Score, quality analysis, bug-prone areas |

---

## 📤 Export Options

- **Copy All** — full report to clipboard
- **Excel (.xlsx)** — separate sheets per category
- **Report (.html)** — print-ready HTML report

---

## 🔧 Tech Stack

| Layer | Tech |
|-------|------|
| AI | Groq · llama-3.3-70b-versatile |
| Backend | Node.js · Express · Joi · Helmet |
| Extension | React 18 · Tailwind CSS · Webpack 5 · MV3 |
| Export | SheetJS (xlsx) · HTML report |
| Storage | Chrome Storage API |

---

## 🛠 Development

```bash
# Backend with hot reload
cd backend && npm run dev

# Extension with file watching
cd extension && npm run dev
# Then reload extension in chrome://extensions/
```

---

## ❓ Troubleshooting

| Problem | Fix |
|---------|-----|
| "Cannot reach backend" | Start backend with `npm run dev` in /backend |
| "AI rate limit" | Wait 30s, Groq free tier resets quickly |
| "Page scan failed" | Refresh the page and try again, or use Manual mode |
| Context menu missing | Reload extension in chrome://extensions/ |
| Popup is blank | Right-click icon → Inspect → check Console |

---

## 🔐 Security
- API key lives only in backend `.env` — never exposed to browser
- Rate limited: 100 requests / 15 minutes
- Input sanitized with Joi schema validation
- Helmet.js security headers on all responses

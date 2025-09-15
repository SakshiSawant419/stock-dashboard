# 📈 Stock Price Dashboard (React + TypeScript + Tailwind)

A lightweight stock dashboard that fetches stock quotes and history from Alpha Vantage (free API, API key required). Includes caching + fallback to mock data when rate-limited:

- A **responsive table** with Symbol, Price, and Change%
- **Search** and **sorting**
- **Loading** and **error** states
- A simple **trend chart** (last ~60 trading days) using Chart.js

> Meets all core requirements and several optional features (loading, sorting/search, chart, error handling).  
> API: Alpha Vantage (GLOBAL_QUOTE and TIME_SERIES_DAILY).
---

## 🧱 Tech Stack

- **React 18 + TypeScript** (Vite)
- **Tailwind CSS**
- **Chart.js** (optional trend chart)

---

## 🚀 Local Dev

```bash
# 1) Install deps
npm i

# 2) Start dev server
npm run dev
```

Open the printed URL (usually http://localhost:5173).

---
<!-- 
## ☁️ Deploy (Vercel / Netlify / GitHub Pages)

### Vercel (recommended)
1. Create a new project and import this repo.
2. Framework preset: **Vite**
3. Build command: `npm run build`
4. Output: `dist`
5. Deploy.

### Netlify
- Build command: `npm run build`
- Publish directory: `dist`

### GitHub Pages
1. `npm run build`
2. Push the `dist/` folder to `gh-pages` branch (use `gh-pages` package or GitHub Action).

--- -->

## 🧪 What’s implemented (beyond core)

- ✅ Responsive **Tailwind** UI
- ✅ **Loading** and **error** states
- ✅ **Search** + **sorting**
- ✅ **Chart** (last ~60 trading days)
- ✅ **Add/Remove** tickers

---

<!-- ## 🔧 Notes

- Data source: **Stooq CSV**. For US tickers we request `TICKER.us` behind the scenes.
- Prices are **delayed** and for demo purposes only.
- If Stooq fails temporarily, a row may show `—` until refresh.

---

## 📦 Project Structure

```
src/
  App.tsx               # page, fetch logic, chart
  stooq.ts              # data helpers
  components/
    StockTable.tsx      # table with search/sort
  main.tsx
  index.css
tailwind.config.js
postcss.config.js
vite.config.ts
```

---

## 📝 Submission Text (copy/paste)

**1) Deployed app URL:**  
<your Vercel/Netlify/GitHub Pages link>

**2) GitHub repo link:**  
<your GitHub repository link>

**3) Short description:**  
- Fetches quotes & history from **Stooq** (no API key).  
- Displays a **Tailwind** table with **symbol, price, change%**, plus **search**, **sorting**, **loading**, and **error** states.  
- Includes a **trend chart** (Chart.js) for the selected ticker.  
- Deployed on **Vercel** (or Netlify/GitHub Pages).
``` -->

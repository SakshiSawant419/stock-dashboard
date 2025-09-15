// src/stooq.ts
import type { Quote } from "./App"

const API_KEY = import.meta.env.VITE_ALPHA_KEY
if (!API_KEY) console.warn("VITE_ALPHA_KEY missing. Create .env and restart dev server.")

// -------- tiny timed cache to avoid hammering the API
const cache = new Map<string, { t: number; data: any }>()
const TTL_MS = 45_000 // 45s

async function getJSON(url: string) {
  const hit = cache.get(url)
  const now = Date.now()
  if (hit && now - hit.t < TTL_MS) return hit.data
  const res = await fetch(url)
  const data = await res.json()
  cache.set(url, { t: now, data })
  return data
}

// -------- mock generator (seeded by symbol so it looks stable)
let _usedMock = false
export function wasMocked() { return _usedMock }

function seedFrom(sym: string) {
  let s = 0
  for (let i = 0; i < sym.length; i++) s = (s * 31 + sym.charCodeAt(i)) >>> 0
  return s || 1
}
function rand(seed: number) {
  // xorshift32
  let x = seed || 1
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5
    return (x >>> 0) / 4294967296
  }
}

function mockHistory(symbol: string, days = 60) {
  const r = rand(seedFrom(symbol))
  const base = 50 + Math.floor(r() * 250) // 50..300
  let price = base
  const out: { date: string; close: number }[] = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    // pretend business days; step by ±2% drift + tiny noise
    price = Math.max(5, price * (1 + (r() - 0.5) * 0.02) + (r() - 0.5))
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const date = d.toISOString().slice(0, 10)
    out.push({ date, close: Number(price.toFixed(2)) })
  }
  return out
}

function mockQuote(symbol: string): Quote {
  const h = mockHistory(symbol, 2)
  const prev = h[0].close
  const last = h[1].close
  const changePct = ((last - prev) / prev) * 100
  return {
    symbol: symbol.toUpperCase(),
    price: Number(last.toFixed(2)),
    changePct: Number(changePct.toFixed(2)),
    updatedAt: new Date().toISOString(),
  }
}

// -------- Alpha Vantage (primary) with graceful fallback

export async function fetchLatestFromStooq(symbol: string): Promise<Quote> {
  _usedMock = false
  const url =
    `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${API_KEY}`
  const data = await getJSON(url)

  if (data?.Note || data?.Information || !data?.["Global Quote"]) {
    console.warn("Alpha latest response:", data)
    _usedMock = true
    return mockQuote(symbol)
  }

  const q = data["Global Quote"] as Record<string, string>
  const price = Number(q["05. price"])
  const rawPct = q["10. change percent"] ?? "0"
  const changePct = Number(String(rawPct).replace("%", ""))

  if (!Number.isFinite(price)) {
    _usedMock = true
    return mockQuote(symbol)
  }

  return {
    symbol: (q["01. symbol"] || symbol).toUpperCase(),
    price,
    changePct: Number.isFinite(changePct) ? changePct : 0,
    updatedAt: new Date().toISOString(),
  }
}

export async function fetchHistoryFromStooq(symbol: string, days = 60) {
  _usedMock = false
  const url =
    `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(symbol)}&apikey=${API_KEY}`
  const data = await getJSON(url)

  if (data?.Note || data?.Information || !data?.["Time Series (Daily)"]) {
    console.warn("Alpha history response:", data)
    _usedMock = true
    return mockHistory(symbol, days)
  }

  const ts = data["Time Series (Daily)"] as Record<string, Record<string, string>>
  const sortedDesc = Object.keys(ts).sort((a, b) => (a < b ? 1 : -1))
  const latest = sortedDesc.slice(0, days).reverse()

  return latest
    .map((date) => ({ date, close: Number(ts[date]["4. close"]) }))
    .filter((r) => Number.isFinite(r.close))
}
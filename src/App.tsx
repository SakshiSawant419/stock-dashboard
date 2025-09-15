import React, { useEffect, useMemo, useState } from 'react'
import { StockTable } from './components/StockTable'
import { fetchLatestFromStooq, fetchHistoryFromStooq } from './stooq'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler)

export type Quote = {
  symbol: string
  price: number
  changePct: number
  updatedAt: string
}

// Keep initial requests under Alpha Vantage's 5 calls/min free limit
const DEFAULTS = ['AAPL', 'MSFT']

export default function App() {
  const [symbols, setSymbols] = useState<string[]>(DEFAULTS)
  const [quotes, setQuotes] = useState<Record<string, Quote | null>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newTicker, setNewTicker] = useState('')
  const [selected, setSelected] = useState<string>('AAPL')
  const [history, setHistory] = useState<{ date: string; close: number }[] | null>(null)

  // Confirm env is loaded
  useEffect(() => {
    // will print "loaded" if .env was picked up
    // (remove after verifying)
    // eslint-disable-next-line no-console
    console.log('alpha key?', import.meta.env.VITE_ALPHA_KEY ? 'loaded' : 'missing')
  }, [])

  useEffect(() => {
    void loadQuotes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols.join(',')])

  useEffect(() => {
    void loadHistory(selected)
  }, [selected])

  async function loadQuotes() {
    setLoading(true)
    setError(null)
    const map: Record<string, Quote | null> = {}
    try {
      for (const s of symbols) {
        try {
          const q = await fetchLatestFromStooq(s) // Alpha Vantage under the hood
          map[s] = q
        } catch (e) {
          console.error('quote failed for', s, e)
          map[s] = null
        }
        // small delay to avoid 5 req/min burst
        await new Promise((r) => setTimeout(r, 1200))
      }
      setQuotes(map)
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load quotes')
    } finally {
      setLoading(false)
    }
  }

  async function loadHistory(sym: string) {
    try {
      const h = await fetchHistoryFromStooq(sym, 60) // Alpha Vantage TIME_SERIES_DAILY
      setHistory(h)
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error('history failed for', sym, e)
      setHistory(null)
    }
  }

  function addSymbol(e: React.FormEvent) {
    e.preventDefault()
    const t = newTicker.toUpperCase().trim()
    if (!t) return
    if (!symbols.includes(t)) setSymbols([...symbols, t])
    setNewTicker('')
  }

  function removeSymbol(sym: string) {
    const next = symbols.filter((s) => s !== sym)
    setSymbols(next)
    if (selected === sym) setSelected(next[0] ?? '')
  }

  const dataForChart = useMemo(() => {
    if (!history) return null
    return {
      labels: history.map((h) => h.date),
      datasets: [
        {
          label: selected + ' close',
          data: history.map((h) => h.close),
          tension: 0.25,
          fill: true,
        },
      ],
    }
  }, [history, selected])

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold">📈 Stock Price Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Built with React + TypeScript + Tailwind. Data via Alpha&nbsp;Vantage (free tier).
        </p>
      </header>

      <form
        onSubmit={addSymbol}
        className="flex flex-col sm:flex-row gap-2 items-start sm:items-center mb-4"
      >
        <input
          value={newTicker}
          onChange={(e) => setNewTicker(e.target.value)}
          placeholder="Add ticker (e.g., NFLX)"
          className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
        >
          Add
        </button>
        <button
          type="button"
          onClick={loadQuotes}
          className="px-4 py-2 rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 transition"
        >
          Refresh
        </button>
      </form>

      {loading && <div className="py-4 text-sm text-gray-600">Loading latest prices…</div>}
      {error && <div className="py-2 text-sm text-red-600">{error}</div>}

      <StockTable
        quotes={quotes}
        symbols={symbols}
        onRemove={removeSymbol}
        onSelect={setSelected}
        selected={selected}
      />

      <section className="mt-8">
        <h2 className="text-lg font-medium mb-3">Trend (last ~60 trading days)</h2>
        {!dataForChart ? (
          <div className="text-sm text-gray-600">No chart data available.</div>
        ) : (
          <div className="bg-white rounded-xl border p-4">
            <Line
              data={dataForChart}
              options={{
                responsive: true,
                scales: {
                  x: { display: false },
                  y: { ticks: { callback: (v) => '$' + v } },
                },
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        )}
      </section>

      <footer className="mt-10 text-xs text-gray-500">
        Tip: Click a row to update the chart • Free tier is ~5 calls/min • Data via Alpha Vantage
      </footer>
    </div>
  )
}
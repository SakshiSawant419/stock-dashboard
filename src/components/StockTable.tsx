import React, { useMemo, useState } from 'react'
import type { Quote } from '../App'

type Props = {
  symbols: string[]
  quotes: Record<string, Quote | null>
  onRemove: (s: string) => void
  onSelect: (s: string) => void
  selected: string
}

type SortKey = 'symbol' | 'price' | 'changePct'

export const StockTable: React.FC<Props> = ({ symbols, quotes, onRemove, onSelect, selected }) => {
  const [sortKey, setSortKey] = useState<SortKey>('symbol')
  const [asc, setAsc] = useState(true)
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const list = symbols
      .filter((s) => s.toLowerCase().includes(query.toLowerCase()))
      .map((s) => ({ symbol: s, quote: quotes[s] ?? null }))
    return list.sort((a, b) => {
      const qa = a.quote
      const qb = b.quote
      let va: number | string = a.symbol
      let vb: number | string = b.symbol
      if (sortKey === 'price') {
        va = qa?.price ?? -Infinity
        vb = qb?.price ?? -Infinity
      } else if (sortKey === 'changePct') {
        va = qa?.changePct ?? -Infinity
        vb = qb?.changePct ?? -Infinity
      }
      if (va < vb) return asc ? -1 : 1
      if (va > vb) return asc ? 1 : -1
      return 0
    })
  }, [symbols, quotes, sortKey, asc, query])

  function toggleSort(k: SortKey) {
    if (k === sortKey) setAsc(!asc)
    else {
      setSortKey(k)
      setAsc(true)
    }
  }

  return (
    <div className="bg-white rounded-xl border overflow-hidden">
      <div className="p-3 flex items-center gap-3 justify-between flex-wrap">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tickers…"
          className="border border-gray-300 rounded-lg px-3 py-2 w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="text-xs text-gray-500">Sort by:
          <button className="ml-2 underline" onClick={() => toggleSort('symbol')}>Symbol</button> ·
          <button className="ml-2 underline" onClick={() => toggleSort('price')}>Price</button> ·
          <button className="ml-2 underline" onClick={() => toggleSort('changePct')}>Change%</button>
        </div>
      </div>
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100">
          <tr className="text-left">
            <th className="px-4 py-2">Symbol</th>
            <th className="px-4 py-2">Price</th>
            <th className="px-4 py-2">Change%</th>
            <th className="px-4 py-2 w-20"> </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ symbol, quote }) => {
            const isSel = symbol === selected
            return (
              <tr
                key={symbol}
                className={`border-t cursor-pointer ${isSel ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                onClick={() => onSelect(symbol)}
              >
                <td className="px-4 py-2 font-medium">{symbol}</td>
                <td className="px-4 py-2">
                  {quote ? '$' + quote.price.toFixed(2) : <span className="text-gray-400">—</span>}
                </td>
                <td className="px-4 py-2">
                  {quote ? (
                    <span className={quote.changePct >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {quote.changePct >= 0 ? '+' : ''}{quote.changePct.toFixed(2)}%
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemove(symbol) }}
                    className="text-xs text-gray-500 hover:text-red-600 underline"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="px-4 py-2 text-xs text-gray-500">Click a row to update the chart.</div>
    </div>
  )
}

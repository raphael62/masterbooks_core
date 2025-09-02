import { useMemo, useState } from 'react'
import Modal from './Modal'

type Column<T> = { header: string; render: (row: T) => React.ReactNode; width?: string }
type Props<T> = {
  title: string
  rows: T[]
  columns: Column<T>[]
  onChoose: (row: T) => void
  onClose: () => void
  filterKeys?: (keyof T)[]
}

export default function Lookup<T extends Record<string, any>>({
  title, rows, columns, onChoose, onClose, filterKeys
}: Props<T>) {
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    if (!q.trim()) return rows
    const s = q.toLowerCase()
    if (!filterKeys?.length) return rows
    return rows.filter(r =>
      filterKeys.some(k => String(r[k] ?? '').toLowerCase().includes(s))
    )
  }, [q, rows, filterKeys])

  return (
    <Modal title={title} onClose={onClose} maxWidth={900}>
      <div className="mb-2 flex items-center gap-2">
        <input
          autoFocus
          placeholder="Type to search…"
          value={q}
          onChange={e => setQ(e.target.value)}
          className="h-9 w-full rounded-md border border-slate-300 px-2 text-sm"
        />
      </div>
      <div className="max-h-[60vh] overflow-auto rounded-lg border">
        <table className="w-full border-collapse text-[13px]">
          <thead className="bg-slate-50 text-left text-slate-700">
            <tr>
              {columns.map((c, i) => (
                <th key={i} className="px-3 py-2" style={{ width: c.width }}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={i} className="cursor-pointer border-t hover:bg-blue-50"
                  onClick={() => onChoose(r)}>
                {columns.map((c, j) => (
                  <td key={j} className="px-3 py-2">{c.render(r)}</td>
                ))}
              </tr>
            ))}
            {!filtered.length && (
              <tr><td className="px-3 py-4 text-center" colSpan={columns.length}>No matches</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}

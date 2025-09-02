import { useMemo, useState } from 'react'
import { Check, Pencil, Plus, Search, Trash2, ChevronDown } from 'lucide-react'

type Item = { id: string; label: string }
type Props = {
  items: Item[]
  valueId?: string
  onChange: (id?: string) => void
  // async ops:
  onCreate: (label: string) => Promise<void>
  onRename: (id: string, label: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  placeholder?: string
}

export default function CrudSelect({
  items, valueId, onChange, onCreate, onRename, onDelete, placeholder = 'Select...'
}: Props) {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const [newLabel, setNewLabel] = useState('')

  const filtered = useMemo(() => {
    if (!filter) return items
    return items.filter(i =>
      i.label.toLowerCase().includes(filter.toLowerCase())
    )
  }, [items, filter])

  const selected = items.find(i => i.id === valueId)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex h-9 w-full items-center justify-between rounded-md border border-slate-300 px-2 text-left text-sm"
      >
        <span>{selected ? selected.label : placeholder}</span>
        <ChevronDown className="h-4 w-4 opacity-70" />
      </button>

      {open && (
        <div className="absolute z-10 mt-1 w-[360px] rounded-md border bg-white p-2 shadow-lg">
          <div className="mb-2 flex items-center gap-2">
            <Search className="h-4 w-4 opacity-60" />
            <input
              autoFocus
              className="h-8 flex-1 rounded border border-slate-300 px-2 text-sm"
              placeholder="Search..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>

          <div className="max-h-60 overflow-auto">
            {filtered.map(i => (
              <div key={i.id} className="group flex items-center gap-2 rounded px-2 py-1 hover:bg-slate-50">
                <button
                  className="flex flex-1 items-center gap-2 text-left text-sm"
                  onClick={() => { onChange(i.id); setOpen(false) }}
                >
                  {valueId === i.id && <Check className="h-4 w-4" />}
                  <span>{i.label}</span>
                </button>
                <button
                  title="Rename"
                  className="invisible rounded p-1 text-slate-600 hover:bg-slate-100 group-hover:visible"
                  onClick={async () => {
                    const next = prompt('Rename to:', i.label)
                    if (next && next.trim() && next.trim() !== i.label) {
                      await onRename(i.id, next.trim())
                    }
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  title="Delete"
                  className="invisible rounded p-1 text-rose-700 hover:bg-rose-50 group-hover:visible"
                  onClick={async () => {
                    if (confirm('Delete this item?')) await onDelete(i.id)
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="px-2 py-1 text-sm text-slate-500">No matches</div>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2">
            <input
              className="h-8 flex-1 rounded border border-slate-300 px-2 text-sm"
              placeholder="New item"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
            />
            <button
              className="rounded-md bg-brand-600 p-2 text-white"
              onClick={async () => {
                if (!newLabel.trim()) return
                await onCreate(newLabel.trim())
                setNewLabel('')
              }}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

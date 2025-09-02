import { useEffect, useRef, useState } from 'react';

type Props = {
  value: string;
  options: string[];
  placeholder?: string;
  newPlaceholder?: string;
  onChange: (v: string) => void;
  onAdd: (name: string) => Promise<void> | void;
  onDelete?: (current: string) => Promise<void> | void; // delete only
};

/**
 * Combobox with:
 *  - dropdown list (✓ indicates selected)
 *  - inline "New ..." add with [+]
 *  - optional Delete button next to the control
 * No rename button (as requested).
 */
export default function ComboCrud({
  value,
  options,
  placeholder = 'Select',
  newPlaceholder = 'New value',
  onChange,
  onAdd,
  onDelete,
}: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [newText, setNewText] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const filtered = options.filter(
    (o) => !q || o.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div ref={rootRef} className="relative flex items-center gap-2">
      {/* Control (minimal frame) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-9 min-w-[10rem] flex-1 rounded bg-white px-3 text-left text-sm shadow-sm ring-1 ring-slate-300 hover:ring-slate-400"
      >
        {value || <span className="text-slate-400">{placeholder}</span>}
        <span className="float-right text-slate-400">▾</span>
      </button>

      {/* Delete next to the control (only action outside) */}
      {onDelete && (
        <button
          type="button"
          title="Delete"
          disabled={!value}
          className="h-9 w-9 rounded text-slate-600 ring-1 ring-slate-300 hover:bg-red-50 disabled:opacity-40"
          onClick={async () => {
            if (!value) return;
            if (!confirm(`Delete "${value}"?`)) return;
            await onDelete(value);
            onChange('');
          }}
        >
          🗑
        </button>
      )}

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-[26rem] rounded bg-white shadow-lg ring-1 ring-slate-300">
          {/* quick filter */}
          <div className="border-b p-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="h-8 w-full rounded border border-slate-300 px-2 text-sm"
            />
          </div>

          {/* list */}
          <div className="max-h-60 overflow-auto py-1 text-sm">
            {filtered.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                  setQ('');
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-slate-100"
              >
                <span className="w-4 text-slate-500">{o === value ? '✓' : ''}</span>
                <span>{o}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-slate-500">No matches</div>
            )}
          </div>

          {/* Add new */}
          <div className="flex items-center gap-2 border-t p-2">
            <input
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder={newPlaceholder}
              className="h-8 flex-1 rounded border border-slate-300 px-2 text-sm"
            />
            <button
              type="button"
              className="h-8 w-8 rounded border border-slate-300 text-slate-600 hover:bg-slate-100"
              onClick={async () => {
                const name = newText.trim();
                if (!name) return;
                await onAdd(name);
                onChange(name);
                setNewText('');
                setOpen(false);
                setQ('');
              }}
              title="Add"
            >
              +
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

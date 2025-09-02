export default function Overview({ title = 'Overview' }: { title?: string }) {
  return (
    <div className="rounded border bg-white p-4">
      <h1 className="text-lg font-semibold mb-2">{title}</h1>
      <p className="text-slate-600 text-sm">This is a placeholder overview for the selected module.</p>
    </div>
  )
}

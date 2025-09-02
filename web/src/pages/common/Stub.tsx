export default function Stub({ title }: { title: string }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h2 className="mb-2 text-[16px] font-semibold">{title}</h2>
      <p className="text-sm text-slate-700">
        This is a placeholder page. We’ll implement the full workflow next.
      </p>
    </div>
  )
}

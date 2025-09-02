import { useQuery } from '@tanstack/react-query'

async function fetchProducts() {
  const res = await fetch('http://localhost:8080/api/products')
  if (!res.ok) throw new Error('API error')
  return res.json() as Promise<Array<{product_code:string; name:string; pack_unit:number}>>
}

export default function App() {
  const { data, isLoading, error } = useQuery({ queryKey: ['products'], queryFn: fetchProducts })

  if (isLoading) return <p style={{padding:24}}>Loading…</p>
  if (error) return <p style={{padding:24, color:'crimson'}}>Error: {(error as Error).message}</p>

  return (
    <div style={{padding:24, fontFamily:'system-ui, sans-serif'}}>
      <h1>MasterBooks Core</h1>
      <p>This is a clean starter. Products from DB:</p>
      <ul>
        {data?.map(p => <li key={p.product_code}>{p.product_code} — {p.name} (pack {p.pack_unit})</li>)}
      </ul>
      <p style={{marginTop:16, fontSize:12, opacity:0.7}}>Tip: Use /api/price/:productCode/:priceType/:date to fetch carton price.</p>
    </div>
  )
}

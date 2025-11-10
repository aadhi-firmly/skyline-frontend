import { Navbar } from '@/components/layout/navbar'
import { getProducts, type Product } from '@/lib/products'
import ProductsClient from './products-client'

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
  let products: Product[] = []
  let error = ''

  try {
    products = await getProducts()
  } catch (err) {
    error = err instanceof Error ? err.message : 'Unable to load products'
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#06060C] text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_top,_rgba(148,163,255,0.28),_transparent_65%)] blur-3xl" />
      <div className="pointer-events-none absolute -left-32 top-48 h-72 w-72 rounded-full bg-gradient-to-br from-[#6366f1]/30 to-[#ec4899]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-28 h-80 w-80 rounded-full bg-gradient-to-br from-[#f472b6]/30 to-[#818cf8]/25 blur-[140px]" />

      <Navbar />

      <ProductsClient products={products} error={error} />
    </div>
  )
}

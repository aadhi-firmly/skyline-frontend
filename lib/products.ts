const PRODUCTS_API_URL =
  process.env.NEXT_PUBLIC_PRODUCTS_API_URL || 'https://db-worker.aadhi18082003.workers.dev'

export interface Product {
  product_id: number
  name: string
  price: number
  stock: number | null
  image_url: string | null
  description: string | null
}

export async function getProducts(): Promise<Product[]> {
  const url = `${PRODUCTS_API_URL}/products?ts=${Date.now()}`
  const response = await fetch(url, { cache: 'no-store' })

  const payload = await response.json()

  if (!response.ok) {
    throw new Error(payload?.error || 'Failed to fetch products')
  }

  const products: unknown = Array.isArray(payload) ? payload : payload?.products

  if (!Array.isArray(products)) {
    return []
  }

  return products as Product[]
}

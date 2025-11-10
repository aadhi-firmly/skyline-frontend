'use client'

const ORDERS_API_URL =
  process.env.NEXT_PUBLIC_ORDERS_API_URL ?? 'https://orders-worker.aadhi18082003.workers.dev'

interface PlaceOrderPayload {
  address: string
  delivery_mode?: string
}

export interface OrderRecord {
  order_id: number
  total_amount: number
  address: string
  delivery_mode: string | null
  status: string | null
  created_at: string
}

export async function placeOrder(token: string, payload: PlaceOrderPayload) {
  const res = await fetch(`${ORDERS_API_URL}/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const text = await res.text()
  let data: any = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch (err) {
      if (!res.ok) {
        throw new Error(text)
      }
      throw new Error('Invalid response from orders API')
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || 'Unable to place order')
  }

  return data
}

export async function fetchOrders(token: string): Promise<OrderRecord[]> {
  const res = await fetch(`${ORDERS_API_URL}/orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const text = await res.text()
  let data: any = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch (err) {
      if (!res.ok) {
        throw new Error(text)
      }
      throw new Error('Invalid response from orders API')
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || 'Unable to fetch orders')
  }

  return Array.isArray(data?.orders) ? (data.orders as OrderRecord[]) : []
}

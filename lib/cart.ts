'use client'

const CART_API_URL =
  process.env.NEXT_PUBLIC_CART_API_URL ?? 'https://cart-worker.aadhi18082003.workers.dev'

function authHeaders(token: string, contentType = 'application/json') {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  }

  if (contentType) headers['Content-Type'] = contentType
  return headers
}

async function handleResponse<T>(res: Response): Promise<T> {
  const text = await res.text()
  let data: any = undefined
  if (text) {
    try {
      data = JSON.parse(text)
    } catch (err) {
      if (!res.ok) {
        throw new Error(text)
      }
      throw new Error('Invalid response from server')
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || 'Request failed')
  }

  return (data ?? {}) as T
}

export async function addToCart(token: string, productId: number, quantity = 1) {
  const res = await fetch(`${CART_API_URL}/cart/add`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ product_id: productId, quantity }),
  })
  return handleResponse(res)
}

export interface CartItem {
  cart_item_id: number
  product_id: number
  name: string
  price: number
  image_url: string | null
  quantity: number
  line_total: number
}

export interface CartResponse {
  cart_id: number
  total: number
  items: CartItem[]
}

export async function fetchCart(token: string): Promise<CartResponse> {
  const res = await fetch(`${CART_API_URL}/cart`, {
    method: 'GET',
    headers: authHeaders(token, ''),
  })
  return handleResponse(res)
}

export async function incrementCartItem(token: string, productId: number) {
  const res = await fetch(`${CART_API_URL}/cart/items/${productId}/increment`, {
    method: 'POST',
    headers: authHeaders(token, ''),
  })
  return handleResponse(res)
}

export async function decrementCartItem(token: string, productId: number) {
  const res = await fetch(`${CART_API_URL}/cart/items/${productId}/decrement`, {
    method: 'POST',
    headers: authHeaders(token, ''),
  })
  return handleResponse(res)
}

export async function setCartQuantity(token: string, productId: number, quantity: number) {
  const res = await fetch(`${CART_API_URL}/cart/items/${productId}/quantity`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ quantity }),
  })
  return handleResponse(res)
}

export async function removeCartItem(token: string, productId: number) {
  const res = await fetch(`${CART_API_URL}/cart/remove/${productId}`, {
    method: 'DELETE',
    headers: authHeaders(token, ''),
  })
  return handleResponse(res)
}

export async function clearCart(token: string) {
  const res = await fetch(`${CART_API_URL}/cart/clear`, {
    method: 'DELETE',
    headers: authHeaders(token, ''),
  })
  return handleResponse(res)
}

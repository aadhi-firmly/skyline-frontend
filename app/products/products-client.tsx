'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Minus, Plus, X } from 'lucide-react'

import { Product } from '@/lib/products'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import {
  addToCart,
  fetchCart,
  setCartQuantity,
  removeCartItem,
  clearCart,
  type CartResponse,
  type CartItem,
} from '@/lib/cart'
import { placeOrder, fetchOrders, type OrderRecord } from '@/lib/orders'
import { AUTH_EVENT, fetchProfile, fetchSession, type StoredUser } from '@/lib/auth'
const RECOMMEND_API_URL =
  process.env.NEXT_PUBLIC_LLM_API_URL || 'https://llm-worker.aadhi18082003.workers.dev/recommend'

interface ProductsClientProps {
  products: Product[]
  error?: string
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(value)
}

const VIEWS_WS_URL =
  process.env.NEXT_PUBLIC_VIEWS_WS_URL ?? 'wss://ws-worker.aadhi18082003.workers.dev'

export default function ProductsClient({ products, error = '' }: ProductsClientProps) {
  const [showEntryPrompt, setShowEntryPrompt] = useState(false)
  const [cartModalOpen, setCartModalOpen] = useState(false)
  const [cartLoading, setCartLoading] = useState(false)
  const [cartData, setCartData] = useState<CartResponse | null>(null)
  const [cartMessage, setCartMessage] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [cartStep, setCartStep] = useState(0)
  const [pendingItems, setPendingItems] = useState<CartItem[]>([])
  const [hasLocalChanges, setHasLocalChanges] = useState(false)
  const [cartSyncLoading, setCartSyncLoading] = useState(false)
  const [clearCartLoading, setClearCartLoading] = useState(false)
  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
  })
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileData, setProfileData] = useState<{ name: string; email: string; address?: string | null } | null>(
    null,
  )
  const [shippingMode, setShippingMode] = useState<'saved' | 'custom'>('custom')
  const [deliveryOption, setDeliveryOption] = useState<'express' | 'normal'>('express')
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [placingOrder, setPlacingOrder] = useState(false)
  const [ordersModalOpen, setOrdersModalOpen] = useState(false)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState('')
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [sessionUser, setSessionUser] = useState<StoredUser | null>(null)
  const [viewCount, setViewCount] = useState(0)

  // Recommend modal state
  const [recommendModalOpen, setRecommendModalOpen] = useState(false)
  const [recommendLoading, setRecommendLoading] = useState(false)
  const [recommendError, setRecommendError] = useState<string | null>(null)
  const [recommendQuery, setRecommendQuery] = useState('')
  const [recommendBudget, setRecommendBudget] = useState<string>('')
  const [recommendedProduct, setRecommendedProduct] = useState<Product | null>(null)

  // Costs configuration
  const TAX_RATE = 0.10
  const DELIVERY_FEES = {
    express: 15,
    normal: 5,
  } as const

  const handleShippingChange = useCallback((field: keyof typeof shippingInfo, value: string) => {
    setShippingInfo((prev) => ({ ...prev, [field]: value }))
  }, [])

  const syncSession = useCallback(async () => {
    try {
      const session = await fetchSession()
      const token = session?.token ?? null
      const user = session?.user ?? null
      setSessionToken(token)
      setSessionUser(user)
      setShowEntryPrompt(!token)
    } catch (err) {
      console.warn('[products] Failed to sync session', err)
      setSessionToken(null)
      setSessionUser(null)
      setShowEntryPrompt(true)
    }
  }, [])

  useEffect(() => {
    syncSession()
  }, [syncSession])

  useEffect(() => {
    const handler = () => {
      syncSession().catch((err) => console.warn('[products] Failed to sync session on event', err))
    }
    window.addEventListener(AUTH_EVENT, handler)
    return () => window.removeEventListener(AUTH_EVENT, handler)
  }, [syncSession])

  useEffect(() => {
    if (!VIEWS_WS_URL) return
    let socket: WebSocket | null = null
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null
    let isClosing = false

    const connect = () => {
      try {
        socket = new WebSocket(VIEWS_WS_URL)
      } catch (err) {
        console.warn('[products] Failed to create websocket', err)
        reconnectTimer = setTimeout(connect, 3000)
        return
      }

      socket.addEventListener('open', () => {
        socket?.send('ping')
      })

      socket.addEventListener('message', (event) => {
        try {
          const data = JSON.parse(event.data)
          if (typeof data.viewers === 'number') {
            setViewCount(data.viewers)
          }
        } catch (err) {
          console.warn('[products] Invalid websocket payload', err)
        }
      })

      socket.addEventListener('close', () => {
        if (isClosing) return
        reconnectTimer = setTimeout(connect, 3000)
      })

      socket.addEventListener('error', () => {
        socket?.close()
      })
    }

    connect()

    return () => {
      isClosing = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      socket?.close()
    }
  }, [])

  const requireAuth = useCallback(() => {
    const authed = Boolean(sessionToken)
    if (!authed) setShowEntryPrompt(true)
    return authed
  }, [sessionToken])

  const showTemporaryMessage = useCallback((message: string) => {
    setCartMessage(message)
    setTimeout(() => setCartMessage(null), 2500)
  }, [])

  const loadCart = useCallback(
    async (openAfter = false) => {
      if (!sessionToken) {
        if (openAfter) setShowEntryPrompt(true)
        return
      }
      try {
        setCartLoading(true)
        const data = await fetchCart(sessionToken)
        setCartData(data)
        setPendingItems(data.items.map((item) => ({ ...item })))
        setHasLocalChanges(false)
        if (openAfter) setCartModalOpen(true)
      } catch (err: any) {
        setCartMessage(err.message || 'Unable to load cart')
      } finally {
        setCartLoading(false)
      }
    },
    [sessionToken],
  )

  const handleViewCart = useCallback(async () => {
    if (!requireAuth()) return
    setCartStep(0)
    await loadCart(true)
  }, [loadCart, requireAuth])

  const handleAddToCart = useCallback(
    async (productId: number) => {
      if (!requireAuth() || !sessionToken) return
      try {
        setActionLoading(true)
        await addToCart(sessionToken, productId, 1)
        showTemporaryMessage('Added to cart')
        await loadCart(false)
      } catch (err: any) {
        showTemporaryMessage(err.message || 'Unable to add to cart')
      } finally {
        setActionLoading(false)
      }
    },
    [requireAuth, sessionToken, showTemporaryMessage, loadCart],
  )

  const handleIncrement = useCallback(
    async (productId: number) => {
      if (!requireAuth()) return
      setPendingItems((items) =>
        items.map((item) =>
          item.product_id === productId
            ? {
                ...item,
                quantity: item.quantity + 1,
                line_total: item.price * (item.quantity + 1),
              }
            : item,
        ),
      )
      setHasLocalChanges(true)
    },
    [requireAuth],
  )

  const handleDecrement = useCallback(
    async (productId: number) => {
      if (!requireAuth()) return
      setPendingItems((items) => {
        const updated = items
          .map((item) =>
            item.product_id === productId
              ? {
                  ...item,
                  quantity: item.quantity - 1,
                  line_total: item.price * (item.quantity - 1),
                }
              : item,
          )
          .filter((item) => item.quantity > 0)
        return updated
      })
      setHasLocalChanges(true)
    },
    [requireAuth],
  )

  const handleProceedToCheckout = useCallback(async () => {
    if (!requireAuth() || !sessionToken) return

    if (hasLocalChanges && cartData) {
      setCartSyncLoading(true)
      try {
        const originalMap = new Map(cartData.items.map((item) => [item.product_id, item.quantity]))
        const pendingMap = new Map(pendingItems.map((item) => [item.product_id, item.quantity]))

        for (const item of pendingItems) {
          const originalQty = originalMap.get(item.product_id)
          if (originalQty === undefined || originalQty !== item.quantity) {
            await setCartQuantity(sessionToken, item.product_id, item.quantity)
          }
        }

        for (const original of cartData.items) {
          if (!pendingMap.has(original.product_id)) {
            await removeCartItem(sessionToken, original.product_id)
          }
        }

        await loadCart(false)
        setHasLocalChanges(false)
      } catch (err: any) {
        showTemporaryMessage(err.message || 'Unable to update cart')
        return
      } finally {
        setCartSyncLoading(false)
      }
    }

    setCartStep(1)
  }, [
    requireAuth,
    sessionToken,
    cartData,
    pendingItems,
    hasLocalChanges,
    loadCart,
    removeCartItem,
    setCartQuantity,
    showTemporaryMessage,
  ])

  const handlePlaceOrder = useCallback(async () => {
    if (!requireAuth() || !sessionToken) return

    const addressLines: string[] = []

    if (shippingMode === 'saved' && profileData?.address) {
      addressLines.push(profileData.address)
    } else {
      const nameLine = shippingInfo.fullName || profileData?.name
      const emailLine = shippingInfo.email || profileData?.email
      if (nameLine) addressLines.push(nameLine)
      if (emailLine) addressLines.push(emailLine)
      if (shippingInfo.address) addressLines.push(shippingInfo.address)
      const cityLine = [shippingInfo.city, shippingInfo.postalCode].filter(Boolean).join(', ')
      if (cityLine) addressLines.push(cityLine)
    }

    if (deliveryNotes.trim()) {
      addressLines.push(deliveryNotes.trim())
    }

    const addressPayload = addressLines.join('\n').trim()
    if (!addressPayload) {
      showTemporaryMessage('Add a shipping address before placing order')
      return
    }

    try {
      setPlacingOrder(true)
      await placeOrder(sessionToken, {
        address: addressPayload,
        delivery_mode: deliveryOption === 'express' ? 'Express' : 'Normal',
      })
      showTemporaryMessage('Order placed successfully')
      await loadCart(false)
      setCartStep(0)
      setCartModalOpen(false)
    } catch (err: any) {
      showTemporaryMessage(err.message || 'Unable to place order')
    } finally {
      setPlacingOrder(false)
    }
  }, [
    requireAuth,
    sessionToken,
    shippingMode,
    profileData,
    shippingInfo.fullName,
    shippingInfo.email,
    shippingInfo.address,
    shippingInfo.city,
    shippingInfo.postalCode,
    deliveryNotes,
    deliveryOption,
    showTemporaryMessage,
    loadCart,
  ])

  const handleClearCart = useCallback(async () => {
    if (!requireAuth() || !sessionToken) return
    try {
      setClearCartLoading(true)
      await clearCart(sessionToken)
      showTemporaryMessage('Cart cleared')
      await loadCart(false)
    } catch (err: any) {
      showTemporaryMessage(err.message || 'Unable to clear cart')
    } finally {
      setClearCartLoading(false)
    }
  }, [requireAuth, sessionToken, loadCart, showTemporaryMessage])

  const handleViewOrders = useCallback(async () => {
    if (!requireAuth() || !sessionToken) return

    setOrdersModalOpen(true)
    setOrdersLoading(true)
    setOrdersError('')

    try {
      const data = await fetchOrders(sessionToken)
      setOrders(data)
    } catch (err: any) {
      setOrdersError(err.message || 'Unable to load orders')
    } finally {
      setOrdersLoading(false)
    }
  }, [requireAuth, sessionToken])

  const hasCartItems = pendingItems.length > 0
  const pendingTotal = pendingItems.reduce((sum, item) => sum + item.line_total, 0)

  useEffect(() => {
    if (!hasCartItems && cartStep === 1) {
      setCartStep(0)
    }
  }, [hasCartItems, cartStep])

  useEffect(() => {
    if (cartStep !== 1 || !sessionToken) return

    let isMounted = true
    const loadProfile = async () => {
      try {
        setProfileLoading(true)
        const response = await fetchProfile(sessionToken)
        if (!isMounted) return
        const userName = response.user.name ?? ''
        const userEmail = response.user.email ?? ''
        const userAddress = typeof response.user.address === 'string' ? response.user.address : null

        setProfileData({
          name: userName,
          email: userEmail,
          address: userAddress,
        })
        setProfileError(null)
        setShippingInfo((prev) => ({
          fullName: userName || prev.fullName,
          email: userEmail || prev.email,
          address: userAddress ?? prev.address,
          city: prev.city,
          postalCode: prev.postalCode,
        }))
        setShippingMode(userAddress ? 'saved' : 'custom')
      } catch (err: any) {
        if (!isMounted) return
        setProfileError(err.message || 'Unable to load profile')
      } finally {
        if (isMounted) setProfileLoading(false)
      }
    }

    loadProfile()
    return () => {
      isMounted = false
    }
  }, [cartStep, sessionToken])

  return (
    <>
      {showEntryPrompt && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 backdrop-blur-md px-6">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#07070e] p-8 text-center shadow-[0_60px_120px_-40px_rgba(99,102,241,0.55)]">
            <p className="text-xs uppercase tracking-[0.3em] text-white/55">Skyline account</p>
            <h2 className="mt-4 text-3xl font-semibold text-white">Sign in to view launches</h2>
            <p className="mt-3 text-sm text-white/60">
              Access the full product library, member pricing, and launch calendar with a Skyline membership.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button asChild size="lg" className="rounded-full bg-white px-8 py-6 text-sm font-semibold text-gray-900 hover:bg-gray-100">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full border-white/20 bg-transparent px-8 py-6 text-sm font-semibold text-white hover:bg-white/10">
                <Link href="/signup">Join membership</Link>
              </Button>
            </div>
            <button
              onClick={() => setShowEntryPrompt(false)}
              className="mt-6 text-sm text-white/50 underline-offset-4 hover:text-white hover:underline"
            >
              Continue browsing without signing in
            </button>
          </div>
        </div>
      )}

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pb-28 pt-16">
        <section className="space-y-7 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] uppercase tracking-[0.3em] text-white/60">
            Skyline Products · Direct from the D1 catalogue
          </div>
          <div className="space-y-5">
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Shop Skyline sneakers</h1>
            <p className="mx-auto max-w-2xl text-base text-white/65">
              This collection is sourced live from the Skyline database. Every product card below maps directly to
              entries stored in the `products` table managed by the db-worker service.
            </p>
          </div>
        </section>

        <section className="min-h-[320px]">
          <div className="mb-6 flex flex-wrap gap-3">
            <Button
              variant="outline"
              className="rounded-full border-white/20 bg-transparent px-6 py-3 text-xs uppercase tracking-[0.28em] text-white hover:bg-white/10"
              onClick={handleViewCart}
            >
              View cart
            </Button>
            <Button
              variant="outline"
              className="rounded-full border-white/20 bg-transparent px-6 py-3 text-xs uppercase tracking-[0.28em] text-white hover:bg-white/10"
              onClick={handleViewOrders}
            >
              View orders
            </Button>
            <Button
              variant="outline"
              className="rounded-full border-white/20 bg-transparent px-6 py-3 text-xs uppercase tracking-[0.28em] text-white hover:bg-white/10"
              onClick={() => {
                setRecommendModalOpen(true)
                setRecommendError(null)
                setRecommendedProduct(null)
              }}
            >
              Recommend
            </Button>
          </div>

          {error ? (
            <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-200">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center text-white/60">
              No products found. Add entries to the Skyline `products` table to populate this view.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.product_id}
                  name={product.name}
                  caption={product.description || 'Signature Skyline silhouette'}
                  price={formatCurrency(product.price)}
                  image={product.image_url || FALLBACK_IMAGE}
                  badge={product.stock !== null && product.stock <= 10 ? 'Low stock' : undefined}
                  onRequireAuth={requireAuth}
                  meta={[
                    {
                      label: 'STOCK',
                      value:
                        product.stock === null
                          ? 'Coming soon'
                          : product.stock > 0
                          ? `${product.stock} available`
                          : 'Sold out',
                    },
                    { label: 'PRICE', value: formatCurrency(product.price) },
                  ]}
                  footer={
                    <Button
                      className="w-full rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gray-900 hover:bg-gray-100"
                      onClick={(e) => {
                        e.preventDefault()
                        if (actionLoading) return
                        handleAddToCart(product.product_id)
                      }}
                    >
                      {actionLoading ? 'Working...' : 'Add to cart'}
                    </Button>
                  }
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <p className="mt-10 text-center text-xs text-white/60">
        👀 {Math.max(viewCount, 0)} people viewing this page
      </p>

      {cartMessage && (
        <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/20 bg-[#10111d]/90 px-6 py-3 text-sm text-white shadow-lg">
          {cartMessage}
        </div>
      )}

      {recommendModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur">
          <div className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-[#0b0d16]/95 p-6 shadow-[0_40px_120px_-40px_rgba(99,102,241,0.65)]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Get a recommendation</h2>
                <p className="text-sm text-white/55">
                  Tell us what kind of shoes you want and your budget. We’ll suggest a pair from the catalogue.
                </p>
              </div>
              <button
                onClick={() => setRecommendModalOpen(false)}
                className="rounded-full border border-white/20 p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  placeholder="e.g., daily running, neutral support, breathable"
                  value={recommendQuery}
                  onChange={(e) => setRecommendQuery(e.target.value)}
                  className="flex-1 rounded-2xl bg-white/[0.05] border border-white/10 p-3 text-sm text-white placeholder-white/30 focus:border-white/20 focus:outline-none"
                />
                <input
                  type="number"
                  placeholder="Budget (USD)"
                  value={recommendBudget}
                  onChange={(e) => setRecommendBudget(e.target.value)}
                  className="w-full sm:w-40 rounded-2xl bg-white/[0.05] border border-white/10 p-3 text-sm text-white placeholder-white/30 focus:border-white/20 focus:outline-none"
                />
                <Button
                  className="w-full sm:w-auto rounded-2xl bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-gray-900 hover:bg-gray-100"
                  onClick={async () => {
                    setRecommendError(null)
                    setRecommendedProduct(null)
                    if (!recommendQuery.trim()) {
                      setRecommendError('Tell us what you’re looking for')
                      return
                    }
                    try {
                      setRecommendLoading(true)
                      const res = await fetch(RECOMMEND_API_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          query: recommendQuery.trim(),
                          budget: recommendBudget ? Number(recommendBudget) : null,
                        }),
                      })
                      const data = await res.json()
                      if (!res.ok) {
                        setRecommendError(data?.error || 'Unable to get recommendation')
                        return
                      }
                      setRecommendedProduct(data.recommended || null)
                    } catch (err: any) {
                      setRecommendError(err?.message || 'Unable to get recommendation')
                    } finally {
                      setRecommendLoading(false)
                    }
                  }}
                  disabled={recommendLoading}
                >
                  {recommendLoading ? 'Thinking…' : 'Get recommendation'}
                </Button>
              </div>

              {recommendError && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  {recommendError}
                </div>
              )}

              <div className="mt-2">
                {recommendedProduct ? (
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                    <ProductCard
                      key={recommendedProduct.product_id}
                      name={recommendedProduct.name}
                      caption={recommendedProduct.description || 'Signature Skyline silhouette'}
                      price={formatCurrency(recommendedProduct.price)}
                      image={recommendedProduct.image_url || FALLBACK_IMAGE}
                      badge={
                        recommendedProduct.stock !== null && recommendedProduct.stock <= 10 ? 'Low stock' : undefined
                      }
                      onRequireAuth={requireAuth}
                      className="max-w-sm mx-auto"
                      meta={[
                        {
                          label: 'STOCK',
                          value:
                            recommendedProduct.stock === null
                              ? 'Coming soon'
                              : recommendedProduct.stock > 0
                              ? `${recommendedProduct.stock} available`
                              : 'Sold out',
                        },
                        { label: 'PRICE', value: formatCurrency(recommendedProduct.price) },
                      ]}
                      footer={
                        <Button
                          className="w-full rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gray-900 hover:bg-gray-100"
                          onClick={(e) => {
                            e.preventDefault()
                            if (actionLoading) return
                            handleAddToCart(recommendedProduct.product_id)
                          }}
                        >
                          {actionLoading ? 'Working...' : 'Add to cart'}
                        </Button>
                      }
                    />
                  </div>
                ) : (
                  !recommendLoading && (
                    <p className="text-sm text-white/60">
                      Enter your preferences and budget, then click Get recommendation.
                    </p>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {cartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur">
          <div className="w-full max-w-3xl rounded-[32px] border border-white/10 bg-[#0b0d16]/95 p-6 shadow-[0_40px_120px_-40px_rgba(99,102,241,0.65)]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Your Skyline cart</h2>
                <p className="text-sm text-white/55">Review items and adjust quantities before checkout.</p>
              </div>
              <button
                onClick={() => {
                  setCartModalOpen(false)
                  setCartStep(0)
                }}
                className="rounded-full border border-white/20 p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 overflow-hidden">
              <div className="flex transition-transform duration-300 ease-in-out" style={{ transform: `translateX(-${cartStep * 100}%)`, width: '200%' }}>
                {/* Step 0: Cart */}
                <div className="flex h-full w-full flex-shrink-0 flex-col pr-2 h-full">
                  <div className="flex-1 space-y-4 overflow-y-auto pr-2 pb-4">
                    <div className="space-y-4">
                      {cartLoading ? (
                        <div className="flex h-32 items-center justify-center text-white/60">Loading cart...</div>
                      ) : pendingItems.length === 0 ? (
                        <div className="rounded-3xl max-w-2xl border border-white/10 bg-white/5 p-6 text-center text-white/60">
                          Your cart is empty.
                        </div>
                      ) : (
                        pendingItems.map((item) => (
                          <div key={item.cart_item_id} className="flex w-full max-w-[680px] gap-4 rounded-3xl border border-white/10 bg-white/5 p-4">
                            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-black/30">
                              {item.image_url ? (
                                <Image src={item.image_url} alt={item.name} fill unoptimized className="object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-white/40">No image</div>
                              )}
                            </div>
                            <div className="flex flex-1 flex-col justify-between">
                              <div className="space-y-1">
                                <h3 className="text-base font-semibold text-white">{item.name}</h3>
                                <p className="text-sm text-white/60">{formatCurrency(item.price)} each</p>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <button onClick={() => handleDecrement(item.product_id)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-transparent text-white transition hover:bg-white/10 disabled:opacity-50">
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="min-w-[2ch] text-center text-sm text-white/80">{item.quantity}</span>
                                  <button onClick={() => handleIncrement(item.product_id)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-transparent text-white transition hover:bg-white/10 disabled:opacity-50">
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                                <span className="text-sm font-semibold text-white">{formatCurrency(item.line_total)}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {hasCartItems && (
                    <div className="sticky bottom-0 left-0 w-full max-w-[680px] rounded-2xl bg-[#0b0d16]/95 px-5 py-4 pt-5 border-t border-white/10 backdrop-blur">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="text-sm text-white/65">
                          Total
                          <span className="ml-2 text-base font-semibold text-white">{formatCurrency(pendingTotal)}</span>
                        </div>
                        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                          <Button
                            variant="outline"
                            className="w-full rounded-full border-white/20 bg-transparent px-6 py-3 text-xs uppercase tracking-[0.28em] text-white hover:bg-white/10 sm:w-auto"
                            onClick={handleClearCart}
                            disabled={clearCartLoading}
                          >
                            {clearCartLoading ? 'Clearing...' : 'Clear cart'}
                          </Button>
                          <Button
                            className="w-full rounded-full bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-gray-900 hover:bg-gray-100 sm:w-auto"
                            onClick={handleProceedToCheckout}
                            disabled={cartSyncLoading || pendingItems.length === 0}
                          >
                            {cartSyncLoading ? 'Saving...' : 'Proceed to checkout'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Step 1: Summary / Address */}
                <div className="flex h-full w-full flex-shrink-0 flex-col pl-2">
                  <div className="flex-1 space-y-4 overflow-y-auto pr-2">
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 max-w-2xl">
                      <h3 className="text-lg font-semibold text-white">Order summary</h3>
                      <div className="mt-4 space-y-3 text-sm text-white/65">
                        {cartData && cartData.items.length > 0 ? (
                          cartData.items.map((item) => (
                            <div key={`summary-${item.cart_item_id}`} className="flex justify-between">
                              <span>
                                {item.name}
                                <span className="text-white/40"> × {item.quantity}</span>
                              </span>
                              <span>{formatCurrency(item.line_total)}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-white/40">No items in cart.</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-6 max-w-2xl">
                      <h3 className="text-lg font-semibold text-white">Delivery details</h3>
                      <p className="mt-1 text-sm text-white/55">Enter your shipping address and choose a delivery mode.</p>

                      <div className="mt-4">
                        <label htmlFor="address" className="block text-sm text-white/70 mb-2">
                          Shipping Address
                        </label>
                        <textarea
                          id="address"
                          rows={3}
                          placeholder="Enter your complete address..."
                          className="w-full rounded-2xl bg-white/[0.05] border border-white/10 p-3 text-sm text-white placeholder-white/30 focus:border-white/20 focus:outline-none"
                          value={shippingInfo.address}
                          onChange={(e) => handleShippingChange('address', e.target.value)}
                        />
                      </div>

                      <div className="mt-5">
                        <p className="text-sm text-white/70 mb-3">Delivery Mode</p>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                          <button
                            onClick={() => setDeliveryOption('express')}
                            className={`flex-1 rounded-2xl border ${
                              deliveryOption === 'express'
                                ? 'border-white bg-white/10 text-white'
                                : 'border-white/20 text-white/70 hover:bg-white/5'
                            } px-4 py-3 text-sm font-medium transition`}
                          >
                            🚀 Express Delivery <span className="block text-xs text-white/50">1–2 business days · {formatCurrency(DELIVERY_FEES.express)}</span>
                          </button>
                          <button
                            onClick={() => setDeliveryOption('normal')}
                            className={`flex-1 rounded-2xl border ${
                              deliveryOption === 'normal'
                                ? 'border-white bg-white/10 text-white'
                                : 'border-white/20 text-white/70 hover:bg-white/5'
                            } px-4 py-3 text-sm font-medium transition`}
                          >
                            📦 Normal Delivery <span className="block text-xs text-white/50">3–5 business days · {formatCurrency(DELIVERY_FEES.normal)}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Cost breakdown */}
                    <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-6 max-w-2xl">
                      <h3 className="text-lg font-semibold text-white">Costs</h3>
                      <div className="mt-4 space-y-3 text-sm text-white/70">
                        {(() => {
                          const subtotal =
                            cartData && cartData.items.length > 0
                              ? cartData.items.reduce((s, it) => s + it.line_total, 0)
                              : 0
                          const deliveryFee = DELIVERY_FEES[deliveryOption]
                          const tax = subtotal * TAX_RATE
                          const grand = subtotal + tax + deliveryFee
                          return (
                            <>
                              <div className="flex items-center justify-between">
                                <span>Products subtotal</span>
                                <span className="text-white">{formatCurrency(subtotal)}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span>Tax ({Math.round(TAX_RATE * 100)}%)</span>
                                <span className="text-white">{formatCurrency(tax)}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span>Delivery ({deliveryOption === 'express' ? 'Express' : 'Normal'})</span>
                                <span className="text-white">{formatCurrency(deliveryFee)}</span>
                              </div>
                              <div className="mt-2 h-px bg-white/10" />
                              <div className="flex items-center justify-between text-base font-semibold">
                                <span>Total payable</span>
                                <span className="text-white">{formatCurrency(grand)}</span>
                              </div>
                            </>
                          )
                        })()}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between max-w-2xl">
                    <Button
                      variant="outline"
                      className="rounded-full border-white/20 bg-transparent px-6 py-3 text-xs uppercase tracking-[0.28em] text-white hover:bg-white/10"
                      onClick={() => setCartStep(0)}
                    >
                      Back to cart
                    </Button>
                    <Button
                      className="rounded-full bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-gray-900 hover:bg-gray-100"
                      onClick={handlePlaceOrder}
                      disabled={placingOrder || pendingItems.length === 0}
                    >
                      {placingOrder ? 'Placing...' : 'Place order'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {ordersModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur">
          <div className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-[#0b0d16]/95 p-6 shadow-[0_40px_120px_-40px_rgba(99,102,241,0.65)]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Recent orders</h2>
                <p className="text-sm text-white/55">Pulled live from your Skyline order history.</p>
              </div>
              <button
                onClick={() => setOrdersModalOpen(false)}
                className="rounded-full border border-white/20 p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 max-h-[60vh] space-y-4 overflow-y-auto pr-2">
              {ordersLoading ? (
                <div className="flex h-32 items-center justify-center text-white/60">Loading orders...</div>
              ) : ordersError ? (
                <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-200">
                  {ordersError}
                </div>
              ) : orders.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center text-white/60">
                  No orders have been placed yet.
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.order_id} className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-white">Order #{order.order_id}</p>
                        <p className="text-xs text-white/50">
                          {new Date(order.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-white">{formatCurrency(order.total_amount)}</span>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                      <p className="mb-2 text-xs uppercase tracking-[0.28em] text-white/40">Delivery</p>
                      <div className="flex flex-wrap gap-3 text-sm text-white/80">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1">
                          {order.delivery_mode || 'Normal'}
                        </span>
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${
                            order.status === 'Pending'
                              ? 'border-yellow-500/30 bg-yellow-500/10 text-yellow-300'
                              : order.status === 'Completed'
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-white/15 bg-white/10 text-white/70'
                          }`}
                        >
                          {order.status || 'Pending'}
                        </span>
                      </div>
                      {order.address && <p className="mt-3 whitespace-pre-line text-sm text-white/60">{order.address}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export const runtime = 'nodejs'
import { NextRequest } from 'next/server'
import { getProducts } from '@/lib/products'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_MODEL = process.env.GROQ_MODEL || 'llama-3.2-3b-instruct'

export async function POST(req: NextRequest) {
  try {
    const { query, budget } = await req.json()
    if (typeof query !== 'string' || !query.trim()) {
      return new Response(JSON.stringify({ error: 'Missing query' }), { status: 400 })
    }

    const products = await getProducts()
    const catalogue = products.map((p) => ({
      product_id: p.product_id,
      name: p.name,
      price: p.price,
      description: p.description ?? '',
      stock: p.stock,
      image_url: p.image_url,
    }))

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'GROQ_API_KEY not configured' }), { status: 500 })
    }

    const system = [
      'You are a helpful product recommendation engine for a sneaker store.',
      'Given a user preference and optional budget, select ONE best product from the provided catalogue.',
      'Always return a strict JSON object with keys: product_id (number|null), reason (string).',
      'If nothing matches, set product_id to null and explain briefly in reason.',
    ].join(' ')

    const user = JSON.stringify({
      preference: query,
      budget: typeof budget === 'number' ? budget : Number(budget) || null,
      catalogue,
    })

    const llmRes = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    })

    const data = await llmRes.json()
    if (!llmRes.ok) {
      return new Response(JSON.stringify({ error: data?.error?.message || 'LLM request failed' }), {
        status: 500,
      })
    }

    const content = data?.choices?.[0]?.message?.content
    let parsed: { product_id: number | null; reason?: string } = { product_id: null, reason: '' }
    try {
      parsed = JSON.parse(content)
    } catch {
      // fallback attempt: extract digits
      const idMatch = typeof content === 'string' ? content.match(/"product_id"\s*:\s*(\d+)/) : null
      parsed.product_id = idMatch ? Number(idMatch[1]) : null
      parsed.reason = 'Parsed without strict JSON.'
    }

    const recommended =
      typeof parsed.product_id === 'number'
        ? products.find((p) => p.product_id === parsed.product_id) || null
        : null

    return new Response(JSON.stringify({ recommended, reason: parsed.reason ?? '' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Unexpected error' }), { status: 500 })
  }
}



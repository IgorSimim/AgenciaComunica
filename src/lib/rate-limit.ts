import { createHmac } from "node:crypto"
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { NextResponse } from "next/server"

type RateLimitPolicy = {
  name: string
  limit: number
  window: `${number} ${"s" | "m" | "h"}`
  localWindowMs: number
}

export const rateLimitPolicies = {
  login: {
    name: "login",
    limit: 5,
    window: "15 m",
    localWindowMs: 15 * 60 * 1000,
  },
  contact: {
    name: "contact",
    limit: 5,
    window: "1 h",
    localWindowMs: 60 * 60 * 1000,
  },
} satisfies Record<string, RateLimitPolicy>

const limiters = new Map<string, Ratelimit>()
const localCounters = new Map<string, { count: number; resetAt: number }>()

function unavailableResponse() {
  return NextResponse.json(
    { message: "Proteção contra excesso de requisições temporariamente indisponível." },
    { status: 503 }
  )
}

function limitedResponse(retryAfterMs: number) {
  const retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000))
  return NextResponse.json(
    { message: "Muitas tentativas. Tente novamente mais tarde." },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    }
  )
}

function getClientIp(headers: Headers) {
  const ip =
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim()

  if (ip) return ip
  return process.env.NODE_ENV === "production" ? null : "local-development"
}

function checkLocalLimit(key: string, policy: RateLimitPolicy) {
  const now = Date.now()
  const current = localCounters.get(key)

  if (!current || current.resetAt <= now) {
    localCounters.set(key, { count: 1, resetAt: now + policy.localWindowMs })
    return null
  }

  if (current.count >= policy.limit) {
    return limitedResponse(current.resetAt - now)
  }

  current.count += 1
  return null
}

export async function checkRateLimit(headers: Headers, policy: RateLimitPolicy) {
  const ip = getClientIp(headers)

  if (!ip) {
    console.error("[rate-limit] Client IP header is unavailable in production")
    return unavailableResponse()
  }

  const hashSecret =
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    process.env.NEXTAUTH_SECRET ??
    "local-development-rate-limit"
  const hashedIp = createHmac("sha256", hashSecret).update(ip).digest("hex")
  const key = `${policy.name}:${hashedIp}`
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!url || !token) {
    if (process.env.NODE_ENV === "production") {
      console.error("[rate-limit] Upstash Redis is not configured in production")
      return unavailableResponse()
    }

    return checkLocalLimit(key, policy)
  }

  try {
    const limiterKey = `${policy.name}:${policy.limit}:${policy.window}`
    let limiter = limiters.get(limiterKey)

    if (!limiter) {
      limiter = new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(policy.limit, policy.window),
        prefix: "agencia-comunica:rate-limit",
        analytics: false,
      })
      limiters.set(limiterKey, limiter)
    }

    const result = await limiter.limit(key)
    if (!result.success) {
      return limitedResponse(result.reset - Date.now())
    }

    return null
  } catch (error) {
    console.error("[rate-limit] Failed to check request limit", error)
    return unavailableResponse()
  }
}

import NextAuth from "next-auth"
import type { NextRequest } from "next/server"
import { authOptions } from "@/app/api/config/auth/authOptions"
import { checkRateLimit, rateLimitPolicies } from "@/lib/rate-limit"

const handler = NextAuth(authOptions)

export { handler as GET }

type AuthRouteContext = {
  params: Promise<{ nextauth: string[] }>
}

export async function POST(request: NextRequest, context: AuthRouteContext) {
  if (request.nextUrl.pathname.endsWith("/callback/credentials")) {
    const rateLimitResponse = await checkRateLimit(request.headers, rateLimitPolicies.login)
    if (rateLimitResponse) return rateLimitResponse
  }

  return handler(request, context)
}

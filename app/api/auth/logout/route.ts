import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const redirectUrl = new URL("/auth/login", requestUrl.origin)

  try {
    const supabase = await createClient()
    await supabase.auth.signOut()

    return NextResponse.redirect(redirectUrl)
  } catch (error) {
    console.error("[v0] Logout error:", error)
    return NextResponse.redirect(redirectUrl)
  }
}

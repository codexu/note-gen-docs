import { NextResponse, type NextRequest } from "next/server"
import { getModelProviders } from "@/lib/model-providers"

export async function GET(request: NextRequest) {
  try {
    const storefront = request.nextUrl.searchParams.get("storefront") === "china" ? "china" : "default"
    const data = await getModelProviders(storefront)
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    })
  } catch (error) {
    console.warn("[model-providers] Unable to read config center", error)
    return NextResponse.json({ error: "Provider templates are temporarily unavailable" }, {
      status: 502, headers: { "Cache-Control": "no-store" },
    })
  }
}

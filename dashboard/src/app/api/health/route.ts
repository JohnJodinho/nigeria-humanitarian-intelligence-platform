import { NextResponse } from "next/server";
import { anonKey, SUPABASE_URL } from "@/lib/supabase";

// Conditional-loading endpoint for embeds. A portfolio page should fetch
// this first: only show the dashboard iframe when status is "ok".
// It does NOT expose the anon key.
export async function GET() {
  const key = anonKey();
  if (!key) {
    return NextResponse.json(
      { status: "degraded", live: false, reason: "anon-key-not-set" },
      { status: 200 }
    );
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/dim_sector?select=sector_code&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Accept-Profile": "core" },
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json(
        { status: "degraded", live: false, reason: "supabase-unreachable", httpStatus: res.status },
        { status: 200 }
      );
    }
    return NextResponse.json({ status: "ok", live: true });
  } catch {
    return NextResponse.json({ status: "degraded", live: false, reason: "supabase-unreachable" }, { status: 200 });
  }
}

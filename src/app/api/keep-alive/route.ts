import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = createClient();

  // ✅ Guaranteed lightweight DB hit
  await (await supabase)
    .from("categories") // or any always-existing table
    .select("id")
    .limit(1);

  return NextResponse.json({
    ok: true,
    ts: new Date().toISOString(),
  });
}

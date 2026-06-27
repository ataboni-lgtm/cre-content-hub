import { NextResponse } from "next/server";
import { getStayVisibleData, isVercelPostgresConfigured, saveStayVisibleData } from "@/lib/vercel-postgres";
import type { AppData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isVercelPostgresConfigured()) {
    return NextResponse.json({ configured: false, data: null });
  }

  const data = await getStayVisibleData();
  return NextResponse.json({ configured: true, data });
}

export async function PUT(request: Request) {
  if (!isVercelPostgresConfigured()) {
    return NextResponse.json(
      { configured: false, error: "Vercel Postgres is not configured." },
      { status: 503 }
    );
  }

  const data = (await request.json()) as AppData;
  await saveStayVisibleData(data);

  return NextResponse.json({ configured: true, ok: true });
}

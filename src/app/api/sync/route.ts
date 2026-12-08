import { NextRequest, NextResponse } from "next/server";
import { runIncrementalSync } from "@/lib/sync-service";

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  return handleSync(request);
}

export async function POST(request: NextRequest) {
  return handleSync(request);
}

async function handleSync(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: "Não autorizado. Informe Authorization: Bearer <CRON_SECRET>." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const maxDeputiesParam = searchParams.get("maxDeputies");
    const maxDeputies = maxDeputiesParam ? Number(maxDeputiesParam) : 80;

    const now = new Date();
    const currentYear = Math.min(2026, Math.max(2023, now.getFullYear()));
    const currentMonth = now.getMonth() + 1;

    const result = await runIncrementalSync({
      scope: "api-cron",
      years: [currentYear],
      months: [currentMonth, Math.max(1, currentMonth - 1)],
      maxDeputiesForExpenses: Number.isFinite(maxDeputies) ? maxDeputies : 80,
      lookbackDays: 30,
      maxEvents: 15,
      maxVotes: 10,
    });

    return NextResponse.json({
      ok: true,
      syncedAt: new Date().toISOString(),
      result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao sincronizar dados.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

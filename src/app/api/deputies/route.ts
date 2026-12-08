import { NextRequest, NextResponse } from "next/server";
import { getDeputiesDashboardData } from "@/lib/parliamentary-queries";
import { deputiesQuerySchema } from "@/types/parliamentary";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = deputiesQuerySchema.safeParse({
    period: searchParams.get("period") ?? undefined,
    year: searchParams.get("year") ?? undefined,
    month: searchParams.get("month") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    uf: searchParams.get("uf") ?? undefined,
    party: searchParams.get("party") ?? undefined,
    q: searchParams.get("q") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parâmetros de consulta inválidos", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const data = await getDeputiesDashboardData(parsed.data);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao consultar deputados";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

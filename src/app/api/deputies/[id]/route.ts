import { NextRequest, NextResponse } from "next/server";
import { getDeputyDetailData } from "@/lib/parliamentary-queries";
import { deputiesQuerySchema } from "@/types/parliamentary";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deputyId = Number(id);
  if (!Number.isInteger(deputyId) || deputyId <= 0) {
    return NextResponse.json({ error: "ID de deputado inválido" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = deputiesQuerySchema.safeParse({
    period: searchParams.get("period") ?? undefined,
    year: searchParams.get("year") ?? undefined,
    month: searchParams.get("month") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parâmetros de período inválidos", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const data = await getDeputyDetailData(deputyId, parsed.data);
    if (!data) {
      return NextResponse.json(
        { error: "Deputado não encontrado ou banco não sincronizado" },
        { status: 404 }
      );
    }
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar detalhes do deputado";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

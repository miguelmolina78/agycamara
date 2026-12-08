import { notFound } from "next/navigation";
import { DeputyDetailClient } from "@/components/deputy/DeputyDetailClient";
import { getDeputyDetailData } from "@/lib/parliamentary-queries";
import { deputiesQuerySchema } from "@/types/parliamentary";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function DeputyDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const deputyId = Number(id);
  if (!Number.isInteger(deputyId) || deputyId <= 0) {
    notFound();
  }

  const sp = await searchParams;
  const parsed = deputiesQuerySchema.safeParse({
    period: typeof sp.period === "string" ? sp.period : undefined,
    year: typeof sp.year === "string" ? sp.year : undefined,
    month: typeof sp.month === "string" ? sp.month : undefined,
    from: typeof sp.from === "string" ? sp.from : undefined,
    to: typeof sp.to === "string" ? sp.to : undefined,
  });

  const query = parsed.success ? parsed.data : { period: "legislature" as const };
  const data = await getDeputyDetailData(deputyId, query);

  if (!data) {
    notFound();
  }

  return (
    <DeputyDetailClient
      initialData={data}
      initialPeriod={{
        period: query.period,
        year: query.year ?? 2025,
        month: query.month ?? 1,
        from: query.from ?? "2025-01-01",
        to: query.to ?? "2025-12-31",
      }}
    />
  );
}

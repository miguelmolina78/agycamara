import { prisma } from "@/lib/db";
import { formatMonthLabel, resolvePeriod } from "@/lib/period";
import { computeDeputyScore } from "@/lib/scoring";
import {
  DEFAULT_WEIGHTS,
  LEGISLATURE_ID,
  type DeputiesApiResponse,
  type DeputiesQuery,
  type DeputyDetailResponse,
  type DeputySummary,
} from "@/types/parliamentary";

function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.startsWith("postgres") && !url.includes("[PROJECT-REF]"));
}

export async function getDeputiesDashboardData(
  query: DeputiesQuery
): Promise<DeputiesApiResponse> {
  const period = resolvePeriod(query);

  if (!isDatabaseConfigured()) {
    return {
      periodLabel: period.label,
      kpis: {
        totalDeputies: 0,
        totalExpense: 0,
        averageAttendanceRate: 0,
        totalKeyVotes: 0,
        totalEvents: 0,
        lastSyncAt: null,
      },
      filters: { ufs: [], parties: [] },
      featuredVotes: [],
      deputies: [],
      dbConfigured: false,
    };
  }

  const [
    allDeputies,
    expenseGroups,
    totalEventsInPeriod,
    attendanceGroups,
    totalVotesInPeriod,
    voteGroups,
    featuredVotesRaw,
    lastSync,
  ] = await Promise.all([
    prisma.deputy.findMany({
      where: { legislatureId: LEGISLATURE_ID },
      orderBy: { name: "asc" },
    }),
    prisma.expense.groupBy({
      by: ["deputyId"],
      where: period.expenseWhere,
      _sum: { netValue: true },
    }),
    prisma.event.count({
      where: {
        eventDate: { gte: period.startDate, lte: period.endDate },
      },
    }),
    prisma.eventAttendance.groupBy({
      by: ["deputyId"],
      where: {
        present: true,
        event: {
          eventDate: { gte: period.startDate, lte: period.endDate },
        },
      },
      _count: { _all: true },
    }),
    prisma.keyVote.count({
      where: {
        voteDate: { gte: period.startDate, lte: period.endDate },
      },
    }),
    prisma.deputyVote.groupBy({
      by: ["deputyId"],
      where: {
        keyVote: {
          voteDate: { gte: period.startDate, lte: period.endDate },
        },
      },
      _count: { _all: true },
    }),
    prisma.keyVote.findMany({
      where: { isFeatured: true },
      orderBy: { voteDate: "desc" },
      take: 10,
    }),
    prisma.syncLog.findFirst({
      where: { status: "success" },
      orderBy: { finishedAt: "desc" },
    }),
  ]);

  const featuredVoteIds = featuredVotesRaw.map((v) => v.id);
  const featuredBallots =
    featuredVoteIds.length > 0
      ? await prisma.deputyVote.findMany({
          where: { keyVoteId: { in: featuredVoteIds } },
          select: { deputyId: true, keyVoteId: true, voteChoice: true },
        })
      : [];

  const expenseByDeputy = new Map<number, number>();
  for (const row of expenseGroups) {
    expenseByDeputy.set(row.deputyId, Number(row._sum.netValue ?? 0));
  }

  const attendanceByDeputy = new Map<number, number>();
  for (const row of attendanceGroups) {
    attendanceByDeputy.set(row.deputyId, row._count._all);
  }

  const votesByDeputy = new Map<number, number>();
  for (const row of voteGroups) {
    votesByDeputy.set(row.deputyId, row._count._all);
  }

  const featuredByDeputy = new Map<
    number,
    { keyVoteId: string; voteChoice: string }[]
  >();
  for (const b of featuredBallots) {
    const list = featuredByDeputy.get(b.deputyId) ?? [];
    list.push({ keyVoteId: b.keyVoteId, voteChoice: b.voteChoice });
    featuredByDeputy.set(b.deputyId, list);
  }

  // Médias por UF e da Casa (sobre deputados com despesa > 0 no período, ou total se nenhum)
  const ufTotals = new Map<string, { sum: number; count: number }>();
  let houseExpenseSum = 0;
  let houseWithExpenseCount = 0;

  for (const dep of allDeputies) {
    const exp = expenseByDeputy.get(dep.id) ?? 0;
    houseExpenseSum += exp;
    if (exp > 0) {
      houseWithExpenseCount++;
      const cur = ufTotals.get(dep.uf) ?? { sum: 0, count: 0 };
      cur.sum += exp;
      cur.count += 1;
      ufTotals.set(dep.uf, cur);
    }
  }

  const houseAverageExpense =
    houseWithExpenseCount > 0 ? houseExpenseSum / houseWithExpenseCount : 0;

  const ufsSet = new Set<string>();
  const partiesSet = new Set<string>();
  let attendanceRateSum = 0;

  const summaries: DeputySummary[] = [];

  for (const dep of allDeputies) {
    ufsSet.add(dep.uf);
    partiesSet.add(dep.party);

    const totalExpense = expenseByDeputy.get(dep.id) ?? 0;
    const ufStat = ufTotals.get(dep.uf);
    const ufAverageExpense =
      ufStat && ufStat.count > 0 ? ufStat.sum / ufStat.count : houseAverageExpense;

    const eventsAttended = attendanceByDeputy.get(dep.id) ?? 0;
    const attendanceRate =
      totalEventsInPeriod > 0
        ? Math.min(100, Math.round((eventsAttended / totalEventsInPeriod) * 1000) / 10)
        : 0;
    attendanceRateSum += attendanceRate;

    const votesCast = votesByDeputy.get(dep.id) ?? 0;
    const participationRate =
      totalVotesInPeriod > 0
        ? Math.min(100, Math.round((votesCast / totalVotesInPeriod) * 1000) / 10)
        : 0;

    const featuredVotes = featuredByDeputy.get(dep.id) ?? [];

    const defaultScore = computeDeputyScore(
      {
        totalExpense,
        ufAverageExpense,
        attendanceRate,
        totalEventsInPeriod,
        participationRate,
        totalVotesInPeriod,
        featuredVotes,
      },
      DEFAULT_WEIGHTS
    );

    summaries.push({
      id: dep.id,
      name: dep.name,
      party: dep.party,
      uf: dep.uf,
      photoUrl: dep.photoUrl,
      email: dep.email,
      totalExpense,
      ufAverageExpense,
      houseAverageExpense,
      eventsAttended,
      totalEventsInPeriod,
      attendanceRate,
      votesCast,
      totalVotesInPeriod,
      participationRate,
      featuredVotes,
      defaultScore,
    });
  }

  // Filtros opcionais na API
  const qNorm = query.q?.trim().toLowerCase();
  const filtered = summaries.filter((d) => {
    if (query.uf && d.uf.toUpperCase() !== query.uf.toUpperCase()) return false;
    if (query.party && d.party.toUpperCase() !== query.party.toUpperCase())
      return false;
    if (qNorm) {
      const hay = `${d.name} ${d.party} ${d.uf}`.toLowerCase();
      if (!hay.includes(qNorm)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => b.defaultScore.stars - a.defaultScore.stars);

  return {
    periodLabel: period.label,
    kpis: {
      totalDeputies: allDeputies.length,
      totalExpense: Math.round(houseExpenseSum * 100) / 100,
      averageAttendanceRate:
        allDeputies.length > 0
          ? Math.round((attendanceRateSum / allDeputies.length) * 10) / 10
          : 0,
      totalKeyVotes: totalVotesInPeriod,
      totalEvents: totalEventsInPeriod,
      lastSyncAt: lastSync?.finishedAt?.toISOString() ?? null,
    },
    filters: {
      ufs: Array.from(ufsSet).sort(),
      parties: Array.from(partiesSet).sort(),
    },
    featuredVotes: featuredVotesRaw.map((v) => ({
      id: v.id,
      voteDate: v.voteDate.toISOString(),
      propositionTitle: v.propositionTitle,
      summary: v.summary,
      organAcronym: v.organAcronym,
    })),
    deputies: filtered,
    dbConfigured: true,
  };
}

export async function getDeputyDetailData(
  deputyId: number,
  query: Pick<DeputiesQuery, "period" | "year" | "month" | "from" | "to">
): Promise<DeputyDetailResponse | null> {
  if (!isDatabaseConfigured()) return null;

  const deputy = await prisma.deputy.findUnique({ where: { id: deputyId } });
  if (!deputy) return null;

  const period = resolvePeriod(query);

  const [
    deputyExpenses,
    ufCategoryGroups,
    ufDeputiesCount,
    totalEventsInPeriod,
    attendancesRaw,
    totalVotesInPeriod,
    votesRaw,
    lastSync,
  ] = await Promise.all([
    prisma.expense.findMany({
      where: {
        deputyId,
        ...period.expenseWhere,
      },
      orderBy: [{ year: "desc" }, { month: "desc" }, { documentDate: "desc" }],
    }),
    prisma.expense.groupBy({
      by: ["expenseType"],
      where: {
        ...period.expenseWhere,
        deputy: { uf: deputy.uf },
      },
      _sum: { netValue: true },
    }),
    prisma.deputy.count({ where: { uf: deputy.uf, legislatureId: LEGISLATURE_ID } }),
    prisma.event.count({
      where: { eventDate: { gte: period.startDate, lte: period.endDate } },
    }),
    prisma.eventAttendance.findMany({
      where: {
        deputyId,
        event: { eventDate: { gte: period.startDate, lte: period.endDate } },
      },
      include: { event: true },
      orderBy: { event: { eventDate: "desc" } },
      take: 40,
    }),
    prisma.keyVote.count({
      where: { voteDate: { gte: period.startDate, lte: period.endDate } },
    }),
    prisma.deputyVote.findMany({
      where: {
        deputyId,
        keyVote: { voteDate: { gte: period.startDate, lte: period.endDate } },
      },
      include: { keyVote: true },
      orderBy: { keyVote: { voteDate: "desc" } },
      take: 50,
    }),
    prisma.syncLog.findFirst({
      where: { status: "success" },
      orderBy: { finishedAt: "desc" },
    }),
  ]);

  let totalExpense = 0;
  const byCategoryMap = new Map<string, number>();
  const byMonthMap = new Map<string, { year: number; month: number; total: number }>();

  for (const exp of deputyExpenses) {
    const val = Number(exp.netValue);
    totalExpense += val;
    byCategoryMap.set(
      exp.expenseType,
      (byCategoryMap.get(exp.expenseType) ?? 0) + val
    );
    const key = `${exp.year}-${String(exp.month).padStart(2, "0")}`;
    const existing = byMonthMap.get(key) ?? {
      year: exp.year,
      month: exp.month,
      total: 0,
    };
    existing.total += val;
    byMonthMap.set(key, existing);
  }

  const ufAvgByCategory = new Map<string, number>();
  let ufTotalAll = 0;
  const denom = Math.max(1, ufDeputiesCount);
  for (const row of ufCategoryGroups) {
    const sum = Number(row._sum.netValue ?? 0);
    ufTotalAll += sum;
    ufAvgByCategory.set(row.expenseType, Math.round((sum / denom) * 100) / 100);
  }

  const ufAverageExpense = Math.round((ufTotalAll / denom) * 100) / 100;

  const eventsAttended = attendancesRaw.filter((a) => a.present).length;
  const attendanceRate =
    totalEventsInPeriod > 0
      ? Math.min(100, Math.round((eventsAttended / totalEventsInPeriod) * 1000) / 10)
      : 0;

  const votesCast = votesRaw.length;
  const participationRate =
    totalVotesInPeriod > 0
      ? Math.min(100, Math.round((votesCast / totalVotesInPeriod) * 1000) / 10)
      : 0;

  const defaultScore = computeDeputyScore(
    {
      totalExpense,
      ufAverageExpense,
      attendanceRate,
      totalEventsInPeriod,
      participationRate,
      totalVotesInPeriod,
      featuredVotes: votesRaw.map((v) => ({
        keyVoteId: v.keyVoteId,
        voteChoice: v.voteChoice,
      })),
    },
    DEFAULT_WEIGHTS
  );

  const expensesByCategory = Array.from(byCategoryMap.entries())
    .map(([category, total]) => ({
      category,
      total: Math.round(total * 100) / 100,
      ufAverage: ufAvgByCategory.get(category) ?? 0,
    }))
    .sort((a, b) => b.total - a.total);

  const expensesByMonth = Array.from(byMonthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([yearMonth, item]) => ({
      yearMonth,
      label: formatMonthLabel(item.year, item.month),
      total: Math.round(item.total * 100) / 100,
    }));

  return {
    periodLabel: period.label,
    lastSyncAt: lastSync?.finishedAt?.toISOString() ?? null,
    deputy: {
      id: deputy.id,
      name: deputy.name,
      party: deputy.party,
      uf: deputy.uf,
      photoUrl: deputy.photoUrl,
      email: deputy.email,
      totalExpense: Math.round(totalExpense * 100) / 100,
      ufAverageExpense,
      houseAverageExpense: ufAverageExpense,
      eventsAttended,
      totalEventsInPeriod,
      attendanceRate,
      votesCast,
      totalVotesInPeriod,
      participationRate,
      featuredVotes: votesRaw.map((v) => ({
        keyVoteId: v.keyVoteId,
        voteChoice: v.voteChoice,
      })),
      defaultScore,
    },
    expensesByCategory,
    expensesByMonth,
    recentExpenses: deputyExpenses.slice(0, 30).map((e) => ({
      id: e.id,
      date: e.documentDate?.toISOString() ?? null,
      year: e.year,
      month: e.month,
      expenseType: e.expenseType,
      supplierName: e.supplierName,
      netValue: Number(e.netValue),
      documentUrl: e.documentUrl,
    })),
    votes: votesRaw.map((v) => ({
      keyVoteId: v.keyVoteId,
      voteDate: v.keyVote.voteDate.toISOString(),
      propositionTitle: v.keyVote.propositionTitle,
      summary: v.keyVote.summary,
      organAcronym: v.keyVote.organAcronym,
      voteChoice: v.voteChoice,
      partyOrientation: v.partyOrientation,
    })),
    attendances: attendancesRaw.map((a) => ({
      eventId: a.eventId,
      eventDate: a.event.eventDate.toISOString(),
      eventType: a.event.eventType,
      description: a.event.description,
      organAcronym: a.event.organAcronym,
      present: a.present,
    })),
  };
}

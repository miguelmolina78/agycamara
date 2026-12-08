import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  fetchDeputyExpenses,
  fetchEventAttendees,
  fetchLegislatureDeputies,
  fetchRecentEvents,
  fetchVoteBallots,
  fetchVoteOrientations,
  fetchVotesInRange,
} from "@/lib/camara-api";
import { LEGISLATURE_ID } from "@/types/parliamentary";

export interface SyncOptions {
  scope?: string;
  years?: number[];
  months?: number[];
  maxDeputiesForExpenses?: number;
  lookbackDays?: number;
  maxEvents?: number;
  maxVotes?: number;
}

export interface SyncResult {
  deputiesSynced: number;
  expensesSynced: number;
  eventsSynced: number;
  attendancesSynced: number;
  votesSynced: number;
  ballotsSynced: number;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function syncDeputies(): Promise<number[]> {
  const deputies = await fetchLegislatureDeputies(LEGISLATURE_ID);
  const validIds: number[] = [];

  for (const dep of deputies) {
    if (!dep.id || !dep.nome) continue;
    validIds.push(dep.id);
    await prisma.deputy.upsert({
      where: { id: dep.id },
      update: {
        name: dep.nome,
        party: dep.siglaPartido || "S.PART.",
        uf: dep.siglaUf || "BR",
        photoUrl: dep.urlFoto,
        legislatureId: dep.idLegislatura || LEGISLATURE_ID,
        email: dep.email,
      },
      create: {
        id: dep.id,
        name: dep.nome,
        party: dep.siglaPartido || "S.PART.",
        uf: dep.siglaUf || "BR",
        photoUrl: dep.urlFoto,
        legislatureId: dep.idLegislatura || LEGISLATURE_ID,
        email: dep.email,
      },
    });
  }

  return validIds;
}

export async function syncExpensesForDeputies(
  deputyIds: number[],
  years: number[],
  months?: number[]
): Promise<number> {
  let totalInserted = 0;

  for (const deputyId of deputyIds) {
    try {
      const expenses = await fetchDeputyExpenses(deputyId, years, months);
      if (expenses.length === 0) continue;

      const records: Prisma.ExpenseCreateManyInput[] = expenses.map((exp, idx) => {
        const docKey = exp.codDocumento || idx;
        const id = `${deputyId}-${exp.ano}-${exp.mes}-${docKey}-${exp.parcela ?? 0}`;
        return {
          id,
          deputyId,
          year: exp.ano,
          month: exp.mes,
          expenseType: exp.tipoDespesa || "Outras despesas",
          supplierName: exp.nomeFornecedor,
          netValue: new Prisma.Decimal(Number(exp.valorLiquido ?? 0).toFixed(2)),
          documentDate: parseOptionalDate(exp.dataDocumento),
          documentUrl: exp.urlDocumento,
        };
      });

      const created = await prisma.expense.createMany({
        data: records,
        skipDuplicates: true,
      });
      totalInserted += created.count;
    } catch {
      // Continua para o próximo deputado sem interromper o lote
    }
  }

  return totalInserted;
}

export async function syncEventsAndAttendance(
  startDate: Date,
  endDate: Date,
  validDeputyIds: Set<number>,
  maxEvents = 20
): Promise<{ eventsSynced: number; attendancesSynced: number }> {
  const rawEvents = await fetchRecentEvents(
    toIsoDate(startDate),
    toIsoDate(endDate),
    2
  );

  // Prioriza sessões deliberativas / plenário
  const selected = rawEvents.slice(0, maxEvents);
  let eventsSynced = 0;
  let attendancesSynced = 0;

  for (const ev of selected) {
    const eventDate = parseOptionalDate(ev.dataHoraInicio);
    if (!eventDate) continue;

    const attendees = await fetchEventAttendees(ev.id);
    if (attendees.length === 0) continue;

    await prisma.event.upsert({
      where: { id: ev.id },
      update: {
        eventDate,
        eventType: ev.descricaoTipo || "Sessão",
        description: ev.descricao,
        organAcronym: ev.orgaos?.[0]?.sigla ?? null,
      },
      create: {
        id: ev.id,
        eventDate,
        eventType: ev.descricaoTipo || "Sessão",
        description: ev.descricao,
        organAcronym: ev.orgaos?.[0]?.sigla ?? null,
      },
    });
    eventsSynced++;

    const attendanceRecords: Prisma.EventAttendanceCreateManyInput[] = attendees
      .filter((att) => validDeputyIds.has(att.id))
      .map((att) => ({
        eventId: ev.id,
        deputyId: att.id,
        present: true,
      }));

    if (attendanceRecords.length > 0) {
      const created = await prisma.eventAttendance.createMany({
        data: attendanceRecords,
        skipDuplicates: true,
      });
      attendancesSynced += created.count;
    }
  }

  return { eventsSynced, attendancesSynced };
}

export async function syncNominalVotes(
  startDate: Date,
  endDate: Date,
  validDeputyIds: Set<number>,
  maxVotes = 15
): Promise<{ votesSynced: number; ballotsSynced: number }> {
  const rawVotes = await fetchVotesInRange(
    toIsoDate(startDate),
    toIsoDate(endDate),
    3
  );

  let votesSynced = 0;
  let ballotsSynced = 0;

  for (const vote of rawVotes) {
    if (votesSynced >= maxVotes) break;

    const ballots = await fetchVoteBallots(vote.id);
    // Apenas votações nominais com votos individuais registrados
    if (ballots.length < 10) continue;

    const orientations = await fetchVoteOrientations(vote.id);
    const orientationByParty = new Map<string, string>();
    for (const o of orientations) {
      orientationByParty.set(o.siglaPartidoBloco, o.orientacaoVoto);
    }

    const voteDate =
      parseOptionalDate(vote.dataHoraRegistro) ??
      parseOptionalDate(vote.data) ??
      new Date();

    const title =
      vote.proposicaoObjeto?.trim() ||
      `Votação ${vote.siglaOrgao ?? "Plenário"} (${vote.id})`;

    await prisma.keyVote.upsert({
      where: { id: vote.id },
      update: {
        voteDate,
        propositionTitle: title.slice(0, 200),
        summary: vote.descricao || title,
        organAcronym: vote.siglaOrgao,
        approved: vote.aprovacao === null ? null : vote.aprovacao === 1,
        isFeatured: votesSynced < 8,
      },
      create: {
        id: vote.id,
        voteDate,
        propositionTitle: title.slice(0, 200),
        summary: vote.descricao || title,
        organAcronym: vote.siglaOrgao,
        approved: vote.aprovacao === null ? null : vote.aprovacao === 1,
        isFeatured: votesSynced < 8,
      },
    });
    votesSynced++;

    const ballotRecords: Prisma.DeputyVoteCreateManyInput[] = ballots
      .filter((b) => validDeputyIds.has(b.deputado_.id))
      .map((b) => ({
        keyVoteId: vote.id,
        deputyId: b.deputado_.id,
        voteChoice: b.tipoVoto?.trim() || "Ausente",
        partyOrientation:
          orientationByParty.get(b.deputado_.siglaPartido) ?? null,
      }));

    if (ballotRecords.length > 0) {
      const created = await prisma.deputyVote.createMany({
        data: ballotRecords,
        skipDuplicates: true,
      });
      ballotsSynced += created.count;
    }
  }

  return { votesSynced, ballotsSynced };
}

export async function runIncrementalSync(
  options: SyncOptions = {}
): Promise<SyncResult> {
  const now = new Date();
  const currentYear = Math.min(2026, Math.max(2023, now.getFullYear()));
  const scope = options.scope ?? "incremental";
  const years = options.years ?? [currentYear];
  const lookbackDays = options.lookbackDays ?? 60;

  const log = await prisma.syncLog.create({
    data: {
      scope,
      status: "running",
      message: `Iniciando sincronização (${years.join(", ")})`,
    },
  });

  try {
    const deputyIds = await syncDeputies();
    const validSet = new Set(deputyIds);

    const targetDeputies = options.maxDeputiesForExpenses
      ? deputyIds.slice(0, options.maxDeputiesForExpenses)
      : deputyIds;

    const expensesSynced = await syncExpensesForDeputies(
      targetDeputies,
      years,
      options.months
    );

    const endDate = now;
    const startDate = new Date(
      now.getTime() - lookbackDays * 24 * 60 * 60 * 1000
    );

    const { eventsSynced, attendancesSynced } = await syncEventsAndAttendance(
      startDate,
      endDate,
      validSet,
      options.maxEvents ?? 20
    );

    const { votesSynced, ballotsSynced } = await syncNominalVotes(
      startDate,
      endDate,
      validSet,
      options.maxVotes ?? 12
    );

    const totalItems =
      deputyIds.length +
      expensesSynced +
      eventsSynced +
      attendancesSynced +
      votesSynced +
      ballotsSynced;

    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status: "success",
        itemsProcessed: totalItems,
        finishedAt: new Date(),
        message: `Deputados: ${deputyIds.length}, Despesas: ${expensesSynced}, Eventos: ${eventsSynced}, Votações: ${votesSynced}`,
      },
    });

    return {
      deputiesSynced: deputyIds.length,
      expensesSynced,
      eventsSynced,
      attendancesSynced,
      votesSynced,
      ballotsSynced,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro desconhecido na sincronização";
    await prisma.syncLog.update({
      where: { id: log.id },
      data: {
        status: "error",
        finishedAt: new Date(),
        message,
      },
    });
    throw error;
  }
}

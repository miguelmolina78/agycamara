import {
  DEFAULT_WEIGHTS,
  type DeputyVoteBrief,
  type ScoreBreakdown,
  type ScoreWeights,
  type UserAffinityMap,
} from "@/types/parliamentary";

export interface ScoringInput {
  totalExpense: number;
  ufAverageExpense: number;
  attendanceRate: number;
  totalEventsInPeriod: number;
  participationRate: number;
  totalVotesInPeriod: number;
  featuredVotes?: DeputyVoteBrief[];
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function normalizeVoteChoice(choice: string | undefined): "sim" | "nao" | "other" {
  if (!choice) return "other";
  const normalized = choice
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (normalized === "sim") return "sim";
  if (normalized === "nao") return "nao";
  return "other";
}

/**
 * Calcula a eficiência nos gastos (0..100) comparando o gasto do deputado
 * com a média dos deputados da mesma UF no período filtrado.
 * - Gasto 0% da média UF => 100
 * - Gasto 100% da média UF => 60
 * - Gasto >= 200% da média UF => 0
 */
export function computeExpenseScore(
  totalExpense: number,
  ufAverageExpense: number
): number {
  const safeExpense = Math.max(0, Number.isFinite(totalExpense) ? totalExpense : 0);
  const safeAverage = Math.max(
    0,
    Number.isFinite(ufAverageExpense) ? ufAverageExpense : 0
  );

  if (safeAverage === 0) {
    return safeExpense === 0 ? 75 : 50;
  }

  const ratio = safeExpense / safeAverage;
  if (ratio <= 1) {
    return round1(clamp(100 - ratio * 40, 0, 100));
  }
  return round1(clamp(60 - (ratio - 1) * 60, 0, 100));
}

/**
 * Calcula o percentual de afinidade (0..100) com base nas pautas-chave escolhidas pelo cidadão.
 * Retorna null quando nenhuma pauta foi marcada como "Sim" ou "Não".
 */
export function computeAffinityScore(
  featuredVotes: DeputyVoteBrief[] = [],
  userAffinity: UserAffinityMap = {}
): number | null {
  const activeChoices = Object.entries(userAffinity).filter(
    ([, pos]) => pos === "Sim" || pos === "Não"
  );

  if (activeChoices.length === 0) {
    return null;
  }

  const voteMap = new Map<string, string>();
  for (const vote of featuredVotes) {
    voteMap.set(vote.keyVoteId, vote.voteChoice);
  }

  let totalPoints = 0;
  for (const [voteId, expectedPos] of activeChoices) {
    const expected = normalizeVoteChoice(expectedPos);
    const actual = normalizeVoteChoice(voteMap.get(voteId));

    if (actual === expected) {
      totalPoints += 100;
    } else if (actual === "other") {
      // Abstenção, obstrução ou ausência recebe pontuação intermediária baixa
      totalPoints += 35;
    } else {
      totalPoints += 0;
    }
  }

  return round1(clamp(totalPoints / activeChoices.length, 0, 100));
}

/**
 * Motor puro e auditável de avaliação parlamentar (1.0 a 5.0 estrelas — Modelo 2).
 */
export function computeDeputyScore(
  input: ScoringInput,
  weights: ScoreWeights = DEFAULT_WEIGHTS,
  userAffinity: UserAffinityMap = {}
): ScoreBreakdown {
  const expenseScore = computeExpenseScore(
    input.totalExpense,
    input.ufAverageExpense
  );

  const attendanceScore =
    input.totalEventsInPeriod > 0
      ? round1(clamp(input.attendanceRate, 0, 100))
      : 50;

  const participationScore =
    input.totalVotesInPeriod > 0
      ? round1(clamp(input.participationRate, 0, 100))
      : 50;

  const affinityScore = computeAffinityScore(input.featuredVotes, userAffinity);

  const rawExpenses = Math.max(0, Number.isFinite(weights.expenses) ? weights.expenses : 0);
  const rawAttendance = Math.max(
    0,
    Number.isFinite(weights.attendance) ? weights.attendance : 0
  );
  const rawParticipation = Math.max(
    0,
    Number.isFinite(weights.participation) ? weights.participation : 0
  );
  const rawAffinity =
    affinityScore !== null
      ? Math.max(0, Number.isFinite(weights.affinity) ? weights.affinity : 0)
      : 0;

  const totalRaw = rawExpenses + rawAttendance + rawParticipation + rawAffinity;

  const appliedWeights =
    totalRaw > 0
      ? {
          expenses: round1((rawExpenses / totalRaw) * 100),
          attendance: round1((rawAttendance / totalRaw) * 100),
          participation: round1((rawParticipation / totalRaw) * 100),
          affinity: round1((rawAffinity / totalRaw) * 100),
        }
      : {
          expenses: DEFAULT_WEIGHTS.expenses,
          attendance: DEFAULT_WEIGHTS.attendance,
          participation: DEFAULT_WEIGHTS.participation,
          affinity: 0,
        };

  const weightedScore = round1(
    clamp(
      (expenseScore * appliedWeights.expenses +
        attendanceScore * appliedWeights.attendance +
        participationScore * appliedWeights.participation +
        (affinityScore ?? 0) * appliedWeights.affinity) /
        100,
      0,
      100
    )
  );

  const stars = round1(clamp(1 + (weightedScore / 100) * 4, 1.0, 5.0));

  const isCustomized =
    affinityScore !== null ||
    Math.abs(rawExpenses - DEFAULT_WEIGHTS.expenses) > 0.01 ||
    Math.abs(rawAttendance - DEFAULT_WEIGHTS.attendance) > 0.01 ||
    Math.abs(rawParticipation - DEFAULT_WEIGHTS.participation) > 0.01;

  return {
    expenseScore,
    attendanceScore,
    participationScore,
    affinityScore,
    weightedScore,
    stars,
    isCustomized,
    appliedWeights,
  };
}

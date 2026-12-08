import { z } from "zod";

export const LEGISLATURE_ID = 57;
export const LEGISLATURE_START_YEAR = 2023;
export const LEGISLATURE_END_YEAR = 2027;

export const periodTypeSchema = z.enum(["legislature", "year", "month", "custom"]);
export type PeriodType = z.infer<typeof periodTypeSchema>;

export const deputiesQuerySchema = z.object({
  period: periodTypeSchema.default("legislature"),
  year: z.coerce.number().int().min(2023).max(2027).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  uf: z.string().max(2).optional(),
  party: z.string().max(30).optional(),
  q: z.string().max(100).optional(),
});

export type DeputiesQuery = z.infer<typeof deputiesQuerySchema>;

export interface ScoreWeights {
  expenses: number; // 0..100
  attendance: number; // 0..100
  participation: number; // 0..100
  affinity: number; // 0..100 (usado apenas quando há pautas selecionadas)
}

export const DEFAULT_WEIGHTS: ScoreWeights = {
  expenses: 40,
  attendance: 35,
  participation: 25,
  affinity: 0,
};

export type AffinityPosition = "Sim" | "Não" | "Indiferente";

export type UserAffinityMap = Record<string, AffinityPosition>;

export interface ScoreBreakdown {
  expenseScore: number; // 0..100
  attendanceScore: number; // 0..100
  participationScore: number; // 0..100
  affinityScore: number | null; // 0..100 ou null se usuário não marcou pautas
  weightedScore: number; // 0..100
  stars: number; // 1.0..5.0
  isCustomized: boolean;
  appliedWeights: {
    expenses: number;
    attendance: number;
    participation: number;
    affinity: number;
  };
}

export interface DeputyVoteBrief {
  keyVoteId: string;
  voteChoice: string;
}

export interface DeputySummary {
  id: number;
  name: string;
  party: string;
  uf: string;
  photoUrl: string | null;
  email: string | null;
  totalExpense: number;
  ufAverageExpense: number;
  houseAverageExpense: number;
  eventsAttended: number;
  totalEventsInPeriod: number;
  attendanceRate: number; // 0..100
  votesCast: number;
  totalVotesInPeriod: number;
  participationRate: number; // 0..100
  featuredVotes: DeputyVoteBrief[];
  defaultScore: ScoreBreakdown;
}

export interface FeaturedKeyVote {
  id: string;
  voteDate: string;
  propositionTitle: string;
  summary: string;
  organAcronym: string | null;
}

export interface DeputiesApiResponse {
  periodLabel: string;
  kpis: {
    totalDeputies: number;
    totalExpense: number;
    averageAttendanceRate: number;
    totalKeyVotes: number;
    totalEvents: number;
    lastSyncAt: string | null;
  };
  filters: {
    ufs: string[];
    parties: string[];
  };
  featuredVotes: FeaturedKeyVote[];
  deputies: DeputySummary[];
  dbConfigured: boolean;
}

export interface ExpenseByCategory {
  category: string;
  total: number;
  ufAverage: number;
}

export interface ExpenseByMonth {
  yearMonth: string; // YYYY-MM
  label: string;
  total: number;
}

export interface DeputyVoteDetail {
  keyVoteId: string;
  voteDate: string;
  propositionTitle: string;
  summary: string;
  organAcronym: string | null;
  voteChoice: string;
  partyOrientation: string | null;
}

export interface DeputyAttendanceDetail {
  eventId: number;
  eventDate: string;
  eventType: string;
  description: string | null;
  organAcronym: string | null;
  present: boolean;
}

export interface DeputyDetailResponse {
  periodLabel: string;
  lastSyncAt: string | null;
  deputy: DeputySummary;
  expensesByCategory: ExpenseByCategory[];
  expensesByMonth: ExpenseByMonth[];
  recentExpenses: {
    id: string;
    date: string | null;
    year: number;
    month: number;
    expenseType: string;
    supplierName: string | null;
    netValue: number;
    documentUrl: string | null;
  }[];
  votes: DeputyVoteDetail[];
  attendances: DeputyAttendanceDetail[];
}

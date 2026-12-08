import {
  LEGISLATURE_END_YEAR,
  LEGISLATURE_START_YEAR,
  type DeputiesQuery,
} from "@/types/parliamentary";

export interface ResolvedPeriod {
  label: string;
  startDate: Date;
  endDate: Date;
  expenseWhere: {
    year?: number | { gte: number; lte: number };
    month?: number;
    documentDate?: { gte: Date; lte: Date };
  };
}

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function resolvePeriod(query: Pick<DeputiesQuery, "period" | "year" | "month" | "from" | "to">): ResolvedPeriod {
  const now = new Date();
  const currentYear = Math.min(
    LEGISLATURE_END_YEAR,
    Math.max(LEGISLATURE_START_YEAR, now.getFullYear())
  );

  if (query.period === "year") {
    const year = query.year ?? currentYear;
    return {
      label: `Ano de ${year}`,
      startDate: new Date(Date.UTC(year, 0, 1, 0, 0, 0)),
      endDate: new Date(Date.UTC(year, 11, 31, 23, 59, 59)),
      expenseWhere: { year },
    };
  }

  if (query.period === "month") {
    const year = query.year ?? currentYear;
    const month = query.month ?? now.getMonth() + 1;
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return {
      label: `${MONTH_NAMES[month - 1]} de ${year}`,
      startDate: new Date(Date.UTC(year, month - 1, 1, 0, 0, 0)),
      endDate: new Date(Date.UTC(year, month - 1, lastDay, 23, 59, 59)),
      expenseWhere: { year, month },
    };
  }

  if (query.period === "custom" && query.from && query.to) {
    const startDate = new Date(`${query.from}T00:00:00.000Z`);
    const endDate = new Date(`${query.to}T23:59:59.999Z`);
    return {
      label: `${formatDatePt(query.from)} a ${formatDatePt(query.to)}`,
      startDate,
      endDate,
      expenseWhere: {
        documentDate: { gte: startDate, lte: endDate },
      },
    };
  }

  // Padrão: Legislatura Total (57ª: 2023–2027)
  return {
    label: `57ª Legislatura (${LEGISLATURE_START_YEAR}–${LEGISLATURE_END_YEAR})`,
    startDate: new Date(Date.UTC(LEGISLATURE_START_YEAR, 1, 1, 0, 0, 0)),
    endDate: new Date(Date.UTC(LEGISLATURE_END_YEAR, 0, 31, 23, 59, 59)),
    expenseWhere: {
      year: { gte: LEGISLATURE_START_YEAR, lte: LEGISLATURE_END_YEAR },
    },
  };
}

function formatDatePt(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCompactBRL(value: number): string {
  if (value >= 1_000_000) {
    return `R$ ${(value / 1_000_000).toFixed(2).replace(".", ",")} mi`;
  }
  if (value >= 1_000) {
    return `R$ ${(value / 1_000).toFixed(1).replace(".", ",")} mil`;
  }
  return formatCurrencyBRL(value);
}

export function formatMonthLabel(year: number, month: number): string {
  const shortMonths = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ];
  return `${shortMonths[month - 1] ?? month}/${String(year).slice(-2)}`;
}

"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DeputyAvatar } from "@/components/ui/DeputyAvatar";
import { StarRating } from "@/components/ui/StarRating";
import { formatCompactBRL } from "@/lib/period";
import type { DeputySummary, ScoreBreakdown } from "@/types/parliamentary";

interface DeputyCardProps {
  deputy: DeputySummary;
  score: ScoreBreakdown;
  periodQueryString: string;
}

export function DeputyCard({
  deputy,
  score,
  periodQueryString,
}: DeputyCardProps) {
  const expenseRatio =
    deputy.ufAverageExpense > 0
      ? deputy.totalExpense / deputy.ufAverageExpense
      : 1;

  const expenseTone =
    deputy.totalExpense === 0
      ? "text-on-surface-muted"
      : expenseRatio <= 0.9
      ? "text-positive"
      : expenseRatio <= 1.25
      ? "text-on-surface"
      : "text-danger";

  const attendanceTone =
    deputy.totalEventsInPeriod === 0
      ? "text-on-surface-muted"
      : deputy.attendanceRate >= 75
      ? "text-positive"
      : deputy.attendanceRate >= 50
      ? "text-warning"
      : "text-danger";

  const href = `/deputados/${deputy.id}${periodQueryString ? `?${periodQueryString}` : ""}`;

  return (
    <article className="bg-surface-card border border-border rounded-[14px] p-5 transition-all hover:border-border-hover hover:shadow-[0_4px_14px_rgba(24,26,27,0.06)] flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={href}
          className="flex items-center gap-3 min-w-0 group focus:outline-none"
        >
          <DeputyAvatar name={deputy.name} photoUrl={deputy.photoUrl} size="md" />
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-base text-on-surface truncate group-hover:text-primary transition-colors">
              {deputy.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-surface-muted text-on-surface">
                {deputy.party}-{deputy.uf}
              </span>
            </div>
          </div>
        </Link>

        <Link
          href={href}
          aria-label={`Ver raio-x de ${deputy.name}`}
          className="p-1.5 rounded-md text-on-surface-muted hover:text-primary hover:bg-primary-soft/60 transition-colors shrink-0"
        >
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="pt-1">
        <StarRating score={score} deputyName={deputy.name} size="md" />
      </div>

      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border">
        <div>
          <span className="text-[11px] font-medium text-on-surface-muted block">
            Gasto CEAP
          </span>
          <span className={`metric-tabular text-sm font-semibold ${expenseTone}`}>
            {formatCompactBRL(deputy.totalExpense)}
          </span>
        </div>

        <div>
          <span className="text-[11px] font-medium text-on-surface-muted block">
            Presença
          </span>
          <span className={`metric-tabular text-sm font-semibold ${attendanceTone}`}>
            {deputy.totalEventsInPeriod > 0
              ? `${deputy.attendanceRate.toFixed(0)}%`
              : "—"}
          </span>
        </div>

        <div>
          <span className="text-[11px] font-medium text-on-surface-muted block">
            Votações
          </span>
          <span className="metric-tabular text-sm font-semibold text-on-surface">
            {deputy.totalVotesInPeriod > 0
              ? `${deputy.participationRate.toFixed(0)}%`
              : "—"}
          </span>
        </div>
      </div>
    </article>
  );
}

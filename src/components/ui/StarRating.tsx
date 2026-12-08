"use client";

import { useState } from "react";
import { Star, Info, X } from "lucide-react";
import Link from "next/link";
import type { ScoreBreakdown } from "@/types/parliamentary";

interface StarRatingProps {
  score: ScoreBreakdown;
  deputyName?: string;
  size?: "sm" | "md" | "lg";
  showExplain?: boolean;
}

export function StarRating({
  score,
  deputyName,
  size = "md",
  showExplain = true,
}: StarRatingProps) {
  const [open, setOpen] = useState(false);

  const iconSize =
    size === "lg" ? "w-5 h-5" : size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  const textSize =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base";

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <div className="flex items-center gap-2 flex-wrap">
        <div
          className="flex items-center gap-0.5"
          aria-label={`Avaliação ${score.stars.toFixed(1)} de 5 estrelas`}
        >
          {[1, 2, 3, 4, 5].map((index) => {
            const fillRatio = Math.min(1, Math.max(0, score.stars - (index - 1)));
            const isFull = fillRatio >= 0.75;
            const isHalf = fillRatio >= 0.25 && fillRatio < 0.75;

            return (
              <span key={index} className="relative inline-block">
                <Star
                  className={`${iconSize} text-accent-star-empty fill-accent-star-empty`}
                  aria-hidden="true"
                />
                {(isFull || isHalf) && (
                  <span
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: isFull ? "100%" : "50%" }}
                  >
                    <Star
                      className={`${iconSize} text-accent-star fill-accent-star`}
                      aria-hidden="true"
                    />
                  </span>
                )}
              </span>
            );
          })}
        </div>

        <span className={`metric-tabular font-semibold text-on-surface ${textSize}`}>
          {score.stars.toFixed(1)}
        </span>

        {score.isCustomized && (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-warning-soft text-warning border border-amber-200">
            Sua nota
          </span>
        )}
      </div>

      {showExplain && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
        >
          <Info className="w-3 h-3" aria-hidden="true" />
          <span>Como calculamos?</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          role="dialog"
          aria-modal="true"
          aria-label="Detalhamento da avaliação em estrelas"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }}
        >
          <div
            className="bg-surface-card border border-border rounded-[14px] max-w-md w-full p-6 shadow-[0_16px_40px_rgba(24,26,27,0.14)] text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display font-bold text-lg text-on-surface">
                  Como esta nota foi calculada
                </h3>
                {deputyName && (
                  <p className="text-xs text-on-surface-muted mt-0.5">
                    {deputyName} · Escore {score.weightedScore.toFixed(1)}/100 →{" "}
                    <strong className="metric-tabular text-on-surface">
                      {score.stars.toFixed(1)} ★
                    </strong>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-md text-on-surface-muted hover:bg-surface-muted hover:text-on-surface"
                aria-label="Fechar detalhamento"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <BreakdownRow
                label="Eficiência nos Gastos (CEAP vs média da UF)"
                value={score.expenseScore}
                weight={score.appliedWeights.expenses}
              />
              <BreakdownRow
                label="Presença em Sessões e Eventos"
                value={score.attendanceScore}
                weight={score.appliedWeights.attendance}
              />
              <BreakdownRow
                label="Participação em Votações Nominais"
                value={score.participationScore}
                weight={score.appliedWeights.participation}
              />
              {score.affinityScore !== null && (
                <BreakdownRow
                  label="Afinidade nas Pautas-Chave"
                  value={score.affinityScore}
                  weight={score.appliedWeights.affinity}
                />
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs text-on-surface-muted">
              <span>Fórmula: 1 + (escore / 100) × 4</span>
              <Link
                href="/metodologia"
                onClick={() => setOpen(false)}
                className="font-semibold text-secondary hover:underline"
              >
                Ver metodologia completa →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BreakdownRow({
  label,
  value,
  weight,
}: {
  label: string;
  value: number;
  weight: number;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-on-surface font-medium">{label}</span>
        <span className="metric-tabular text-on-surface-muted">
          <strong className="text-on-surface">{value.toFixed(1)}</strong>/100 · peso{" "}
          {weight.toFixed(0)}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

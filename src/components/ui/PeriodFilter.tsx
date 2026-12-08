"use client";

import { Calendar, Loader2 } from "lucide-react";
import type { PeriodType } from "@/types/parliamentary";

export interface PeriodFilterValue {
  period: PeriodType;
  year: number;
  month: number;
  from: string;
  to: string;
}

interface PeriodFilterProps {
  value: PeriodFilterValue;
  onChange: (next: PeriodFilterValue) => void;
  loading?: boolean;
}

const YEARS = [2026, 2025, 2024, 2023];
const MONTHS = [
  { value: 1, label: "Janeiro" },
  { value: 2, label: "Fevereiro" },
  { value: 3, label: "Março" },
  { value: 4, label: "Abril" },
  { value: 5, label: "Maio" },
  { value: 6, label: "Junho" },
  { value: 7, label: "Julho" },
  { value: 8, label: "Agosto" },
  { value: 9, label: "Setembro" },
  { value: 10, label: "Outubro" },
  { value: 11, label: "Novembro" },
  { value: 12, label: "Dezembro" },
];

export function PeriodFilter({ value, onChange, loading }: PeriodFilterProps) {
  const tabs: { id: PeriodType; label: string }[] = [
    { id: "legislature", label: "Legislatura (2023–2027)" },
    { id: "year", label: "Ano" },
    { id: "month", label: "Mês" },
    { id: "custom", label: "Personalizado" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div
        role="tablist"
        aria-label="Filtro de período"
        className="inline-flex items-center bg-surface-muted p-1 rounded-[10px] border border-border"
      >
        {tabs.map((tab) => {
          const active = value.period === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange({ ...value, period: tab.id })}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-[8px] transition-colors cursor-pointer ${
                active
                  ? "bg-secondary text-surface-card shadow-xs"
                  : "text-on-surface-muted hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {value.period === "year" && (
        <select
          aria-label="Selecionar ano"
          value={value.year}
          onChange={(e) => onChange({ ...value, year: Number(e.target.value) })}
          className="h-9 px-3 text-sm font-medium bg-surface-card border border-border rounded-[10px] text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
        >
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      )}

      {value.period === "month" && (
        <div className="flex items-center gap-2">
          <select
            aria-label="Selecionar mês"
            value={value.month}
            onChange={(e) =>
              onChange({ ...value, month: Number(e.target.value) })
            }
            className="h-9 px-3 text-sm font-medium bg-surface-card border border-border rounded-[10px] text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Selecionar ano do mês"
            value={value.year}
            onChange={(e) => onChange({ ...value, year: Number(e.target.value) })}
            className="h-9 px-3 text-sm font-medium bg-surface-card border border-border rounded-[10px] text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      )}

      {value.period === "custom" && (
        <div className="flex items-center gap-2 text-xs">
          <Calendar className="w-4 h-4 text-on-surface-muted hidden sm:block" />
          <input
            type="date"
            aria-label="Data inicial"
            value={value.from}
            min="2023-02-01"
            max="2027-01-31"
            onChange={(e) => onChange({ ...value, from: e.target.value })}
            className="h-9 px-2.5 text-sm bg-surface-card border border-border rounded-[10px] text-on-surface"
          />
          <span className="text-on-surface-muted">até</span>
          <input
            type="date"
            aria-label="Data final"
            value={value.to}
            min="2023-02-01"
            max="2027-01-31"
            onChange={(e) => onChange({ ...value, to: e.target.value })}
            className="h-9 px-2.5 text-sm bg-surface-card border border-border rounded-[10px] text-on-surface"
          />
        </div>
      )}

      {loading && (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary">
          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          <span>Atualizando...</span>
        </span>
      )}
    </div>
  );
}

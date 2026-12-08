"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarCheck, ExternalLink, FileText, Mail } from "lucide-react";
import { DeputyAvatar } from "@/components/ui/DeputyAvatar";
import { StarRating } from "@/components/ui/StarRating";
import { PeriodFilter, type PeriodFilterValue } from "@/components/ui/PeriodFilter";
import { ExpenseChart } from "@/components/deputy/ExpenseChart";
import { formatCurrencyBRL } from "@/lib/period";
import type { DeputyDetailResponse, PeriodType } from "@/types/parliamentary";

interface DeputyDetailClientProps {
  initialData: DeputyDetailResponse;
  initialPeriod: PeriodFilterValue;
}

export function DeputyDetailClient({
  initialData,
  initialPeriod,
}: DeputyDetailClientProps) {
  const [data, setData] = useState<DeputyDetailResponse>(initialData);
  const [periodFilter, setPeriodFilter] =
    useState<PeriodFilterValue>(initialPeriod);
  const [loading, setLoading] = useState(false);

  const handlePeriodChange = async (next: PeriodFilterValue) => {
    setPeriodFilter(next);
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("period", next.period as PeriodType);
      if (next.period === "year") params.set("year", String(next.year));
      if (next.period === "month") {
        params.set("year", String(next.year));
        params.set("month", String(next.month));
      }
      if (next.period === "custom") {
        params.set("from", next.from);
        params.set("to", next.to);
      }

      const res = await fetch(
        `/api/deputies/${data.deputy.id}?${params.toString()}`
      );
      if (res.ok) {
        const json = (await res.json()) as DeputyDetailResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  };

  const { deputy } = data;

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o ranking</span>
        </Link>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-soft text-primary">
          Período: {data.periodLabel}
        </span>
      </div>

      {/* Cabeçalho do Deputado */}
      <section className="bg-surface-card border border-border rounded-[14px] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <DeputyAvatar
            name={deputy.name}
            photoUrl={deputy.photoUrl}
            size="lg"
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
                {deputy.name}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-surface-muted text-on-surface">
                {deputy.party}-{deputy.uf}
              </span>
            </div>
            {deputy.email && (
              <a
                href={`mailto:${deputy.email}`}
                className="inline-flex items-center gap-1.5 text-xs text-secondary hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{deputy.email}</span>
              </a>
            )}
          </div>
        </div>

        <div className="md:text-right">
          <StarRating
            score={deputy.defaultScore}
            deputyName={deputy.name}
            size="lg"
          />
        </div>
      </section>

      {/* Seletor de Período */}
      <section className="bg-surface-card border border-border rounded-[14px] p-4">
        <PeriodFilter
          value={periodFilter}
          onChange={handlePeriodChange}
          loading={loading}
        />
      </section>

      {/* Resumo Numérico */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface-card border border-border rounded-[14px] p-5 space-y-1">
          <span className="text-xs font-semibold text-on-surface-muted">
            Total Gasto (CEAP)
          </span>
          <div className="metric-tabular text-2xl font-semibold text-on-surface">
            {formatCurrencyBRL(deputy.totalExpense)}
          </div>
          <p className="text-xs text-on-surface-muted">
            Média de {deputy.uf}:{" "}
            <span className="metric-tabular font-semibold text-on-surface">
              {formatCurrencyBRL(deputy.ufAverageExpense)}
            </span>
          </p>
        </div>

        <div className="bg-surface-card border border-border rounded-[14px] p-5 space-y-1">
          <span className="text-xs font-semibold text-on-surface-muted">
            Presença em Sessões
          </span>
          <div className="metric-tabular text-2xl font-semibold text-on-surface">
            {deputy.totalEventsInPeriod > 0
              ? `${deputy.attendanceRate.toFixed(1)}%`
              : "—"}
          </div>
          <p className="text-xs text-on-surface-muted">
            <span className="metric-tabular font-semibold text-on-surface">
              {deputy.eventsAttended}
            </span>{" "}
            de {deputy.totalEventsInPeriod} eventos registrados
          </p>
        </div>

        <div className="bg-surface-card border border-border rounded-[14px] p-5 space-y-1">
          <span className="text-xs font-semibold text-on-surface-muted">
            Participação em Votações
          </span>
          <div className="metric-tabular text-2xl font-semibold text-on-surface">
            {deputy.totalVotesInPeriod > 0
              ? `${deputy.participationRate.toFixed(1)}%`
              : "—"}
          </div>
          <p className="text-xs text-on-surface-muted">
            <span className="metric-tabular font-semibold text-on-surface">
              {deputy.votesCast}
            </span>{" "}
            de {deputy.totalVotesInPeriod} votações nominais
          </p>
        </div>
      </section>

      {/* Gráficos CEAP */}
      <ExpenseChart
        byCategory={data.expensesByCategory}
        byMonth={data.expensesByMonth}
        uf={deputy.uf}
      />

      {/* Votações Nominais + Presenças */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-surface-card border border-border rounded-[14px] p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg text-on-surface">
            Histórico de Votações Nominais
          </h2>
          {data.votes.length === 0 ? (
            <p className="text-sm text-on-surface-muted py-6">
              Nenhuma votação nominal registrada neste período.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {data.votes.map((v) => (
                <li key={v.keyVoteId} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface">
                      {v.propositionTitle}
                    </p>
                    <p className="text-xs text-on-surface-muted mt-0.5 line-clamp-2">
                      {v.summary}
                    </p>
                    <span className="text-[11px] text-on-surface-muted block mt-1">
                      {new Date(v.voteDate).toLocaleDateString("pt-BR")}
                      {v.organAcronym ? ` · ${v.organAcronym}` : ""}
                      {v.partyOrientation
                        ? ` · Orientação partido: ${v.partyOrientation}`
                        : ""}
                    </span>
                  </div>
                  <VoteBadge choice={v.voteChoice} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-surface-card border border-border rounded-[14px] p-5 space-y-4">
          <h2 className="font-display font-semibold text-lg text-on-surface flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-primary" />
            <span>Presença em Sessões e Comissões</span>
          </h2>
          {data.attendances.length === 0 ? (
            <p className="text-sm text-on-surface-muted py-6">
              Nenhum registro de presença encontrado neste período.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {data.attendances.map((a) => (
                <li key={a.eventId} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-on-surface">
                      {a.eventType}
                    </p>
                    {a.description && (
                      <p className="text-xs text-on-surface-muted mt-0.5 line-clamp-2">
                        {a.description}
                      </p>
                    )}
                    <span className="text-[11px] text-on-surface-muted block mt-1">
                      {new Date(a.eventDate).toLocaleDateString("pt-BR")}
                      {a.organAcronym ? ` · ${a.organAcronym}` : ""}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-positive-soft text-positive shrink-0">
                    Presente
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Últimas Notas Fiscais (CEAP) */}
      <section className="bg-surface-card border border-border rounded-[14px] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold text-lg text-on-surface flex items-center gap-2">
            <FileText className="w-5 h-5 text-secondary" />
            <span>Lançamentos Recentes da CEAP</span>
          </h2>
          <span className="text-xs text-on-surface-muted">
            Até 30 lançamentos mais recentes do período
          </span>
        </div>

        {data.recentExpenses.length === 0 ? (
          <p className="text-sm text-on-surface-muted py-4">
            Nenhum lançamento encontrado neste período.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-on-surface-muted">
                  <th className="py-2.5 pr-4 font-semibold">Data</th>
                  <th className="py-2.5 pr-4 font-semibold">Categoria</th>
                  <th className="py-2.5 pr-4 font-semibold">Fornecedor</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">Valor</th>
                  <th className="py-2.5 font-semibold text-right">Nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.recentExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-surface/70">
                    <td className="py-2.5 pr-4 metric-tabular text-xs text-on-surface-muted whitespace-nowrap">
                      {exp.date
                        ? new Date(exp.date).toLocaleDateString("pt-BR")
                        : `${String(exp.month).padStart(2, "0")}/${exp.year}`}
                    </td>
                    <td className="py-2.5 pr-4 text-xs font-medium text-on-surface">
                      {exp.expenseType}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-on-surface-muted">
                      {exp.supplierName || "—"}
                    </td>
                    <td className="py-2.5 pr-4 metric-tabular text-xs font-semibold text-on-surface text-right whitespace-nowrap">
                      {formatCurrencyBRL(exp.netValue)}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      {exp.documentUrl ? (
                        <a
                          href={exp.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                        >
                          <span>PDF</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-on-surface-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function VoteBadge({ choice }: { choice: string }) {
  const norm = choice.trim().toLowerCase();
  const style =
    norm === "sim"
      ? "bg-positive-soft text-positive"
      : norm === "não" || norm === "nao"
      ? "bg-danger-soft text-danger"
      : "bg-warning-soft text-warning";

  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${style}`}
    >
      {choice}
    </span>
  );
}

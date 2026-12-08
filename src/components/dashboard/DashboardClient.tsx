"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  Database,
  Search,
  SlidersHorizontal,
  TrendingDown,
  Users,
  Vote,
  Clock,
  Wallet,
} from "lucide-react";
import { PeriodFilter, type PeriodFilterValue } from "@/components/ui/PeriodFilter";
import { DeputyCard } from "@/components/dashboard/DeputyCard";
import { WeightCustomizerDrawer } from "@/components/dashboard/WeightCustomizerDrawer";
import { computeDeputyScore } from "@/lib/scoring";
import { formatCompactBRL } from "@/lib/period";
import {
  DEFAULT_WEIGHTS,
  type DeputiesApiResponse,
  type ScoreWeights,
  type UserAffinityMap,
} from "@/types/parliamentary";

const STORAGE_WEIGHTS_KEY = "agenda_deputados_weights_v1";
const STORAGE_AFFINITY_KEY = "agenda_deputados_affinity_v1";
const PREFS_EVENT = "agenda-deputados-prefs-updated";

function subscribePrefs(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

function getStorageSnapshot(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

type SortOption = "stars_desc" | "expense_asc" | "expense_desc" | "attendance_desc" | "name_asc";

interface DashboardClientProps {
  initialData: DeputiesApiResponse;
}

export function DashboardClient({ initialData }: DashboardClientProps) {
  const [data, setData] = useState<DeputiesApiResponse>(initialData);
  const [loading, setLoading] = useState(false);

  const [periodFilter, setPeriodFilter] = useState<PeriodFilterValue>({
    period: "legislature",
    year: 2025,
    month: 1,
    from: "2025-01-01",
    to: "2025-12-31",
  });

  const [search, setSearch] = useState("");
  const [selectedUf, setSelectedUf] = useState("");
  const [selectedParty, setSelectedParty] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("stars_desc");
  const [visibleCount, setVisibleCount] = useState(36);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const savedWeightsRaw = useSyncExternalStore(
    subscribePrefs,
    () => getStorageSnapshot(STORAGE_WEIGHTS_KEY),
    () => null
  );
  const savedAffinityRaw = useSyncExternalStore(
    subscribePrefs,
    () => getStorageSnapshot(STORAGE_AFFINITY_KEY),
    () => null
  );

  const weights = useMemo<ScoreWeights>(() => {
    if (!savedWeightsRaw) return DEFAULT_WEIGHTS;
    try {
      const parsed = JSON.parse(savedWeightsRaw) as Partial<ScoreWeights>;
      return {
        expenses: parsed.expenses ?? DEFAULT_WEIGHTS.expenses,
        attendance: parsed.attendance ?? DEFAULT_WEIGHTS.attendance,
        participation: parsed.participation ?? DEFAULT_WEIGHTS.participation,
        affinity: parsed.affinity ?? DEFAULT_WEIGHTS.affinity,
      };
    } catch {
      return DEFAULT_WEIGHTS;
    }
  }, [savedWeightsRaw]);

  const affinity = useMemo<UserAffinityMap>(() => {
    if (!savedAffinityRaw) return {};
    try {
      return JSON.parse(savedAffinityRaw) as UserAffinityMap;
    } catch {
      return {};
    }
  }, [savedAffinityRaw]);

  const updateWeights = (next: ScoreWeights) => {
    try {
      localStorage.setItem(STORAGE_WEIGHTS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PREFS_EVENT));
    } catch {
      // noop
    }
  };

  const updateAffinity = (next: UserAffinityMap) => {
    try {
      localStorage.setItem(STORAGE_AFFINITY_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PREFS_EVENT));
    } catch {
      // noop
    }
  };

  const resetCustomization = () => {
    updateWeights(DEFAULT_WEIGHTS);
    updateAffinity({});
  };

  const buildPeriodParams = (pf: PeriodFilterValue) => {
    const params = new URLSearchParams();
    params.set("period", pf.period);
    if (pf.period === "year") {
      params.set("year", String(pf.year));
    } else if (pf.period === "month") {
      params.set("year", String(pf.year));
      params.set("month", String(pf.month));
    } else if (pf.period === "custom") {
      params.set("from", pf.from);
      params.set("to", pf.to);
    }
    return params.toString();
  };

  const handlePeriodChange = async (next: PeriodFilterValue) => {
    setPeriodFilter(next);
    setLoading(true);
    try {
      const qs = buildPeriodParams(next);
      const res = await fetch(`/api/deputies?${qs}`);
      if (res.ok) {
        const json = (await res.json()) as DeputiesApiResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  };

  // Recalcula notas em tempo real no cliente com pesos/afinidade do cidadão
  const scoredAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();

    const items = data.deputies
      .filter((d) => {
        if (selectedUf && d.uf !== selectedUf) return false;
        if (selectedParty && d.party !== selectedParty) return false;
        if (q) {
          const hay = `${d.name} ${d.party} ${d.uf}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((deputy) => {
        const score = computeDeputyScore(
          {
            totalExpense: deputy.totalExpense,
            ufAverageExpense: deputy.ufAverageExpense,
            attendanceRate: deputy.attendanceRate,
            totalEventsInPeriod: deputy.totalEventsInPeriod,
            participationRate: deputy.participationRate,
            totalVotesInPeriod: deputy.totalVotesInPeriod,
            featuredVotes: deputy.featuredVotes,
          },
          weights,
          affinity
        );
        return { deputy, score };
      });

    items.sort((a, b) => {
      switch (sortBy) {
        case "expense_asc":
          return a.deputy.totalExpense - b.deputy.totalExpense;
        case "expense_desc":
          return b.deputy.totalExpense - a.deputy.totalExpense;
        case "attendance_desc":
          return b.deputy.attendanceRate - a.deputy.attendanceRate;
        case "name_asc":
          return a.deputy.name.localeCompare(b.deputy.name, "pt-BR");
        case "stars_desc":
        default:
          return b.score.stars - a.score.stars || b.score.weightedScore - a.score.weightedScore;
      }
    });

    return items;
  }, [data.deputies, search, selectedUf, selectedParty, sortBy, weights, affinity]);

  const isCustomized =
    scoredAndFiltered.length > 0
      ? scoredAndFiltered[0].score.isCustomized
      : Object.values(affinity).some((v) => v === "Sim" || v === "Não") ||
        weights.expenses !== DEFAULT_WEIGHTS.expenses ||
        weights.attendance !== DEFAULT_WEIGHTS.attendance ||
        weights.participation !== DEFAULT_WEIGHTS.participation;

  const periodQueryString = buildPeriodParams(periodFilter);

  const lastSyncFormatted = data.kpis.lastSyncAt
    ? new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(data.kpis.lastSyncAt))
    : "Ainda não sincronizado";

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 space-y-6">
      {/* Cabeçalho Editorial */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-primary">
          <span className="px-2.5 py-1 rounded-full bg-primary-soft">
            Período ativo: {data.periodLabel}
          </span>
          <span className="inline-flex items-center gap-1 text-on-surface-muted font-medium">
            <Clock className="w-3.5 h-3.5" />
            Última sincronização: {lastSyncFormatted}
          </span>
        </div>
        <h1 className="font-display font-bold text-3xl md:text-[40px] leading-[1.15] tracking-[-0.025em] text-on-surface">
          Transparência da Câmara dos Deputados
        </h1>
        <p className="text-base text-on-surface-muted max-w-3xl">
          Compare gastos da cota parlamentar (CEAP), presença em sessões e votações nominais com uma avaliação aberta de 1 a 5 estrelas — ajuste os pesos conforme o que mais importa para você.
        </p>
      </section>

      {/* Faixa de KPIs */}
      <section
        aria-label="Indicadores gerais do período"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <KpiCard
          icon={<Wallet className="w-4 h-4 text-primary" />}
          label="Total Gasto (CEAP)"
          value={formatCompactBRL(data.kpis.totalExpense)}
          helper={data.periodLabel}
        />
        <KpiCard
          icon={<Users className="w-4 h-4 text-secondary" />}
          label="Média de Presença"
          value={
            data.kpis.totalEvents > 0
              ? `${data.kpis.averageAttendanceRate.toFixed(1)}%`
              : "—"
          }
          helper={`${data.kpis.totalEvents} sessões analisadas`}
        />
        <KpiCard
          icon={<Vote className="w-4 h-4 text-primary" />}
          label="Votações Nominais"
          value={String(data.kpis.totalKeyVotes)}
          helper="Com votos individuais"
        />
        <KpiCard
          icon={<TrendingDown className="w-4 h-4 text-secondary" />}
          label="Deputados Ativos"
          value={String(data.kpis.totalDeputies)}
          helper="57ª Legislatura"
        />
      </section>

      {/* Barra de Contexto Fixa (Sticky Filter Bar) */}
      <section
        aria-label="Filtros e personalização"
        className="sticky top-0 z-30 bg-surface/95 backdrop-blur-xs py-3 border-y border-border space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PeriodFilter
            value={periodFilter}
            onChange={handlePeriodChange}
            loading={loading}
          />

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-[10px] bg-primary hover:bg-primary-hover text-surface-card transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Personalizar Pesos</span>
            {isCustomized && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-warning-soft text-warning">
                Ativo
              </span>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(36);
              }}
              placeholder="Buscar deputado por nome, partido ou UF..."
              className="w-full h-11 pl-10 pr-3 text-sm bg-surface-card border border-border rounded-[10px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filtrar por estado (UF)"
              value={selectedUf}
              onChange={(e) => setSelectedUf(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-surface-card border border-border rounded-[10px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Todos os Estados</option>
              {data.filters.ufs.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filtrar por partido"
              value={selectedParty}
              onChange={(e) => setSelectedParty(e.target.value)}
              className="w-full h-11 px-3 text-sm bg-surface-card border border-border rounded-[10px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Todos os Partidos</option>
              {data.filters.parties.map((party) => (
                <option key={party} value={party}>
                  {party}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Ordenar deputados"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full h-11 px-3 text-sm bg-surface-card border border-border rounded-[10px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="stars_desc">Ordenar: Maior Avaliação (★)</option>
              <option value="expense_asc">Ordenar: Menor Gasto CEAP</option>
              <option value="expense_desc">Ordenar: Maior Gasto CEAP</option>
              <option value="attendance_desc">Ordenar: Maior Presença</option>
              <option value="name_asc">Ordenar: Nome (A–Z)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Estado de Onboarding (quando Supabase ainda não está populado) */}
      {(!data.dbConfigured || data.deputies.length === 0) && (
        <section className="bg-surface-card border border-border rounded-[14px] p-8 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-[10px] bg-secondary-soft text-secondary flex items-center justify-center">
              <Database className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display font-bold text-xl text-on-surface">
                {!data.dbConfigured
                  ? "Conecte seu projeto Supabase para carregar os dados"
                  : "Banco conectado! Falta rodar a primeira sincronização"}
              </h2>
              <p className="text-sm text-on-surface-muted">
                Siga os passos abaixo no terminal da pasta <code>e:\agycamara</code>:
              </p>
            </div>
          </div>

          <ol className="list-decimal list-inside space-y-2 text-sm text-on-surface bg-surface p-4 rounded-[10px] border border-border font-mono">
            {!data.dbConfigured && (
              <li>
                Copie <code>.env.example</code> para <code>.env</code> e preencha{" "}
                <code>DATABASE_URL</code>, <code>DIRECT_URL</code> e{" "}
                <code>CRON_SECRET</code> do seu Supabase.
              </li>
            )}
            <li>
              Crie as tabelas no Supabase: <code>npm run db:push</code>
            </li>
            <li>
              Importe os deputados e dados da Câmara: <code>npm run db:seed</code>{" "}
              (ou <code>npm run db:seed -- --full</code> para histórico completo).
            </li>
          </ol>
        </section>
      )}

      {/* Grade de Deputados */}
      {scoredAndFiltered.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between text-xs text-on-surface-muted">
            <span>
              Exibindo{" "}
              <strong className="metric-tabular text-on-surface">
                {Math.min(visibleCount, scoredAndFiltered.length)}
              </strong>{" "}
              de{" "}
              <strong className="metric-tabular text-on-surface">
                {scoredAndFiltered.length}
              </strong>{" "}
              deputados
            </span>
            {isCustomized && (
              <button
                type="button"
                onClick={resetCustomization}
                className="text-secondary font-semibold hover:underline cursor-pointer"
              >
                Restaurar pesos padrão
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scoredAndFiltered.slice(0, visibleCount).map(({ deputy, score }) => (
              <DeputyCard
                key={deputy.id}
                deputy={deputy}
                score={score}
                periodQueryString={periodQueryString}
              />
            ))}
          </div>

          {visibleCount < scoredAndFiltered.length && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 36)}
                className="px-6 py-2.5 text-sm font-semibold bg-surface-card border border-border hover:border-border-hover rounded-[10px] text-on-surface transition-colors cursor-pointer"
              >
                Carregar mais deputados (
                {scoredAndFiltered.length - visibleCount} restantes)
              </button>
            </div>
          )}
        </section>
      )}

      <WeightCustomizerDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        weights={weights}
        onWeightsChange={updateWeights}
        affinity={affinity}
        onAffinityChange={updateAffinity}
        featuredVotes={data.featuredVotes}
        onReset={resetCustomization}
      />
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  helper,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="bg-surface-card border border-border rounded-[14px] p-4 sm:p-5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-on-surface-muted">
          {label}
        </span>
        {icon}
      </div>
      <div className="metric-tabular text-2xl sm:text-[28px] font-semibold leading-tight text-on-surface">
        {value}
      </div>
      <div className="text-[11px] text-on-surface-muted truncate">{helper}</div>
    </div>
  );
}

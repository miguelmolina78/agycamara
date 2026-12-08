"use client";

import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import {
  DEFAULT_WEIGHTS,
  type AffinityPosition,
  type FeaturedKeyVote,
  type ScoreWeights,
  type UserAffinityMap,
} from "@/types/parliamentary";

interface WeightCustomizerDrawerProps {
  open: boolean;
  onClose: () => void;
  weights: ScoreWeights;
  onWeightsChange: (next: ScoreWeights) => void;
  affinity: UserAffinityMap;
  onAffinityChange: (next: UserAffinityMap) => void;
  featuredVotes: FeaturedKeyVote[];
  onReset: () => void;
}

export function WeightCustomizerDrawer({
  open,
  onClose,
  weights,
  onWeightsChange,
  affinity,
  onAffinityChange,
  featuredVotes,
  onReset,
}: WeightCustomizerDrawerProps) {
  if (!open) return null;

  const activeAffinityCount = Object.values(affinity).filter(
    (v) => v === "Sim" || v === "Não"
  ).length;

  const totalRaw =
    weights.expenses +
    weights.attendance +
    weights.participation +
    (activeAffinityCount > 0 ? weights.affinity : 0);

  const pct = (val: number) =>
    totalRaw > 0 ? Math.round((val / totalRaw) * 100) : 0;

  const setPosition = (voteId: string, pos: AffinityPosition) => {
    const next = { ...affinity, [voteId]: pos };
    onAffinityChange(next);
    const hasAny = Object.values(next).some((v) => v === "Sim" || v === "Não");
    if (hasAny && weights.affinity === 0) {
      onWeightsChange({ ...weights, affinity: 25 });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Personalizar pesos da avaliação em estrelas"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-card h-full overflow-y-auto border-l border-border shadow-[0_16px_40px_rgba(24,26,27,0.14)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-border flex items-center justify-between gap-3 sticky top-0 bg-surface-card z-10">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[10px] bg-primary-soft text-primary flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display font-bold text-lg text-on-surface">
                Personalizar Estrelas
              </h2>
              <p className="text-xs text-on-surface-muted">
                Recalcula o ranking em tempo real no seu navegador
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-md text-on-surface-muted hover:bg-surface-muted hover:text-on-surface"
            aria-label="Fechar painel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8 flex-1">
          {/* Sliders de Peso */}
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base text-on-surface">
                1. Peso de cada critério
              </h3>
              <span className="text-xs text-on-surface-muted metric-tabular">
                Total normalizado: 100%
              </span>
            </div>

            <WeightSlider
              label="Eficiência nos Gastos (CEAP)"
              description="Quanto menor o gasto em relação à média do estado (UF), maior a nota."
              value={weights.expenses}
              effectivePct={pct(weights.expenses)}
              onChange={(v) => onWeightsChange({ ...weights, expenses: v })}
            />

            <WeightSlider
              label="Presença em Sessões e Eventos"
              description="Percentual de participação em sessões deliberativas no período."
              value={weights.attendance}
              effectivePct={pct(weights.attendance)}
              onChange={(v) => onWeightsChange({ ...weights, attendance: v })}
            />

            <WeightSlider
              label="Participação em Votações Nominais"
              description="Frequência com que o deputado registra voto em pautas nominais."
              value={weights.participation}
              effectivePct={pct(weights.participation)}
              onChange={(v) => onWeightsChange({ ...weights, participation: v })}
            />

            <div className={activeAffinityCount === 0 ? "opacity-60" : ""}>
              <WeightSlider
                label="Afinidade nas Pautas-Chave"
                description={
                  activeAffinityCount > 0
                    ? `Ativo para ${activeAffinityCount} pauta(s) selecionada(s) abaixo.`
                    : "Marque sua posição em pelo menos 1 pauta abaixo para ativar este peso."
                }
                value={activeAffinityCount > 0 ? weights.affinity : 0}
                effectivePct={activeAffinityCount > 0 ? pct(weights.affinity) : 0}
                disabled={activeAffinityCount === 0}
                onChange={(v) => onWeightsChange({ ...weights, affinity: v })}
              />
            </div>
          </section>

          {/* Pautas-Chave (Afinidade) */}
          <section className="space-y-4 pt-6 border-t border-border">
            <div>
              <h3 className="font-display font-semibold text-base text-on-surface">
                2. Sua posição em pautas-chave (opcional)
              </h3>
              <p className="text-xs text-on-surface-muted mt-1">
                Escolha como você votaria. As notas dos deputados serão ajustadas conforme a concordância com você.
              </p>
            </div>

            {featuredVotes.length === 0 ? (
              <p className="text-xs text-on-surface-muted bg-surface p-3.5 rounded-[10px] border border-border">
                Nenhuma votação nominal em destaque sincronizada ainda. Rode o sync para carregar pautas recentes da Câmara.
              </p>
            ) : (
              <div className="space-y-3">
                {featuredVotes.map((vote) => {
                  const current: AffinityPosition =
                    affinity[vote.id] ?? "Indiferente";
                  return (
                    <div
                      key={vote.id}
                      className="p-3.5 rounded-[10px] bg-surface border border-border space-y-2.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-on-surface line-clamp-2">
                          {vote.propositionTitle}
                        </p>
                        <p className="text-[11px] text-on-surface-muted mt-0.5 line-clamp-2">
                          {vote.summary}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(["Sim", "Não", "Indiferente"] as AffinityPosition[]).map(
                          (pos) => {
                            const selected = current === pos;
                            const activeStyle =
                              pos === "Sim"
                                ? "bg-positive text-surface-card border-positive"
                                : pos === "Não"
                                ? "bg-danger text-surface-card border-danger"
                                : "bg-surface-muted text-on-surface border-border-hover";
                            return (
                              <button
                                key={pos}
                                type="button"
                                onClick={() => setPosition(vote.id, pos)}
                                className={`py-1.5 px-2 text-xs font-semibold rounded-[8px] border transition-colors cursor-pointer ${
                                  selected
                                    ? activeStyle
                                    : "bg-surface-card text-on-surface-muted border-border hover:border-border-hover"
                                }`}
                              >
                                {pos === "Sim"
                                  ? "A favor"
                                  : pos === "Não"
                                  ? "Contra"
                                  : "Indiferente"}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="p-4 border-t border-border bg-surface flex items-center justify-between gap-3 sticky bottom-0">
          <button
            type="button"
            onClick={() => {
              onReset();
              onWeightsChange(DEFAULT_WEIGHTS);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-on-surface bg-surface-card border border-border rounded-[10px] hover:bg-surface-muted cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar padrão</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-surface-card bg-primary hover:bg-primary-hover rounded-[10px] transition-colors cursor-pointer"
          >
            Aplicar e ver ranking
          </button>
        </div>
      </div>
    </div>
  );
}

function WeightSlider({
  label,
  description,
  value,
  effectivePct,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  value: number;
  effectivePct: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-semibold text-on-surface">{label}</label>
        <span className="metric-tabular text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-soft text-primary">
          {effectivePct}%
        </span>
      </div>
      <p className="text-xs text-on-surface-muted">{description}</p>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full civic-slider"
      />
    </div>
  );
}

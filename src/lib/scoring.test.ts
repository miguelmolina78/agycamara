import { describe, expect, it } from "vitest";
import {
  computeAffinityScore,
  computeDeputyScore,
  computeExpenseScore,
} from "./scoring";
import { DEFAULT_WEIGHTS } from "@/types/parliamentary";

describe("scoring engine (1-5 estrelas)", () => {
  it("calcula eficiência de gastos corretamente em relação à média da UF", () => {
    expect(computeExpenseScore(0, 100000)).toBe(100);
    expect(computeExpenseScore(50000, 100000)).toBe(80);
    expect(computeExpenseScore(100000, 100000)).toBe(60);
    expect(computeExpenseScore(150000, 100000)).toBe(30);
    expect(computeExpenseScore(200000, 100000)).toBe(0);
    expect(computeExpenseScore(350000, 100000)).toBe(0);
  });

  it("trata casos extremos de média da UF zerada ou gastos negativos", () => {
    expect(computeExpenseScore(0, 0)).toBe(75);
    expect(computeExpenseScore(5000, 0)).toBe(50);
    expect(computeExpenseScore(-100, 100000)).toBe(100);
  });

  it("retorna 5.0 estrelas para desempenho perfeito sem pautas selecionadas", () => {
    const result = computeDeputyScore({
      totalExpense: 0,
      ufAverageExpense: 100000,
      attendanceRate: 100,
      totalEventsInPeriod: 20,
      participationRate: 100,
      totalVotesInPeriod: 15,
    });

    expect(result.weightedScore).toBe(100);
    expect(result.stars).toBe(5.0);
    expect(result.isCustomized).toBe(false);
    expect(result.affinityScore).toBeNull();
  });

  it("retorna 1.0 estrela para desempenho mínimo absoluto", () => {
    const result = computeDeputyScore({
      totalExpense: 300000,
      ufAverageExpense: 100000,
      attendanceRate: 0,
      totalEventsInPeriod: 20,
      participationRate: 0,
      totalVotesInPeriod: 15,
    });

    expect(result.weightedScore).toBe(0);
    expect(result.stars).toBe(1.0);
  });

  it("usa pontuação neutra (50) quando não há eventos ou votações no período", () => {
    const result = computeDeputyScore({
      totalExpense: 100000,
      ufAverageExpense: 100000,
      attendanceRate: 0,
      totalEventsInPeriod: 0,
      participationRate: 0,
      totalVotesInPeriod: 0,
    });

    expect(result.attendanceScore).toBe(50);
    expect(result.participationScore).toBe(50);
    expect(result.expenseScore).toBe(60);
    // 60*0.4 + 50*0.35 + 50*0.25 = 24 + 17.5 + 12.5 = 54
    expect(result.weightedScore).toBe(54);
    expect(result.stars).toBe(3.2);
  });

  it("recorre aos pesos padrão se o usuário zerar todos os sliders", () => {
    const result = computeDeputyScore(
      {
        totalExpense: 50000,
        ufAverageExpense: 100000,
        attendanceRate: 80,
        totalEventsInPeriod: 10,
        participationRate: 80,
        totalVotesInPeriod: 10,
      },
      { expenses: 0, attendance: 0, participation: 0, affinity: 0 }
    );

    expect(result.appliedWeights.expenses).toBe(DEFAULT_WEIGHTS.expenses);
    expect(result.appliedWeights.attendance).toBe(DEFAULT_WEIGHTS.attendance);
    expect(result.appliedWeights.participation).toBe(DEFAULT_WEIGHTS.participation);
    expect(result.stars).toBe(4.2);
  });

  it("incorpora afinidade de pautas-chave quando o usuário marca posições", () => {
    const affinity = computeAffinityScore(
      [
        { keyVoteId: "v1", voteChoice: "Sim" },
        { keyVoteId: "v2", voteChoice: "Não" },
        { keyVoteId: "v3", voteChoice: "Abstenção" },
      ],
      { v1: "Sim", v2: "Sim", v3: "Não", v4: "Indiferente" }
    );
    // (100 + 0 + 35) / 3 = 45
    expect(affinity).toBe(45);

    const score = computeDeputyScore(
      {
        totalExpense: 100000,
        ufAverageExpense: 100000,
        attendanceRate: 80,
        totalEventsInPeriod: 10,
        participationRate: 80,
        totalVotesInPeriod: 10,
        featuredVotes: [{ keyVoteId: "v1", voteChoice: "Sim" }],
      },
      { expenses: 25, attendance: 25, participation: 25, affinity: 25 },
      { v1: "Sim" }
    );

    expect(score.affinityScore).toBe(100);
    expect(score.isCustomized).toBe(true);
    expect(score.appliedWeights.affinity).toBe(25);
    // (60 + 80 + 80 + 100) / 4 = 80 => 1 + 0.8*4 = 4.2
    expect(score.weightedScore).toBe(80);
    expect(score.stars).toBe(4.2);
  });
});

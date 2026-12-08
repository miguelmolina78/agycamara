import { runIncrementalSync } from "../src/lib/sync-service";

async function main() {
  const isFull = process.argv.includes("--full");
  const maxDeputies = isFull ? undefined : 60;
  const now = new Date();
  const currentYear = Math.min(2026, Math.max(2023, now.getFullYear()));
  const years = isFull ? [2023, 2024, 2025, 2026] : [currentYear, currentYear - 1];

  console.log(
    `[AgendaDeputados Seed] Modo: ${isFull ? "COMPLETO" : "RÁPIDO (60 deputados p/ despesas, todos os 513 cadastrados)"}`
  );
  console.log(`[AgendaDeputados Seed] Anos de despesas: ${years.join(", ")}`);

  const result = await runIncrementalSync({
    scope: isFull ? "seed-full" : "seed-quick",
    years,
    maxDeputiesForExpenses: maxDeputies,
    lookbackDays: isFull ? 180 : 90,
    maxEvents: isFull ? 40 : 15,
    maxVotes: isFull ? 25 : 10,
  });

  console.log("[AgendaDeputados Seed] Concluído com sucesso:", result);
}

main().catch((err) => {
  console.error("[AgendaDeputados Seed] Erro:", err);
  process.exit(1);
});

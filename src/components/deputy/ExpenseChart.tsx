"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactBRL, formatCurrencyBRL } from "@/lib/period";
import type { ExpenseByCategory, ExpenseByMonth } from "@/types/parliamentary";

interface ExpenseChartProps {
  byCategory: ExpenseByCategory[];
  byMonth: ExpenseByMonth[];
  uf: string;
}

export function ExpenseChart({ byCategory, byMonth, uf }: ExpenseChartProps) {
  const topCategories = byCategory.slice(0, 8).map((c) => ({
    ...c,
    shortCategory:
      c.category.length > 34 ? `${c.category.slice(0, 32)}…` : c.category,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-surface-card border border-border rounded-[14px] p-5 space-y-4">
        <div>
          <h3 className="font-display font-semibold text-base text-on-surface">
            Gastos CEAP por Categoria vs. Média de {uf}
          </h3>
          <p className="text-xs text-on-surface-muted mt-0.5">
            Principais categorias de reembolso no período selecionado
          </p>
        </div>

        {topCategories.length === 0 ? (
          <p className="text-sm text-on-surface-muted py-12 text-center">
            Nenhuma despesa registrada neste período.
          </p>
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topCategories}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E0D8" />
                <XAxis
                  type="number"
                  tickFormatter={(v) => formatCompactBRL(Number(v))}
                  tick={{ fill: "#525860", fontSize: 11 }}
                />
                <YAxis
                  type="category"
                  dataKey="shortCategory"
                  width={150}
                  tick={{ fill: "#181A1B", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value) => formatCurrencyBRL(Number(value))}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E0D8",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="total"
                  name="Deputado"
                  fill="#0F5132"
                  radius={[0, 4, 4, 0]}
                />
                <Bar
                  dataKey="ufAverage"
                  name={`Média ${uf}`}
                  fill="#1D4E89"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-surface-card border border-border rounded-[14px] p-5 space-y-4">
        <div>
          <h3 className="font-display font-semibold text-base text-on-surface">
            Evolução Mensal das Despesas
          </h3>
          <p className="text-xs text-on-surface-muted mt-0.5">
            Soma mensal de valores líquidos da CEAP
          </p>
        </div>

        {byMonth.length === 0 ? (
          <p className="text-sm text-on-surface-muted py-12 text-center">
            Sem histórico mensal para o período selecionado.
          </p>
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byMonth}
                margin={{ top: 8, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E0D8" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#525860", fontSize: 11 }}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactBRL(Number(v))}
                  tick={{ fill: "#525860", fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value) => formatCurrencyBRL(Number(value))}
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E0D8",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="total"
                  name="Gasto mensal"
                  fill="#1D4E89"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

# AgendaDeputados — Plano de Desenvolvimento

## Overview
Dashboard web público de transparência parlamentar alimentado pela **API de Dados Abertos da Câmara dos Deputados (v2)**. Permite que qualquer cidadão acompanhe **gastos (CEAP)**, **presença em sessões/eventos** e **posições em votações** de todos os deputados da legislatura atual, com filtros temporais (legislatura completa, ano, mês ou período) e um **sistema transparente de avaliação de 1 a 5 estrelas** personalizável pelo usuário (Modelo 2 no MVP, já estruturado para evoluir ao Modelo 3 com avaliação comunitária via Supabase Auth).

## Project Type
**WEB** — Aplicação Full-Stack Next.js (App Router) com deploy na **Vercel** e banco **Supabase (PostgreSQL)**.

## Success Criteria
- [ ] Todos os deputados em exercício na 57ª legislatura sincronizados no Supabase com despesas, presenças em eventos e votos em pautas-chave.
- [ ] Filtro global de período funcionando com padrão **Legislatura Total** e alternância instantânea para **Ano**, **Mês** ou **Intervalo**.
- [ ] Motor de **1–5 estrelas** transparente: exibe nota técnica padrão + sliders de peso (Gastos, Presença, Participação) + seletor de afinidade em pautas-chave recalculando em tempo real no cliente (salvo em `localStorage`).
- [ ] Schema do banco já inclui estrutura preparada para o futuro **Modelo 3** (`user_ratings` vinculada ao Supabase Auth), sem ativar login no MVP.
- [ ] Interface responsiva, acessível (WCAG AA) e aderente ao [DESIGN.md](./DESIGN.md).
- [ ] Deploy pronto para **Vercel** (`npm run build` sem erros + Vercel Cron configurado para sync diário).

---

## Tech Stack

| Camada | Tecnologia | Motivo |
|---|---|---|
| Framework | **Next.js 16 (App Router) + React 19** | Full-stack em um único repositório, RSC para SEO/performance e deploy nativo na Vercel. |
| Linguagem | **TypeScript (strict)** | Segurança de tipos ponta a ponta entre API da Câmara, banco e UI. |
| Estilização | **Tailwind CSS v4** | CSS-first (`@theme`), tokens sincronizados com `DESIGN.md`. |
| Banco & Futuro Auth | **Supabase (PostgreSQL)** | Serverless compatível com Vercel, ótimo para agregações SQL por mês/ano/legislatura e pronto para Supabase Auth no Modelo 3. |
| ORM & Validação | **Prisma ORM + Zod** | Migrations versionadas, queries tipadas e validação estrita de payloads/filtros. |
| Gráficos & Ícones | **Recharts + Lucide React** | Gráficos legíveis para gastos mensais/anuais e ícones limpos. |
| Agendamento | **Vercel Cron Jobs** | Atualização automática diária via `/api/sync` protegido por `CRON_SECRET`. |

---

## Modelagem de Dados & Motor de Estrelas

### Entidades Principais (PostgreSQL / Supabase)
- `deputies`: `id` (ID oficial Câmara), `name`, `party`, `uf`, `photo_url`, `legislature_id`, `email`, `status`, `updated_at`.
- `expenses`: `id`, `deputy_id`, `year`, `month`, `expense_type`, `supplier_name`, `net_value`, `document_date`, `document_url`. *(Índices em `(deputy_id, year, month)` e `(year, month)`)*
- `events` & `event_attendances`: registro de sessões/eventos da Câmara e participação do deputado (`event_date`, `event_type`, `organ_acronym`, `present`).
- `key_votes` & `deputy_votes`: votações nominais relevantes selecionadas/sincronizadas (`vote_date`, `proposition_title`, `summary`, `vote_choice`: `Sim | Não | Abstenção | Obstrução | Ausente`, `party_orientation`).
- `sync_logs`: controle de última sincronização, escopo e status (exibido no rodapé para transparência).
- `user_ratings` *(Preparação Modelo 3 — inativa no MVP)*: `id`, `user_id` (UUID Supabase Auth), `deputy_id`, `stars` (1–5), `comment`, `created_at`, `updated_at` com `UNIQUE(user_id, deputy_id)`.

### Fórmula Transparente (1–5 Estrelas — Modelo 2)
Cada indicador é normalizado para escala `0..100` no período filtrado:
1. **Eficiência nos Gastos (CEAP):** comparação do gasto do deputado com o teto/média do seu estado (UF) no período.
2. **Presença em Sessões/Eventos:** percentual de presenças registradas vs. média da Casa no período.
3. **Participação em Votações:** percentual de votações nominais em que o deputado registrou voto.
4. **Afinidade em Votações *(opcional pelo usuário)*:** percentual de concordância com as posições escolhidas pelo cidadão nas pautas-chave.

O escore ponderado `0..100` é convertido em `1.0` a `5.0` estrelas (`1 + (score / 100) * 4`). O card sempre exibe um modal/tooltip **"Como esta nota foi calculada"** com o detalhamento exato.

---

## File Structure

```text
AgendaDeputados/
├── prisma/
│   ├── schema.prisma               # Schema Supabase Postgres (inclui user_ratings p/ Modelo 3)
│   └── seed.ts                     # Sync inicial local via CLI
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Fontes, metadata e header institucional
│   │   ├── globals.css             # Tokens Tailwind v4 derivados do DESIGN.md
│   │   ├── page.tsx                # Dashboard principal (ranking, filtros, KPIs)
│   │   ├── deputados/[id]/page.tsx # Raio-X individual do deputado
│   │   ├── metodologia/page.tsx    # Explicação aberta da fórmula e fontes
│   │   └── api/
│   │       ├── deputies/route.ts   # Listagem agregada por período (legislatura/ano/mês)
│   │       ├── deputies/[id]/route.ts # Detalhe completo do deputado por período
│   │       └── sync/route.ts       # Endpoint protegido por CRON_SECRET para ingestão
│   ├── components/
│   │   ├── ui/                     # StarRating, Card, Badge, PeriodFilter, Slider
│   │   ├── dashboard/              # DeputyTable, DeputyCard, WeightCustomizer, AffinityDrawer
│   │   └── deputy/                 # ExpenseChart, AttendanceTimeline, VoteHistoryList
│   ├── lib/
│   │   ├── db.ts                   # Singleton Prisma Client
│   │   ├── camara-api.ts           # Cliente tipado da API Dados Abertos v2 (com retry/rate-limit)
│   │   ├── sync-service.ts         # Pipeline de sincronização incremental
│   │   └── scoring.ts              # Motor puro de cálculo 1–5 estrelas (testável unitariamente)
│   └── types/
│       └── parliamentary.ts        # Tipos compartilhados + schemas Zod
├── DESIGN.md                       # Fonte da verdade visual
├── vercel.json                     # Configuração do Vercel Cron diário
├── .env.example                    # DATABASE_URL, DIRECT_URL, CRON_SECRET
└── agenda-deputados.md             # Este plano
```

---

## Task Breakdown

| ID | Tarefa | Agente | Skills | Prioridade | Dependências | INPUT → OUTPUT → VERIFY |
|---|---|---|---|---|---|---|
| **T1** | Inicializar Next.js 16 + TypeScript + Tailwind v4 + Prisma + Zod + Recharts + Lucide em `AgendaDeputados/` | `frontend-specialist` | `app-builder`, `clean-code` | P0 | — | Config inicial → `package.json`, `globals.css` com tokens do `DESIGN.md`, `.env.example` → `npm run dev` sobe sem erros |
| **T2** | Modelar `prisma/schema.prisma` (Supabase Postgres) com tabelas da legislatura + `user_ratings` preparada para Modelo 3 | `database-architect` | `database-design` | P0 | T1 | Requisitos de dados → `schema.prisma` + `src/lib/db.ts` → `npx prisma validate` e `schema_validator.py` passam |
| **T3** | Criar cliente da API Câmara v2 (`camara-api.ts`) e serviço de sincronização incremental (`sync-service.ts` + `seed.ts` + `/api/sync`) | `backend-specialist` | `api-patterns`, `nodejs-best-practices` | P1 | T2 | Endpoints `/deputados`, `/despesas`, `/eventos`, `/votacoes` → ingestão resiliente com paginação e rate-limit → seed popula deputados e registros no Supabase |
| **T4** | Implementar motor puro de cálculo 1–5 estrelas (`src/lib/scoring.ts`) + testes unitários | `backend-specialist` | `clean-code`, `testing-patterns` | P1 | T1 | Indicadores normalizados + pesos do usuário + afinidade → nota `1.0–5.0` e breakdown auditável → testes unitários cobrem casos extremos (sem gasto, sem presença, pesos zerados) |
| **T5** | Criar endpoints agregados `/api/deputies` e `/api/deputies/[id]` com filtros de período (`legislatura`, `ano`, `mes`, `de/ate`), UF, partido e busca | `backend-specialist` | `api-patterns` | P1 | T2, T4 | Query params validados via Zod → JSON agregado e paginado → `curl` retorna HTTP 200 e soma consistente por período |
| **T6** | Construir Dashboard Principal (`page.tsx`): barra de filtros temporais, KPIs da Câmara, ranking de deputados com estrelas e busca instantânea | `frontend-specialist` | `frontend-design`, `design-spec`, `tailwind-patterns` | P2 | T1, T5 | Tokens `DESIGN.md` + `/api/deputies` → visão amigável responsiva com cards/tabela e ordenação por nota, gastos e presença → navegação e filtros funcionam em desktop e mobile |
| **T7** | Construir Painel de Personalização de Estrelas (Modelo 2): sliders de peso + afinidade em pautas-chave persistidos em `localStorage` | `frontend-specialist` | `frontend-design`, `nextjs-react-expert` | P2 | T4, T6 | `scoring.ts` + estado local → recálculo instantâneo do ranking + selo "Nota personalizada" e botão restaurar padrão → alterar pesos reordena ranking sem reload |
| **T8** | Construir Página de Detalhe do Deputado (`deputados/[id]/page.tsx`) e Página de Metodologia (`metodologia/page.tsx`) | `frontend-specialist` | `frontend-design`, `accessibility` | P2 | T5, T7 | `/api/deputies/[id]` → gráfico de gastos por categoria/mês, histórico de presença, votações nominais e transparência da fórmula → abrir qualquer deputado exibe dados filtráveis por período |
| **T9** | Configurar deploy Vercel (`vercel.json` com Cron diário, variáveis de ambiente e headers de cache) | `devops-engineer` | `deployment-procedures` | P3 | T3, T8 | App completo → `vercel.json` + README de deploy Supabase/Vercel → `npm run build` passa limpo |

---

## Phase X: Verification Checklist

Executar antes de considerar o projeto concluído:

- [ ] **Lint & Tipos:** `npm run lint` e `npx tsc --noEmit` sem erros.
- [ ] **Segurança:** `python ../.agents/skills/vulnerability-scanner/scripts/security_scan.py .` (sem segredos expostos, `CRON_SECRET` validado).
- [ ] **Schema:** `npx prisma validate` e validação de índices para consultas por `(year, month)`.
- [ ] **Testes Unitários:** testes do motor `scoring.ts` (1–5 estrelas + pesos + casos de borda) passando 100%.
- [ ] **UX & Acessibilidade:** `ux_audit.py` e `accessibility_checker.py` (contraste WCAG AA, zero cores roxas/violetas, mobile responsivo).
- [ ] **Build & Runtime:** `npm run build` com sucesso + teste manual no navegador dos filtros de legislatura/ano/mês e personalização das estrelas.

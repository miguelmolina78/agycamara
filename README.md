Projeto feito no Antigrativy com Gemini 4 Neon para fins de estudo e aprendizagem pessoal. 

Utilizando portal de transparência da Câmara dos Deputados como fonte de dados.
Repositório no Github
Banco de Dados em Supabase
Deployment em Vercel.

# AgendaDeputados (`agycamara`)

Dashboard público de transparência parlamentar da **57ª Legislatura da Câmara dos Deputados**, construído com **Next.js 16 (App Router)**, **Tailwind CSS v4** (design system *Cívico Claro*), **Prisma ORM**, **Supabase (PostgreSQL)** e **Vercel Cron**.

## Como rodar no Localhost (com Supabase)

1. **Instale as dependências** (se ainda não instalou):
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente**:
   Copie `.env.example` para `.env` e preencha com as credenciais do seu projeto Supabase:
   - `DATABASE_URL` → Connection Pooling (porta `6543`, com `?pgbouncer=true`)
   - `DIRECT_URL` → Direct Connection (porta `5432`)
   - `CRON_SECRET` → qualquer segredo aleatório para proteger `/api/sync`

3. **Envie o schema Prisma para o Supabase**:
   ```bash
   npm run db:push
   ```

4. **Importe os dados reais da API da Câmara dos Deputados**:
   - Modo rápido (todos os 513 deputados + despesas de amostra + eventos + votações recentes):
     ```bash
     npm run db:seed
     ```
   - Modo completo (toda a legislatura 2023–2026):
     ```bash
     npm run db:seed -- --full
     ```

5. **Inicie o servidor local**:
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`.

## Deploy na Vercel

1. Conecte este repositório (`agycamara`) na Vercel.
2. Cadastre `DATABASE_URL`, `DIRECT_URL` e `CRON_SECRET` nas Environment Variables da Vercel.
3. O arquivo `vercel.json` já agenda o **Vercel Cron** diário (`0 6 * * *`) chamando `/api/sync` autenticado via `CRON_SECRET`.

## Documentação de Referência
- [DESIGN.md](./DESIGN.md) — Sistema visual *Cívico Claro*
- [agenda-deputados.md](./agenda-deputados.md) — Plano arquitetural completo

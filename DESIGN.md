---
version: alpha
name: Cívico Claro
description: Linguagem visual editorial e transparente para o dashboard público AgendaDeputados — dados parlamentares acessíveis, confiáveis e fáceis de comparar.
colors:
  primary: "#0F5132"
  primary-hover: "#0B3D25"
  primary-soft: "#E7F3EC"
  secondary: "#1D4E89"
  secondary-soft: "#EAF1FA"
  accent-star: "#D97706"
  accent-star-empty: "#D8D6CE"
  surface: "#F8F7F4"
  surface-card: "#FFFFFF"
  surface-muted: "#F0EFEA"
  on-surface: "#181A1B"
  on-surface-muted: "#525860"
  border: "#E2E0D8"
  positive: "#15803D"
  positive-soft: "#DCFCE7"
  warning: "#B45309"
  warning-soft: "#FEF3C7"
  danger: "#B91C1C"
  danger-soft: "#FEE2E2"
typography:
  headline-display:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.25
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.04em
  metric-lg:
    fontFamily: JetBrains Mono
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
    fontFeature: tnum
  metric-md:
    fontFamily: JetBrains Mono
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.2
    fontFeature: tnum
rounded:
  none: 0px
  sm: 6px
  md: 10px
  lg: 14px
  xl: 20px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-card}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: 12px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.md}"
    padding: 12px
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: 12px
  card-deputy:
    backgroundColor: "{colors.surface-card}"
    rounded: "{rounded.lg}"
    padding: 20px
  badge-party:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 6px
  input-search:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 12px
---

# AgendaDeputados — Cívico Claro

## Overview

**Cívico Claro** é a linguagem visual do dashboard público **AgendaDeputados**. Inspirada em publicações de transparência e produtos financeiros claros para o grande público, prioriza **confiança institucional, imparcialidade editorial e leitura imediata de números**.

- **Público:** Cidadãos em geral (do eleitor curioso ao jornalista), acessando tanto pelo celular quanto pelo computador.
- **Tom emocional:** Transparente, sóbrio, acolhedor e auditável — nunca partidário, alarmista ou excessivamente técnico.
- **Princípio guia:** Todo dado numérico e toda estrela de avaliação precisa mostrar contexto (período selecionado, média da Casa e fonte oficial).

## Colors

Paleta clara sobre base de papel quente (`#F8F7F4`), evitando o branco estéril e garantindo contraste **WCAG AA** em todos os elementos de texto e indicadores.

- **Verde Cívico (`primary` `#0F5132`):** Ações principais, marca institucional e estados ativos de navegação. Versão suave `primary-soft` (`#E7F3EC`) para destaques positivos sutis.
- **Azul Institucional (`secondary` `#1D4E89`):** Links, filtros temporais selecionados, séries principais em gráficos e tags interativas.
- **Âmbar Estrela (`accent-star` `#D97706`):** Exclusivo para o sistema de avaliação **1–5 estrelas** e badges de nota personalizada.
- **Superfícies (`surface` `#F8F7F4`, `surface-card` `#FFFFFF`, `surface-muted` `#F0EFEA`):** Separação hierárquica por contraste tonal limpo.
- **Semântica de Indicadores:**
  - `positive` (`#15803D`): Alta presença, gastos abaixo da média, voto favorável ("Sim").
  - `warning` (`#B45309`): Atenção, gasto próximo ao teto, abstenção/obstrução.
  - `danger` (`#B91C1C`): Baixa presença, gasto muito acima da média, voto contrário ("Não") ou erro.

## Typography

Combinação de três famílias com papéis claros:

1. **Plus Jakarta Sans** (`headline-display`, `headline-lg`, `headline-md`): Títulos amigáveis, modernos e geométricos que tornam o portal acessível ao público geral.
2. **Inter** (`body-lg`, `body-md`, `body-sm`, `label-*`): Textos corridos, labels, filtros, tooltips explicativos e tabelas de alta legibilidade.
3. **JetBrains Mono** (`metric-lg`, `metric-md` com `tabular-nums`): Valores monetários em `R$`, percentuais de presença e notas numéricas (`4.3 / 5.0`), garantindo alinhamento vertical perfeito em tabelas e rankings.

## Layout

- **Container máximo:** `1280px` centralizado, com padding lateral de `16px` (mobile) e `32px` (desktop).
- **Grid responsivo:** 12 colunas em desktop (`gap: 24px`), 4 colunas em mobile (`gap: 16px`).
- **Barra de Contexto Fixa (Sticky Filter Bar):** Logo abaixo do cabeçalho, mantém sempre visível o **Seletor de Período** (`Legislatura 2023–2027` | `Ano` | `Mês` | `Personalizado`), busca por nome/partido/UF e botão **"Personalizar Pesos"** (Modelo 2).
- **Hierarquia da Home:**
  1. Faixa de KPIs resumidos do período (Total gasto CEAP, Média de presença, Votações analisadas, Data da última sincronização).
  2. Barra de filtros + gatilho do painel lateral de personalização de estrelas.
  3. Lista/Grade de deputados ordenável por Estrelas, Menor Gasto, Maior Presença ou Afinidade.

## Elevation & Depth

Abordagem **editorial flat-tonal**, evitando sombras pesadas:

- **Nível 0 (Canvas):** `#F8F7F4` (`surface`).
- **Nível 1 (Cards & Tabelas):** `#FFFFFF` (`surface-card`) com borda nítida `1px solid #E2E0D8` (`border`).
- **Nível 2 (Hover & Popovers):** Borda escurecida (`#C8C5BA`) + sombra sutil `0 4px 14px rgba(24, 26, 27, 0.06)`.
- **Nível 3 (Drawer de Personalização / Modal de Metodologia):** Sombra `0 16px 40px rgba(24, 26, 27, 0.14)` com backdrop translúcido escuro.

## Shapes

Cantos suavemente arredondados que transmitem acessibilidade sem parecer infantil:

- **Cards e painéis:** `14px` (`rounded.lg`).
- **Botões, inputs e selects:** `10px` (`rounded.md`).
- **Badges de partido, UF e status de voto:** `9999px` (`rounded.full` — pills compactos).
- **Avatares de deputados:** Circulares (`rounded.full`) com borda sutil `1px solid #E2E0D8` e fallback com iniciais.

## Components

- **StarRating (1–5 Estrelas):** Exibe 5 ícones de estrela (`accent-star` preenchida / `accent-star-empty` vazia) + nota numérica tabular (`4.2`) + selo discreto `"Sua nota"` quando o usuário ajustou pesos/afinidade + link `"Como calculamos?"`.
- **PeriodFilter:** Controle segmentado (`Legislatura Total` ativo por padrão) + seletores rápidos de `Ano` e `Mês`. Mudar o período exibe indicador sutil de carregamento sem desmontar a página.
- **DeputyCard / Row:** Foto oficial da Câmara, Nome, Pill `PARTIDO-UF`, Estrelas em destaque e 3 mini-métricas lado a lado (`Gasto CEAP`, `Presença %`, `Votações %`).
- **WeightCustomizer (Drawer Modelo 2):** Sliders claros para redistribuir pesos de Gastos, Presença e Participação (sempre somando 100%) + seção opcional de pautas-chave (`A favor` / `Contra` / `Indiferente`) + botão `"Restaurar padrão"`.
- **ExpenseChart & VoteHistory:** Barras horizontais por categoria de despesa com linha pontilhada indicando a média da UF; lista de votações com resumo em linguagem simples e badge colorido do voto do deputado.

## Do's and Don'ts

- **Do:** Exibir sempre o período ativo e a data/hora da última sincronização com a Câmara dos Deputados.
- **Do:** Usar `tabular-nums` (`metric-*`) em todos os valores monetários (`R$ 12.345,67`), percentuais e notas.
- **Do:** Manter contraste mínimo de `4.5:1` para texto normal e `3:1` para ícones e gráficos (WCAG AA).
- **Do:** Explicar em linguagem cidadã cada indicador (ex: o que é CEAP, diferença entre votação nominal e simbólica).
- **Don't:** Usar cores roxas/violetas ou gradientes neon decorativos que reduzam a sobriedade editorial.
- **Don't:** Exibir a nota em estrelas sem permitir que o cidadão veja a fórmula e os dados brutos que a geraram.
- **Don't:** Ocultar o filtro de período em menus profundos — o recorte temporal é central para a leitura honesta dos dados.

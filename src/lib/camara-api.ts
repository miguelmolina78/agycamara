import { LEGISLATURE_ID } from "@/types/parliamentary";

const BASE_URL = "https://dadosabertos.camara.leg.br/api/v2";

interface CamaraLink {
  rel: string;
  href: string;
}

interface CamaraListResponse<T> {
  dados: T[];
  links?: CamaraLink[];
}

export interface CamaraDeputy {
  id: number;
  nome: string;
  siglaPartido: string;
  siglaUf: string;
  idLegislatura: number;
  urlFoto: string | null;
  email: string | null;
}

export interface CamaraExpense {
  ano: number;
  mes: number;
  tipoDespesa: string;
  codDocumento: number;
  tipoDocumento: string;
  dataDocumento: string | null;
  numDocumento: string | null;
  valorDocumento: number;
  urlDocumento: string | null;
  nomeFornecedor: string | null;
  valorLiquido: number;
  parcela: number;
}

export interface CamaraEvent {
  id: number;
  dataHoraInicio: string;
  descricaoTipo: string;
  descricao: string | null;
  orgaos?: { sigla: string; nome: string }[];
}

export interface CamaraVote {
  id: string;
  data: string;
  dataHoraRegistro: string;
  siglaOrgao: string | null;
  descricao: string;
  aprovacao: number | null;
  proposicaoObjeto?: string | null;
}

export interface CamaraDeputyVote {
  tipoVoto: string;
  dataRegistroVoto: string;
  deputado_: {
    id: number;
    nome: string;
    siglaPartido: string;
    siglaUf: string;
  };
}

export interface CamaraOrientation {
  siglaPartidoBloco: string;
  orientacaoVoto: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithRetry<T>(
  url: string,
  retries = 3,
  delayMs = 600
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "AgendaDeputados/1.0 (transparencia-publica)",
        },
        cache: "no-store",
      });

      if (response.status === 429 || response.status >= 500) {
        await sleep(delayMs * attempt);
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ao consultar ${url}`);
      }

      return (await response.json()) as T;
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await sleep(delayMs * attempt);
      }
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`Falha ao consultar API da Câmara: ${url}`);
}

async function fetchAllPages<T>(
  initialUrl: string,
  maxPages = 15,
  throttleMs = 120
): Promise<T[]> {
  const results: T[] = [];
  let nextUrl: string | undefined = initialUrl;
  let page = 0;

  while (nextUrl && page < maxPages) {
    const payload: CamaraListResponse<T> = await fetchJsonWithRetry(nextUrl);
    if (Array.isArray(payload.dados)) {
      results.push(...payload.dados);
    }
    nextUrl = payload.links?.find((link) => link.rel === "next")?.href;
    page++;
    if (nextUrl && throttleMs > 0) {
      await sleep(throttleMs);
    }
  }

  return results;
}

export async function fetchLegislatureDeputies(
  legislatureId = LEGISLATURE_ID
): Promise<CamaraDeputy[]> {
  const url = `${BASE_URL}/deputados?idLegislatura=${legislatureId}&itens=100&ordem=ASC&ordenarPor=nome`;
  return fetchAllPages<CamaraDeputy>(url, 10, 100);
}

export async function fetchDeputyExpenses(
  deputyId: number,
  years: number[],
  months?: number[]
): Promise<CamaraExpense[]> {
  const params = new URLSearchParams();
  for (const year of years) {
    params.append("ano", String(year));
  }
  if (months && months.length > 0) {
    for (const month of months) {
      params.append("mes", String(month));
    }
  }
  params.set("itens", "100");
  params.set("ordem", "DESC");
  params.set("ordenarPor", "ano");

  const url = `${BASE_URL}/deputados/${deputyId}/despesas?${params.toString()}`;
  return fetchAllPages<CamaraExpense>(url, 20, 80);
}

export async function fetchRecentEvents(
  startDateIso: string,
  endDateIso: string,
  maxPages = 3
): Promise<CamaraEvent[]> {
  const params = new URLSearchParams({
    dataInicio: startDateIso,
    dataFim: endDateIso,
    itens: "50",
    ordem: "DESC",
    ordenarPor: "dataHoraInicio",
  });
  const url = `${BASE_URL}/eventos?${params.toString()}`;
  return fetchAllPages<CamaraEvent>(url, maxPages, 120);
}

export async function fetchEventAttendees(eventId: number): Promise<CamaraDeputy[]> {
  const url = `${BASE_URL}/eventos/${eventId}/deputados`;
  try {
    const payload = await fetchJsonWithRetry<CamaraListResponse<CamaraDeputy>>(
      url,
      2,
      400
    );
    return payload.dados ?? [];
  } catch {
    return [];
  }
}

export async function fetchVotesInRange(
  startDateIso: string,
  endDateIso: string,
  maxPages = 3
): Promise<CamaraVote[]> {
  const params = new URLSearchParams({
    dataInicio: startDateIso,
    dataFim: endDateIso,
    itens: "50",
    ordem: "DESC",
    ordenarPor: "dataHoraRegistro",
  });
  const url = `${BASE_URL}/votacoes?${params.toString()}`;
  return fetchAllPages<CamaraVote>(url, maxPages, 120);
}

export async function fetchVoteBallots(voteId: string): Promise<CamaraDeputyVote[]> {
  const url = `${BASE_URL}/votacoes/${encodeURIComponent(voteId)}/votos`;
  try {
    const payload = await fetchJsonWithRetry<CamaraListResponse<CamaraDeputyVote>>(
      url,
      2,
      400
    );
    return payload.dados ?? [];
  } catch {
    return [];
  }
}

export async function fetchVoteOrientations(
  voteId: string
): Promise<CamaraOrientation[]> {
  const url = `${BASE_URL}/votacoes/${encodeURIComponent(voteId)}/orientacoes`;
  try {
    const payload = await fetchJsonWithRetry<
      CamaraListResponse<CamaraOrientation>
    >(url, 2, 400);
    return payload.dados ?? [];
  } catch {
    return [];
  }
}

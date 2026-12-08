import Link from "next/link";
import { ArrowLeft, Calculator, Database, ShieldCheck, Star } from "lucide-react";

export default function MetodologiaPage() {
  return (
    <div className="max-w-[960px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar ao painel</span>
      </Link>

      <header className="space-y-3">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary">
          Transparência Auditável
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-on-surface tracking-tight">
          Como calculamos as estrelas (1 a 5 ★)
        </h1>
        <p className="text-base text-on-surface-muted leading-relaxed">
          O AgendaDeputados não atribui notas opinativas. Toda estrela exibida no portal deriva diretamente de dados oficiais da Câmara dos Deputados combinados por uma fórmula matemática aberta — que você pode personalizar livremente.
        </p>
      </header>

      <section className="bg-surface-card border border-border rounded-[14px] p-6 space-y-4">
        <h2 className="font-display font-semibold text-xl text-on-surface flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          <span>A Fórmula Aberta (Modelo 2)</span>
        </h2>
        <p className="text-sm text-on-surface-muted leading-relaxed">
          Cada indicador é normalizado para uma escala de <strong className="text-on-surface">0 a 100</strong> dentro do período selecionado (Legislatura, Ano, Mês ou Personalizado):
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-[10px] bg-surface border border-border space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-on-surface">
              1. Eficiência nos Gastos (Peso padrão: 40%)
            </h3>
            <p className="text-xs text-on-surface-muted leading-relaxed">
              Compara o gasto total na CEAP do deputado com a <strong>média dos deputados do mesmo estado (UF)</strong> — evitando distorções geográficas com passagens aéreas. Gasto igual à média da UF recebe 60 pontos; gasto zero recebe 100; o dobro da média ou mais recebe 0.
            </p>
          </div>

          <div className="p-4 rounded-[10px] bg-surface border border-border space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-on-surface">
              2. Presença em Sessões (Peso padrão: 35%)
            </h3>
            <p className="text-xs text-on-surface-muted leading-relaxed">
              Percentual de sessões e eventos deliberativos sincronizados no período em que o deputado registrou presença oficial.
            </p>
          </div>

          <div className="p-4 rounded-[10px] bg-surface border border-border space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-on-surface">
              3. Participação em Votações (Peso padrão: 25%)
            </h3>
            <p className="text-xs text-on-surface-muted leading-relaxed">
              Percentual de votações nominais em que o deputado registrou seu voto. Votações simbólicas não identificam votos individuais e não entram nesta métrica.
            </p>
          </div>

          <div className="p-4 rounded-[10px] bg-surface border border-border space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-on-surface">
              4. Afinidade em Pautas-Chave (Opcional)
            </h3>
            <p className="text-xs text-on-surface-muted leading-relaxed">
              Quando você marca sua posição (“A favor” ou “Contra”) nas pautas em destaque, o motor compara com o voto nominal do deputado e incorpora o peso escolhido diretamente no seu navegador (salvo apenas no seu <code>localStorage</code>).
            </p>
          </div>
        </div>

        <div className="p-4 rounded-[10px] bg-primary-soft/60 border border-primary/20 text-sm text-on-surface flex items-center gap-3">
          <Star className="w-5 h-5 text-accent-star fill-accent-star shrink-0" />
          <p>
            <strong>Conversão para estrelas:</strong>{" "}
            <code className="metric-tabular font-semibold">
              Estrelas = 1 + (Escore Ponderado / 100) × 4
            </code>
            , variando sempre de <strong>1.0</strong> a <strong>5.0</strong>.
          </p>
        </div>
      </section>

      <section className="bg-surface-card border border-border rounded-[14px] p-6 space-y-4">
        <h2 className="font-display font-semibold text-xl text-on-surface flex items-center gap-2">
          <Database className="w-5 h-5 text-secondary" />
          <span>Glossário Cidadão & Fontes Oficiais</span>
        </h2>
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="font-semibold text-on-surface">O que é a CEAP?</dt>
            <dd className="text-on-surface-muted mt-1 leading-relaxed">
              A <strong>Cota para o Exercício da Atividade Parlamentar</strong> custeia despesas ligadas ao mandato (passagens aéreas, aluguel de escritório no estado, divulgação da atividade parlamentar, combustível, etc.). O teto varia por estado devido à distância até Brasília.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-on-surface">
              Votação Nominal vs. Votação Simbólica
            </dt>
            <dd className="text-on-surface-muted mt-1 leading-relaxed">
              Na <strong>votação nominal</strong>, o painel registra o voto individual de cada deputado (Sim, Não, Abstenção ou Obstrução). Na <strong>votação simbólica</strong>, utilizada em pautas de consenso, apenas o resultado geral é registrado sem lista individual.
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-on-surface">Fonte e Atualização</dt>
            <dd className="text-on-surface-muted mt-1 leading-relaxed">
              Todos os dados são sincronizados automaticamente via{" "}
              <a
                href="https://dadosabertos.camara.leg.br/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary underline"
              >
                API de Dados Abertos da Câmara dos Deputados (v2)
              </a>{" "}
              e armazenados em banco PostgreSQL para garantir consultas rápidas por período.
            </dd>
          </div>
        </dl>
      </section>

      <section className="bg-surface-card border border-border rounded-[14px] p-6 space-y-2">
        <h2 className="font-display font-semibold text-lg text-on-surface flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span>Evolução Planejada (Modelo 3)</span>
        </h2>
        <p className="text-sm text-on-surface-muted leading-relaxed">
          O banco de dados já está estruturado para uma futura fase opcional com avaliação comunitária autenticada, separando sempre a nota técnica objetiva da avaliação dos cidadãos.
        </p>
      </section>
    </div>
  );
}

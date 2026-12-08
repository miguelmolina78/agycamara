import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { Scale, BookOpen, ExternalLink } from "lucide-react";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgendaDeputados — Transparência Parlamentar",
  description:
    "Dashboard público de transparência da Câmara dos Deputados: acompanhe gastos da CEAP, presença em sessões e votações nominais com avaliação transparente de 1 a 5 estrelas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-surface text-on-surface">
        <header className="bg-surface-card border-b border-border">
          <div className="max-w-[1280px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
            >
              <span className="w-9 h-9 rounded-md bg-primary text-surface-card flex items-center justify-center shadow-xs group-hover:bg-primary-hover transition-colors">
                <Scale className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <span className="font-display font-bold text-lg tracking-tight text-on-surface block">
                  AgendaDeputados
                </span>
                <span className="text-[11px] font-medium text-on-surface-muted block">
                  57ª Legislatura · Dados Abertos da Câmara
                </span>
              </div>
            </Link>

            <nav aria-label="Navegação principal" className="flex items-center gap-2 sm:gap-4">
              <Link
                href="/"
                className="text-sm font-medium text-on-surface-muted hover:text-primary px-2.5 py-1.5 rounded-md hover:bg-primary-soft/60 transition-colors"
              >
                Painel
              </Link>
              <Link
                href="/metodologia"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-muted hover:text-primary px-2.5 py-1.5 rounded-md hover:bg-primary-soft/60 transition-colors"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Metodologia</span>
              </Link>
              <a
                href="https://dadosabertos.camara.leg.br/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline px-2 py-1"
              >
                <span>API Oficial</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="bg-surface-card border-t border-border mt-16">
          <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-on-surface-muted">
            <div>
              <p className="font-semibold text-on-surface">
                AgendaDeputados — Transparência Cívica Aberta
              </p>
              <p className="mt-1">
                Todos os números são obtidos diretamente da{" "}
                <a
                  href="https://dadosabertos.camara.leg.br/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-secondary underline hover:text-primary"
                >
                  API de Dados Abertos da Câmara dos Deputados (v2)
                </a>
                .
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/metodologia" className="text-secondary hover:underline font-medium">
                Como calculamos as estrelas?
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

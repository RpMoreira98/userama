import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo.tsx';

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <header className="bg-userama-bg-deep text-userama-text rounded-xl p-8 sm:p-12 border border-userama-bg-soft/25 space-y-4">
        <Logo size="md" showSubtitle />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight pt-2">
          Sobre a USERAMA
        </h1>
        <p className="text-sm sm:text-base text-userama-text-strong/90 max-w-2xl leading-relaxed">
          Nascemos com o propósito de traduzir a rotina feminina em peças leves, versáteis e atemporais.
        </p>
      </header>

      <article className="bg-userama-surface text-userama-ink rounded-xl p-6 sm:p-10 border border-userama-border space-y-6 text-sm sm:text-base leading-relaxed text-userama-ink-muted">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-userama-ink">
            Nossa essência
          </h2>
          <p>
            A USERAMA acredita em um guarda-roupa inteligente, construído com tecidos naturais, cartela de cores harmônica e modelagens que respeitam o movimento do corpo. Cada coleção é pensada em pequenas tiragens, priorizando o caimento e a durabilidade acima de tendências passageiras.
          </p>
        </section>

        <section className="space-y-3 pt-4 border-t border-userama-border">
          <h2 className="text-xl font-bold text-userama-ink">
            Atendimento humano e direto
          </h2>
          <p>
            Em vez de processos impessoais, finalizamos cada pedido diretamente pelo WhatsApp da loja. Assim conseguimos orientar sobre numeração, confirmar detalhes do tecido e combinar o envio mais adequado para sua cidade.
          </p>
        </section>

        <div className="pt-4">
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
          >
            <span>Conhecer o catálogo</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </article>
    </div>
  );
}

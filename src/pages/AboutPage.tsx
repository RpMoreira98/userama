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
          Nossa curadoria reúne peças que valorizam a feminilidade, com atenção especial à alfaiataria, aos cortes impecáveis, às modelagens atemporais e aos detalhes que fazem toda a diferença.
        </p>
      </header>

      <article className="bg-userama-surface text-userama-ink rounded-xl p-6 sm:p-10 border border-userama-border space-y-6 text-sm sm:text-base leading-relaxed text-userama-ink-muted">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-userama-ink">
            Nossa essência
          </h2>
          <p>
            Acreditamos em uma moda que valoriza a mulher em sua individualidade. Em peças que atravessam tendências, na sofisticação dos clássicos e na beleza de uma produção bem pensada.
          </p>
          <p>
            Acreditamos que se vestir bem é também uma forma de expressão, de autoestima e de reconhecer a própria identidade. Por isso, escolhemos cada peça com cuidado, priorizando a elegância, a feminilidade, a qualidade e a versatilidade.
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

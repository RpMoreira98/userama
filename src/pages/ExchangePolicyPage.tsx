import { MessageCircle } from 'lucide-react';
import { buildWhatsAppContactUrl } from '../utils/formatters.ts';

export function ExchangePolicyPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <header className="bg-userama-bg-deep text-userama-text rounded-xl p-8 sm:p-12 border border-userama-bg-soft/25 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-userama-text-strong/80">
          Transparência
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Política de Trocas e Devoluções
        </h1>
        <p className="text-sm sm:text-base text-userama-text-strong/90 max-w-2xl leading-relaxed">
          Queremos que você ame cada peça escolhida. Caso precise trocar ou devolver, o processo é simples e acompanhado pelo nosso WhatsApp.
        </p>
      </header>

      <article className="bg-userama-surface text-userama-ink rounded-xl p-6 sm:p-10 border border-userama-border space-y-6 text-sm sm:text-base leading-relaxed text-userama-ink-muted">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-userama-ink">
            1. Prazos para solicitação
          </h2>
          <p>
            Conforme o Código de Defesa do Consumidor, você tem até <strong>7 dias corridos</strong> após o recebimento para solicitar devolução por arrependimento ou troca de tamanho.
          </p>
        </section>

        <section className="space-y-2 pt-4 border-t border-userama-border">
          <h2 className="text-lg font-bold text-userama-ink">
            2. Condições da peça
          </h2>
          <p>
            A peça deve estar sem sinais de uso, lavagem ou ajustes, com todas as etiquetas originais fixadas e acompanhada dos acessórios enviados.
          </p>
        </section>

        <section className="space-y-2 pt-4 border-t border-userama-border">
          <h2 className="text-lg font-bold text-userama-ink">
            3. Como solicitar
          </h2>
          <p>
            Envie uma mensagem para o nosso WhatsApp informando seu nome completo, o produto adquirido e o motivo da troca. Nossa equipe enviará as instruções de postagem em até 1 dia útil.
          </p>
        </section>

        <div className="pt-4">
          <a
            href={buildWhatsAppContactUrl(
              'Olá, equipe USERAMA! Gostaria de solicitar orientação sobre uma troca ou devolução.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
          >
            <MessageCircle size={18} aria-hidden="true" />
            <span>Solicitar troca pelo WhatsApp</span>
          </a>
        </div>
      </article>
    </div>
  );
}

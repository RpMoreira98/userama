import { Clock, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { buildWhatsAppContactUrl } from '../utils/formatters.ts';

export function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <header className="bg-userama-bg-deep text-userama-text rounded-xl p-8 sm:p-12 border border-userama-bg-soft/25 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-userama-text-strong/80">
          Canais Oficiais
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Contato e Atendimento
        </h1>
        <p className="text-sm sm:text-base text-userama-text-strong/90 max-w-2xl leading-relaxed">
          Fale com nossa equipe para tirar dúvidas sobre medidas, tecidos, entregas ou pedidos personalizados.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-userama-surface text-userama-ink rounded-xl p-6 sm:p-8 border border-userama-border space-y-4">
          <h2 className="text-xl font-bold">Atendimento via WhatsApp</h2>
          <p className="text-sm text-userama-ink-muted leading-relaxed">
            Nosso canal mais rápido para consultar disponibilidade de estoque, confirmar numeração e finalizar compras.
          </p>
          <a
            href={buildWhatsAppContactUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
          >
            <MessageCircle size={18} aria-hidden="true" />
            <span>Iniciar conversa no WhatsApp</span>
          </a>
        </section>

        <section className="bg-userama-surface text-userama-ink rounded-xl p-6 sm:p-8 border border-userama-border space-y-4">
          <h2 className="text-xl font-bold">Informações da Loja</h2>
          <ul className="space-y-3 text-sm text-userama-ink-muted">
            <li className="flex items-start gap-3">
              <Clock size={18} aria-hidden="true" className="text-userama-bg-deep shrink-0 mt-0.5" />
              <span>Segunda a Sexta: 9h às 18h · Sábados: 9h às 13h</span>
            </li>
            <li className="flex items-start gap-3">
              <Mail size={18} aria-hidden="true" className="text-userama-bg-deep shrink-0 mt-0.5" />
              <span>atendimento@userama.com.br</span>
            </li>
            <li className="flex items-start gap-3">
              <Instagram size={18} aria-hidden="true" className="text-userama-bg-deep shrink-0 mt-0.5" />
              <a
                href="https://www.instagram.com/useramaa_/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-userama-ink hover:underline underline-offset-4 transition-colors"
              >
                @useramaa_
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={18} aria-hidden="true" className="text-userama-bg-deep shrink-0 mt-0.5" />
              <span>Enviamos para todo o Brasil via Correios e transportadora.</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

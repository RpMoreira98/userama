import { Instagram, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildWhatsAppContactUrl } from '../utils/formatters.ts';
import { Logo } from './Logo.tsx';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-userama-bg-dark text-userama-text border-t border-userama-bg-soft/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-4">
            <Link to="/" aria-label="USERAMA — Início" className="inline-block">
              <Logo size="md" showSubtitle />
            </Link>
            <p className="text-sm text-userama-text-strong/85 max-w-xs leading-relaxed">
              Curadoria de moda feminina contemporânea com cortes limpos, tecidos naturais e atendimento humano via WhatsApp.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-userama-text-strong/75 mb-4">
              Institucional
            </h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  to="/catalogo"
                  className="inline-flex items-center min-h-[44px] text-userama-text-strong/90 hover:text-userama-text hover:underline underline-offset-4"
                >
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link
                  to="/sobre"
                  className="inline-flex items-center min-h-[44px] text-userama-text-strong/90 hover:text-userama-text hover:underline underline-offset-4"
                >
                  Sobre a USERAMA
                </Link>
              </li>
              <li>
                <Link
                  to="/contato"
                  className="inline-flex items-center min-h-[44px] text-userama-text-strong/90 hover:text-userama-text hover:underline underline-offset-4"
                >
                  Contato e Atendimento
                </Link>
              </li>
              <li>
                <Link
                  to="/politica-de-trocas"
                  className="inline-flex items-center min-h-[44px] text-userama-text-strong/90 hover:text-userama-text hover:underline underline-offset-4"
                >
                  Política de Trocas e Devoluções
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center min-h-[44px] text-userama-text-strong/75 hover:text-userama-text hover:underline underline-offset-4"
                >
                  Área Administrativa
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-userama-text-strong/75">
              Atendimento & Redes
            </h2>
            <p className="text-sm text-userama-text-strong/85 leading-relaxed">
              Segunda a Sexta, das 9h às 18h. Sábados das 9h às 13h.
              <br />
              Envio para todo o Brasil.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={buildWhatsAppContactUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Falar com a USERAMA no WhatsApp"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-md bg-userama-surface text-userama-ink text-xs font-semibold hover:bg-userama-text transition-colors"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href="https://www.instagram.com/useramaa_/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Seguir USERAMA no Instagram (@useramaa_)"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-md border border-userama-text/30 text-userama-text text-xs font-semibold hover:bg-userama-bg-deep transition-colors"
              >
                <Instagram size={16} aria-hidden="true" />
                <span>@useramaa_</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-userama-bg-soft/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-userama-text-strong/70">
          <p>© {year} USERAMA Moda Feminina. Todos os direitos reservados.</p>
          <p>Pedidos finalizados com atendimento personalizado via WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}

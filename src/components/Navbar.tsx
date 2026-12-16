import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../hooks/useCart.ts';
import { Logo } from './Logo.tsx';

const NAV_LINKS = [
  { to: '/', label: 'Início' },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/contato', label: 'Contato' },
  { to: '/politica-de-trocas', label: 'Trocas' },
] as const;

export function Navbar() {
  const { totalItems, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  return (
    <header className="sticky top-0 z-40 bg-userama-bg-dark/95 backdrop-blur-sm text-userama-text border-b border-userama-bg-soft/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] -ml-2 rounded-md text-userama-text hover:bg-userama-bg-deep transition-colors"
          >
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>

          <Link
            to="/"
            aria-label="USERAMA — Página inicial"
            className="inline-flex items-center py-1 whitespace-nowrap shrink-0"
          >
            <Logo size="sm" showSubtitle={false} />
          </Link>
        </div>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'text-userama-text border-userama-text'
                    : 'text-userama-text-strong/80 border-transparent hover:text-userama-text hover:border-userama-text/40'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir carrinho de compras (${totalItems} ${totalItems === 1 ? 'item' : 'itens'})`}
            className="inline-flex items-center justify-center gap-2.5 min-w-[44px] min-h-[44px] px-4 py-2 rounded-md bg-userama-surface text-userama-ink hover:bg-userama-text transition-colors text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <ShoppingBag size={18} aria-hidden="true" />
            <span className="hidden sm:inline">Sacola</span>
            <span className="tabular-nums font-bold">({totalItems})</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navegação mobile"
          className="md:hidden bg-userama-bg-dark border-t border-userama-bg-soft/20 px-4 py-3"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center min-h-[44px] px-3 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-userama-bg-deep text-userama-text font-semibold'
                        : 'text-userama-text-strong/90 hover:bg-userama-bg-deep/60'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

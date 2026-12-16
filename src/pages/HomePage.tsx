import { ArrowRight, MessageCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo.tsx';
import { ProductCard } from '../components/ProductCard.tsx';
import { ProductImage } from '../components/ProductImage.tsx';
import { useCategories, useProducts } from '../hooks/useProducts.ts';
import { buildWhatsAppContactUrl } from '../utils/formatters.ts';

export function HomePage() {
  const {
    products: featuredProducts,
    loading: productsLoading,
    error: productsError,
    retry: retryProducts,
  } = useProducts({ featured: true });

  const { categories, loading: categoriesLoading } = useCategories();

  return (
    <div className="space-y-16 sm:space-y-20 pb-20">
      {/* Hero minimalista com a marca USERAMA e acesso direto à coleção */}
      <section aria-label="Destaque da coleção USERAMA" className="pt-6 sm:pt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-xl overflow-hidden bg-userama-bg-deep border border-userama-bg-soft/30 shadow-lg">
            <div className="lg:col-span-6 flex flex-col justify-between p-8 sm:p-12 lg:p-14 text-userama-text">
              <div className="space-y-8">
                <Logo size="lg" showSubtitle />

                <div className="space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-userama-text-strong/80">
                    Coleção Essência
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-tight text-userama-text text-balance">
                    Elegância minimalista feita para acompanhar o seu ritmo.
                  </h1>
                  <p className="text-base text-userama-text-strong/90 max-w-lg leading-relaxed">
                    Curadoria de roupas e sapatos femininos com design atemporal, acabamento
                    refinado e atendimento próximo pelo WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-8">
                <Link
                  to="/catalogo"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-md bg-userama-surface text-userama-ink text-sm font-semibold hover:bg-userama-text transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explorar coleção</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>

                <a
                  href={buildWhatsAppContactUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md border border-userama-text/40 text-userama-text text-sm font-medium hover:bg-userama-bg-dark/60 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>Atendimento WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[360px] sm:min-h-[440px] lg:min-h-full bg-userama-bg-dark">
              <ProductImage
                src="/src/assets/images/foto_teste.jpg"
                alt="Editorial USERAMA Moda Feminina — Vestido Midi Seda Atelier"
                priority
                className="w-full h-full lg:absolute lg:inset-0 object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categorias em destaque */}
      <section aria-labelledby="categories-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-userama-ink mb-1">
                Curadoria por categoria
              </p>
              <h2
                id="categories-heading"
                className="text-2xl sm:text-3xl font-bold text-userama-ink tracking-tight"
              >
                Explore o guarda-roupa USERAMA
              </h2>
            </div>
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-userama-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>Ver todas as peças</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {categoriesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[16/10] rounded-xl bg-userama-surface/40 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/catalogo?categoria=${category.slug}`}
                  className="group grid grid-cols-1 sm:grid-cols-12 items-stretch bg-userama-surface text-userama-ink rounded-xl overflow-hidden border border-userama-border transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="sm:col-span-5 aspect-[3/4] sm:aspect-auto sm:min-h-[260px] overflow-hidden bg-userama-surface-alt">
                    <ProductImage
                      src={category.image}
                      alt={`Categoria ${category.name} — USERAMA`}
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-userama-ink-muted">
                        Categoria
                      </p>
                      <h3 className="text-2xl font-bold text-userama-ink">{category.name}</h3>
                      <p className="text-sm text-userama-ink-muted leading-relaxed">
                        {category.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-userama-bg-deep group-hover:text-userama-ink transition-colors">
                      <span>Explorar {category.name.toLowerCase()}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Produtos em destaque */}
      <section aria-labelledby="featured-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-userama-ink mb-1">
                Seleção da temporada
              </p>
              <h2
                id="featured-heading"
                className="text-2xl sm:text-3xl font-bold text-userama-ink tracking-tight"
              >
                Peças em destaque
              </h2>
            </div>
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-userama-ink hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>Abrir catálogo completo</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {productsLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-lg bg-userama-surface/60 overflow-hidden border border-userama-border animate-pulse"
                >
                  <div className="aspect-[3/4] bg-userama-bg-soft/40" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 bg-userama-bg-soft/50 rounded" />
                    <div className="h-5 w-3/4 bg-userama-bg-soft/50 rounded" />
                    <div className="h-4 w-24 bg-userama-bg-soft/50 rounded" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!productsLoading && productsError && (
            <div className="bg-userama-surface text-userama-ink rounded-lg p-8 text-center border border-userama-border">
              <p className="text-sm font-medium mb-4">{productsError}</p>
              <button
                type="button"
                onClick={retryProducts}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
              >
                <RefreshCw size={16} aria-hidden="true" />
                <span>Tentar novamente</span>
              </button>
            </div>
          )}

          {!productsLoading && !productsError && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {featuredProducts.slice(0, 6).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Seção editorial de propósito e atendimento */}
      <section aria-labelledby="atelier-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-userama-surface text-userama-ink rounded-xl border border-userama-border p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-userama-ink-muted">
                Experiência USERAMA
              </p>
              <h2
                id="atelier-heading"
                className="text-2xl sm:text-3xl font-bold text-userama-ink tracking-tight text-balance"
              >
                Compra simples, transparente e com consultoria direta no WhatsApp.
              </h2>
              <p className="text-sm sm:text-base text-userama-ink-muted max-w-2xl leading-relaxed">
                Escolha suas peças no site, monte sua sacola e envie o pedido com um toque. Nossa
                equipe confirma medidas, tira dúvidas sobre caimento e organiza o envio com você.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                to="/sobre"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors whitespace-nowrap"
              >
                <span>Conhecer a marca</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

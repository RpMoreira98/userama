import { RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard.tsx';
import { useCategories, useProducts } from '../hooks/useProducts.ts';
import type { SortOrder } from '../types/ecommerce.ts';

const SORT_OPTIONS: ReadonlyArray<{ value: SortOrder; label: string }> = [
  { value: 'newest', label: 'Mais recentes' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
];

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('categoria') || 'all';
  const initialSearch = searchParams.get('busca') || '';
  const initialSort = (searchParams.get('ordenar') as SortOrder) || 'newest';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [sortOrder, setSortOrder] = useState<SortOrder>(initialSort);

  useEffect(() => {
    const paramCat = searchParams.get('categoria') || 'all';
    setSelectedCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const updateUrlParams = (
    nextCategory: string,
    nextSearch: string,
    nextSort: SortOrder
  ) => {
    const next = new URLSearchParams();
    if (nextCategory && nextCategory !== 'all') {
      next.set('categoria', nextCategory);
    }
    if (nextSearch.trim()) {
      next.set('busca', nextSearch.trim());
    }
    if (nextSort !== 'newest') {
      next.set('ordenar', nextSort);
    }
    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    updateUrlParams(slug, searchTerm, sortOrder);
  };

  const handleSortChange = (nextSort: SortOrder) => {
    setSortOrder(nextSort);
    updateUrlParams(selectedCategory, searchTerm, nextSort);
  };

  const handleClearFilters = () => {
    setSelectedCategory('all');
    setSearchTerm('');
    setDebouncedSearch('');
    setSortOrder('newest');
    setSearchParams({}, { replace: true });
  };

  const { categories } = useCategories();
  const { products, loading, error, retry } = useProducts({
    category: selectedCategory,
    search: debouncedSearch,
    sort: sortOrder,
  });

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchTerm.trim().length > 0 ||
    sortOrder !== 'newest';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <header className="bg-userama-bg-deep text-userama-text rounded-xl p-6 sm:p-10 border border-userama-bg-soft/25">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-userama-text-strong/80 mb-2">
          Coleção Completa
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Catálogo USERAMA
        </h1>
        <p className="text-sm sm:text-base text-userama-text-strong/90 max-w-2xl mt-2 leading-relaxed">
          Explore nossa seleção de roupas e sapatos femininos com modelagem pensada para durar.
        </p>
      </header>

      {/* Barra de filtros, busca e ordenação */}
      <section
        aria-label="Filtros e ordenação do catálogo"
        className="bg-userama-surface text-userama-ink rounded-xl p-4 sm:p-6 border border-userama-border space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 relative">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar peça por nome
            </label>
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-userama-ink-muted pointer-events-none"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                updateUrlParams(selectedCategory, e.target.value, sortOrder);
              }}
              placeholder="Buscar por nome da peça ou tecido..."
              className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-md bg-white/85 border border-userama-border text-sm text-userama-ink placeholder:text-userama-ink-muted/75"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setDebouncedSearch('');
                  updateUrlParams(selectedCategory, '', sortOrder);
                }}
                aria-label="Limpar busca"
                className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-[40px] min-h-[40px] text-userama-ink-muted hover:text-userama-ink"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="md:col-span-5 flex items-center gap-3 justify-between md:justify-end">
            <label
              htmlFor="catalog-sort"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted whitespace-nowrap"
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>Ordenar:</span>
            </label>
            <select
              id="catalog-sort"
              value={sortOrder}
              onChange={(e) => handleSortChange(e.target.value as SortOrder)}
              className="min-h-[44px] px-3.5 py-2 rounded-md bg-white/85 border border-userama-border text-sm font-medium text-userama-ink"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filtrar por categoria"
          className="flex flex-wrap items-center gap-2 pt-2 border-t border-userama-border/70"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => handleCategoryChange('all')}
            className={`min-h-[44px] px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-userama-bg-dark text-userama-text'
                : 'bg-userama-surface-alt text-userama-ink hover:bg-userama-border'
            }`}
          >
            Todas as peças
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category.slug}
              onClick={() => handleCategoryChange(category.slug)}
              className={`min-h-[44px] px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                selectedCategory === category.slug
                  ? 'bg-userama-bg-dark text-userama-text'
                  : 'bg-userama-surface-alt text-userama-ink hover:bg-userama-border'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {/* Resultados */}
      <div className="flex items-center justify-between text-sm text-userama-ink font-medium">
        <span className="tabular-nums">
          {loading
            ? 'Carregando peças...'
            : `${products.length} ${products.length === 1 ? 'peça encontrada' : 'peças encontradas'}`}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="min-h-[44px] px-3 text-xs font-semibold text-userama-ink underline underline-offset-4 hover:opacity-80"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg bg-userama-surface/60 overflow-hidden border border-userama-border animate-pulse"
            >
              <div className="aspect-[3/4] bg-userama-bg-soft/40" />
              <div className="p-4 space-y-3">
                <div className="h-3 w-20 bg-userama-bg-soft/50 rounded" />
                <div className="h-5 w-3/4 bg-userama-bg-soft/50 rounded" />
                <div className="h-4 w-24 bg-userama-bg-soft/50 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="bg-userama-surface text-userama-ink rounded-xl p-10 text-center border border-userama-border">
          <h2 className="text-lg font-bold mb-2">Erro ao carregar catálogo</h2>
          <p className="text-sm text-userama-ink-muted mb-5">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span>Tentar novamente</span>
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="bg-userama-surface text-userama-ink rounded-xl p-10 sm:p-14 text-center border border-userama-border">
          <h2 className="text-lg font-bold mb-2">
            Nenhuma peça encontrada com esses filtros
          </h2>
          <p className="text-sm text-userama-ink-muted max-w-md mx-auto mb-6 leading-relaxed">
            Tente buscar por outro termo ou selecione outra categoria para visualizar mais opções da coleção.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
          >
            Ver todo o catálogo
          </button>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

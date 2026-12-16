import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage.tsx';
import { useCart } from '../hooks/useCart.ts';
import { useProductDetail } from '../hooks/useProducts.ts';
import type { ProductColor } from '../types/ecommerce.ts';
import { formatPrice } from '../utils/formatters.ts';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { product, loading, error, retry } = useProductDetail(id);
  const { addItem, openDrawer } = useCart();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) {
      return;
    }
    setSelectedImageIdx(0);
    setSelectedSize(product.sizes[0] ?? 'Único');
    setSelectedColor(
      product.colors[0] ?? { name: 'Padrão', hex: '#9A8B84' }
    );
    setQuantity(1);
    setAddedFeedback(false);
  }, [product]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-6 aspect-[3/4] rounded-xl bg-userama-surface/50" />
          <div className="lg:col-span-6 space-y-5 bg-userama-surface/50 rounded-xl p-8">
            <div className="h-4 w-28 bg-userama-bg-soft/50 rounded" />
            <div className="h-9 w-3/4 bg-userama-bg-soft/50 rounded" />
            <div className="h-6 w-32 bg-userama-bg-soft/50 rounded" />
            <div className="h-24 w-full bg-userama-bg-soft/40 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-userama-surface text-userama-ink rounded-xl p-10 text-center border border-userama-border">
          <h1 className="text-2xl font-bold mb-2">Peça não encontrada</h1>
          <p className="text-sm text-userama-ink-muted mb-6">
            {error || 'Não localizamos este item no catálogo atual.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md border border-userama-border text-sm font-semibold text-userama-ink hover:bg-userama-surface-alt transition-colors"
            >
              <RefreshCw size={16} aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
            >
              <span>Voltar ao catálogo</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeColor = selectedColor ??
    product.colors[0] ?? { name: 'Padrão', hex: '#9A8B84' };
  const activeImage = product.images[selectedImageIdx] ?? product.images[0];

  const handleAddToCart = () => {
    addItem(product, selectedSize || 'Único', activeColor, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <nav aria-label="Caminho de navegação" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-userama-ink">
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-1.5 min-h-[44px] hover:underline underline-offset-4"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Voltar ao catálogo</span>
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/catalogo?categoria=${product.category}`}
          className="hover:underline underline-offset-4"
        >
          {product.categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Galeria de imagens */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-xl bg-userama-surface border border-userama-border">
            <ProductImage
              src={activeImage}
              alt={`${product.name} — imagem ${selectedImageIdx + 1}`}
              priority
              className="w-full h-full object-cover object-center"
            />
          </div>

          {product.images.length > 1 && (
            <div
              className="grid grid-cols-4 gap-3"
              role="group"
              aria-label="Miniaturas da galeria do produto"
            >
              {product.images.map((imageUrl, idx) => (
                <button
                  key={`${imageUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`Visualizar foto ${idx + 1} de ${product.name}`}
                  aria-current={selectedImageIdx === idx ? 'true' : undefined}
                  className={`aspect-[3/4] overflow-hidden rounded-lg border-2 transition-all ${
                    selectedImageIdx === idx
                      ? 'border-userama-bg-dark ring-2 ring-userama-bg-dark/30'
                      : 'border-userama-border opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    src={imageUrl}
                    alt={`${product.name} — ângulo ${idx + 1}`}
                    className="w-full h-full object-cover object-center"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Módulo contíguo de compra */}
        <div className="lg:col-span-6 bg-userama-surface text-userama-ink rounded-xl border border-userama-border p-6 sm:p-10 space-y-7">
          <div className="space-y-2 pb-5 border-b border-userama-border">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-userama-ink-muted font-medium">
              <span>{product.categoryLabel}</span>
              {product.isNew && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Lançamento</span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-userama-ink leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-2xl font-bold tabular-nums text-userama-ink">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm tabular-nums line-through text-userama-ink-muted">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-userama-ink-muted leading-relaxed">
            {product.description}
          </p>

          {/* Seleção de cor */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-userama-ink">Cor</span>
              <span className="text-userama-ink-muted">{activeColor.name}</span>
            </div>
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Selecionar cor">
              {product.colors.map((color) => {
                const isSelected = activeColor.name === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`Cor ${color.name}`}
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 rounded-md border text-xs sm:text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-userama-bg-dark bg-userama-bg-dark text-userama-text'
                        : 'border-userama-border bg-white/80 text-userama-ink hover:bg-userama-surface-alt'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seleção de tamanho */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-userama-ink">Tamanho</span>
              <span className="text-xs text-userama-ink-muted">
                {product.stock > 0
                  ? `${product.stock} unidades disponíveis`
                  : 'Sob consulta'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Selecionar tamanho">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[48px] min-h-[44px] px-4 py-2 rounded-md border text-sm font-semibold transition-colors ${
                      isSelected
                        ? 'border-userama-bg-dark bg-userama-bg-dark text-userama-text'
                        : 'border-userama-border bg-white/80 text-userama-ink hover:bg-userama-surface-alt'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantidade + Botão Adicionar ao carrinho */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="inline-flex items-center justify-between border border-userama-border rounded-md bg-white/85 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuir quantidade"
                className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] text-userama-ink hover:bg-userama-surface-alt transition-colors"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <span
                className="w-10 text-center text-sm font-bold tabular-nums"
                aria-label={`Quantidade selecionada: ${quantity}`}
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Aumentar quantidade"
                className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] text-userama-ink hover:bg-userama-surface-alt transition-colors"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
            >
              {addedFeedback ? (
                <>
                  <Check size={18} aria-hidden="true" />
                  <span>Adicionado à sacola</span>
                </>
              ) : (
                <>
                  <ShoppingBag size={18} aria-hidden="true" />
                  <span>Adicionar ao carrinho</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            className="w-full inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-md border border-userama-border text-xs sm:text-sm font-semibold text-userama-ink hover:bg-userama-surface-alt transition-colors"
          >
            Abrir sacola e finalizar pelo WhatsApp
          </button>

          {/* Composição e cuidados */}
          <dl className="pt-5 border-t border-userama-border space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-userama-ink">Composição</dt>
              <dd className="text-userama-ink-muted mt-0.5">{product.composition}</dd>
            </div>
            <div>
              <dt className="font-semibold text-userama-ink">Cuidados</dt>
              <dd className="text-userama-ink-muted mt-0.5">{product.care}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

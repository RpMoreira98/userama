import { Link } from 'react-router-dom';
import type { Product } from '../types/ecommerce.ts';
import { formatPrice } from '../utils/formatters.ts';
import { ProductImage } from './ProductImage.tsx';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group flex flex-col bg-userama-surface text-userama-ink rounded-lg overflow-hidden border border-userama-border transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        to={`/produto/${product.slug}`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-userama-surface-alt"
      >
        <ProductImage
          src={product.images[0]}
          alt={`${product.name} — ${product.categoryLabel} USERAMA`}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-userama-ink-muted mb-1">
            <span className="uppercase tracking-[0.12em] font-medium">
              {product.categoryLabel}
            </span>
            {product.isNew && (
              <span className="font-medium text-userama-bg-deep">
                Novo
              </span>
            )}
          </div>

          <h3 className="text-base font-semibold leading-snug text-userama-ink">
            <Link
              to={`/produto/${product.slug}`}
              className="hover:underline underline-offset-4 decoration-userama-bg-deep/50"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="flex items-baseline justify-between gap-3 pt-2 border-t border-userama-border/70">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-bold tabular-nums text-userama-ink">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs tabular-nums line-through text-userama-ink-muted">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <Link
            to={`/produto/${product.slug}`}
            aria-label={`Ver detalhes de ${product.name}`}
            className="inline-flex items-center justify-center min-h-[44px] px-3 text-xs font-semibold text-userama-bg-deep hover:text-userama-ink transition-colors whitespace-nowrap shrink-0"
          >
            Ver peça
          </Link>
        </div>
      </div>
    </article>
  );
}

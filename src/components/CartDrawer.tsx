import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart.ts';
import {
  buildWhatsAppOrderUrl,
  formatPrice,
  isStoreWhatsAppConfigured,
} from '../utils/formatters.ts';
import { ProductImage } from './ProductImage.tsx';

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [street, setStreet] = useState('');
  const [addressNumber, setAddressNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const cleanName = customerName.trim();
  const cleanStreet = street.trim();
  const cleanNumber = addressNumber.trim();
  const cleanNeighborhood = neighborhood.trim();
  const cleanCity = city.trim();

  const fieldErrors = useMemo(
    () => ({
      name: cleanName.length < 2,
      street: cleanStreet.length < 2,
      number: cleanNumber.length < 1,
      neighborhood: cleanNeighborhood.length < 2,
      city: cleanCity.length < 2,
    }),
    [cleanName, cleanStreet, cleanNumber, cleanNeighborhood, cleanCity]
  );

  const missingLabels = useMemo(() => {
    const missing: string[] = [];
    if (fieldErrors.name) missing.push('nome');
    if (fieldErrors.street) missing.push('rua');
    if (fieldErrors.number) missing.push('número');
    if (fieldErrors.neighborhood) missing.push('bairro');
    if (fieldErrors.city) missing.push('cidade');
    return missing;
  }, [fieldErrors]);

  const isCheckoutFormValid = missingLabels.length === 0;

  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  useEffect(() => {
    if (items.length === 0) {
      setAttemptedSubmit(false);
      setValidationError(null);
    }
  }, [items.length]);

  useEffect(() => {
    if (!attemptedSubmit) {
      return;
    }
    if (isCheckoutFormValid) {
      setValidationError(null);
    } else {
      setValidationError(
        `Preencha os dados obrigatórios para entrega: ${missingLabels.join(', ')}.`
      );
    }
  }, [attemptedSubmit, isCheckoutFormValid, missingLabels]);

  if (!isDrawerOpen) {
    return null;
  }

  const formattedAddress = isCheckoutFormValid
    ? `${cleanStreet}, nº ${cleanNumber} — ${cleanNeighborhood}, ${cleanCity}`
    : '';

  const whatsappConfigured = isStoreWhatsAppConfigured();
  const whatsappUrl =
    items.length > 0 && whatsappConfigured && isCheckoutFormValid
      ? buildWhatsAppOrderUrl(items, subtotal, {
          name: cleanName,
          address: formattedAddress,
        })
      : '#';

  const handleEmptyCheckoutAttempt = () => {
    setValidationError(
      'Seu carrinho está vazio. Adicione pelo menos uma peça antes de finalizar pelo WhatsApp.'
    );
  };

  const handleCheckoutClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isCheckoutFormValid) {
      setAttemptedSubmit(false);
      setValidationError(null);
      return;
    }

    event.preventDefault();
    setAttemptedSubmit(true);
    setValidationError(
      `Preencha os dados obrigatórios para entrega: ${missingLabels.join(', ')}.`
    );

    const firstInvalidId = fieldErrors.name
      ? 'checkout-name'
      : fieldErrors.street
        ? 'checkout-street'
        : fieldErrors.number
          ? 'checkout-number'
          : fieldErrors.neighborhood
            ? 'checkout-neighborhood'
            : 'checkout-city';

    document.getElementById(firstInvalidId)?.focus();
  };

  const inputClassName = (hasError: boolean) =>
    `w-full min-h-[44px] px-3 py-2 text-sm rounded-md bg-white/80 border text-userama-ink placeholder:text-userama-ink-muted/70 transition-colors ${
      attemptedSubmit && hasError
        ? 'border-red-500 ring-1 ring-red-400/60'
        : 'border-userama-border'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div
        className="fixed inset-0 bg-userama-bg-dark/65 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-userama-surface text-userama-ink shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-userama-border">
          <div>
            <h2
              id="cart-drawer-title"
              className="text-lg font-bold text-userama-ink"
            >
              Sua Sacola
            </h2>
            <p className="text-xs text-userama-ink-muted tabular-nums">
              {totalItems} {totalItems === 1 ? 'peça selecionada' : 'peças selecionadas'}
            </p>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fechar sacola de compras"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md text-userama-ink hover:bg-userama-surface-alt transition-colors"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 px-4">
              <div className="w-14 h-14 rounded-full bg-userama-surface-alt flex items-center justify-center text-userama-bg-deep mb-4">
                <ShoppingBag size={24} aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-userama-ink mb-2">
                Sua sacola está vazia
              </h3>
              <p className="text-sm text-userama-ink-muted max-w-xs mb-6 leading-relaxed">
                Explore nossa coleção minimalista e escolha as peças que combinam com o seu estilo.
              </p>
              <Link
                to="/catalogo"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
              >
                Explorar catálogo
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <ul className="divide-y divide-userama-border">
                {items.map((item) => (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                    <div className="w-20 aspect-[3/4] shrink-0 overflow-hidden rounded bg-userama-surface-alt border border-userama-border">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-userama-ink leading-snug">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remover ${item.name} do carrinho`}
                            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 -mt-2 text-userama-ink-muted hover:text-userama-ink transition-colors shrink-0"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-userama-ink-muted mt-1">
                          <span>Tam: {item.size}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-userama-ink/25 inline-block"
                              style={{ backgroundColor: item.color.hex }}
                              aria-hidden="true"
                            />
                            {item.color.name}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-3">
                        <div className="inline-flex items-center border border-userama-border rounded-md bg-white/70">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label={`Diminuir quantidade de ${item.name}`}
                            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-userama-ink hover:bg-userama-surface-alt transition-colors"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span
                            className="w-8 text-center text-sm font-semibold tabular-nums text-userama-ink"
                            aria-label={`Quantidade: ${item.quantity}`}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label={`Aumentar quantidade de ${item.name}`}
                            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-userama-ink hover:bg-userama-surface-alt transition-colors"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-bold tabular-nums text-userama-ink">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-userama-border space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-userama-ink-muted">
                  Dados para entrega (obrigatório)
                </p>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-medium text-userama-ink mb-1"
                  >
                    Seu nome <span className="text-red-700" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    aria-required="true"
                    aria-invalid={attemptedSubmit && fieldErrors.name}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex.: Mariana Silva"
                    className={inputClassName(fieldErrors.name)}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="col-span-2">
                    <label
                      htmlFor="checkout-street"
                      className="block text-xs font-medium text-userama-ink mb-1"
                    >
                      Rua <span className="text-red-700" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="checkout-street"
                      type="text"
                      required
                      aria-required="true"
                      aria-invalid={attemptedSubmit && fieldErrors.street}
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Ex.: Rua das Flores"
                      className={inputClassName(fieldErrors.street)}
                    />
                  </div>

                  <div className="col-span-1">
                    <label
                      htmlFor="checkout-number"
                      className="block text-xs font-medium text-userama-ink mb-1"
                    >
                      Número <span className="text-red-700" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="checkout-number"
                      type="text"
                      required
                      aria-required="true"
                      aria-invalid={attemptedSubmit && fieldErrors.number}
                      value={addressNumber}
                      onChange={(e) => setAddressNumber(e.target.value)}
                      placeholder="Ex.: 120"
                      className={inputClassName(fieldErrors.number)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="checkout-neighborhood"
                      className="block text-xs font-medium text-userama-ink mb-1"
                    >
                      Bairro <span className="text-red-700" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="checkout-neighborhood"
                      type="text"
                      required
                      aria-required="true"
                      aria-invalid={attemptedSubmit && fieldErrors.neighborhood}
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex.: Centro"
                      className={inputClassName(fieldErrors.neighborhood)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-medium text-userama-ink mb-1"
                    >
                      Cidade <span className="text-red-700" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="checkout-city"
                      type="text"
                      required
                      aria-required="true"
                      aria-invalid={attemptedSubmit && fieldErrors.city}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ex.: Fortaleza"
                      className={inputClassName(fieldErrors.city)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-userama-border bg-userama-surface-alt/70 px-5 py-4 space-y-4">
          {!whatsappConfigured && (
            <p
              role="alert"
              className="text-xs font-medium text-amber-950 bg-amber-100 border border-amber-300 rounded-md px-3 py-2"
            >
              Canal de WhatsApp da loja em configuração (VITE_WHATSAPP_NUMBER ausente).
            </p>
          )}

          {validationError && (
            <p
              role="alert"
              className="text-xs font-medium text-red-900 bg-red-100 border border-red-300 rounded-md px-3 py-2"
            >
              {validationError}
            </p>
          )}

          <div className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between text-userama-ink-muted">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium">
                {formatPrice(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-base font-bold text-userama-ink pt-1">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
          </div>

          {items.length > 0 ? (
            <div className="space-y-2">
              {whatsappConfigured ? (
                <a
                  href={whatsappUrl}
                  target={isCheckoutFormValid ? '_blank' : undefined}
                  rel={isCheckoutFormValid ? 'noopener noreferrer' : undefined}
                  onClick={handleCheckoutClick}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>Finalizar compra pelo WhatsApp</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-md bg-userama-bg-soft text-userama-ink text-sm font-semibold opacity-75 cursor-not-allowed"
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>WhatsApp indisponível no momento</span>
                </button>
              )}

              <button
                type="button"
                onClick={clearCart}
                className="w-full inline-flex items-center justify-center min-h-[44px] px-4 py-2 text-xs font-medium text-userama-ink-muted hover:text-userama-ink transition-colors"
              >
                Limpar sacola
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleEmptyCheckoutAttempt}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-md bg-userama-bg-soft text-userama-ink text-sm font-semibold opacity-75 cursor-not-allowed"
            >
              <MessageCircle size={18} aria-hidden="true" />
              <span>Finalizar compra pelo WhatsApp</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

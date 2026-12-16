import {
  Check,
  ImagePlus,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ProductImage } from '../components/ProductImage.tsx';
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminStatus,
  fetchProducts,
  loginAdmin,
  setupAdminPassword,
  updateAdminProduct,
  uploadAdminImage,
} from '../services/api.ts';
import type {
  AdminAuthStatus,
  CategorySlug,
  Product,
  ProductColor,
  ProductFormPayload,
} from '../types/ecommerce.ts';
import { formatPrice } from '../utils/formatters.ts';

interface PriceDraft {
  price: string;
  originalPrice: string;
}

const DEFAULT_SIZES_BY_CATEGORY: Record<CategorySlug, string> = {
  roupas: 'PP, P, M, G, GG',
  sapatos: '34, 35, 36, 37, 38, 39',
};

const EMPTY_FORM: {
  id: string | null;
  name: string;
  category: CategorySlug;
  price: string;
  originalPrice: string;
  stock: string;
  description: string;
  composition: string;
  care: string;
  sizesInput: string;
  colorName: string;
  colorHex: string;
  images: string[];
  featured: boolean;
  isNew: boolean;
} = {
  id: null,
  name: '',
  category: 'roupas',
  price: '',
  originalPrice: '',
  stock: '10',
  description: '',
  composition: '',
  care: '',
  sizesInput: DEFAULT_SIZES_BY_CATEGORY.roupas,
  colorName: 'Taupe Natural',
  colorHex: '#9A8B84',
  images: [],
  featured: false,
  isNew: true,
};

export function AdminPage() {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategorySlug>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [priceDrafts, setPriceDrafts] = useState<Record<string, PriceDraft>>({});
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const status = await fetchAdminStatus();
      setAuthStatus(status);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Erro ao verificar acesso administrativo.'
      );
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const items = await fetchProducts({ sort: 'newest' });
      setProducts(items);
      const drafts: Record<string, PriceDraft> = {};
      for (const item of items) {
        drafts[item.id] = {
          price: item.price.toFixed(2).replace('.', ','),
          originalPrice: item.originalPrice
            ? item.originalPrice.toFixed(2).replace('.', ',')
            : '',
        };
      }
      setPriceDrafts(drafts);
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Erro ao carregar produtos.',
      });
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (token) {
      void loadProducts();
    }
  }, [token, loadProducts]);

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);

    if (authStatus?.requiresSetup) {
      if (passwordInput.trim().length < 6) {
        setAuthError('Escolha uma senha com pelo menos 6 caracteres.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('As senhas digitadas não coincidem.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const newToken = authStatus?.requiresSetup
        ? await setupAdminPassword(passwordInput)
        : await loginAdmin(passwordInput);
      setToken(newToken);
      setPasswordInput('');
      setConfirmPasswordInput('');
      await loadStatus();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Não foi possível autenticar.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setIsEditorOpen(false);
    setFeedback(null);
  };

  const parseDecimalInput = (raw: string): number | null => {
    const normalized = raw.trim().replace(/\./g, '').replace(',', '.');
    if (!normalized) {
      return null;
    }
    const num = Number(normalized);
    return Number.isFinite(num) ? num : NaN;
  };

  const handleSaveInlinePrice = async (product: Product) => {
    if (!token) {
      return;
    }
    const draft = priceDrafts[product.id];
    if (!draft) {
      return;
    }

    const parsedPrice = parseDecimalInput(draft.price);
    if (parsedPrice === null || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFeedback({
        type: 'error',
        message: `Informe um valor válido maior que zero para "${product.name}".`,
      });
      return;
    }

    const parsedOrig = parseDecimalInput(draft.originalPrice);
    if (draft.originalPrice.trim() && (parsedOrig === null || Number.isNaN(parsedOrig) || parsedOrig <= 0)) {
      setFeedback({
        type: 'error',
        message: `Valor promocional anterior inválido para "${product.name}".`,
      });
      return;
    }

    setSavingPriceId(product.id);
    setFeedback(null);
    try {
      await updateAdminProduct(token, product.id, {
        price: parsedPrice,
        originalPrice: parsedOrig ?? 0,
      });
      await loadProducts();
      setFeedback({
        type: 'success',
        message: `Valor de "${product.name}" atualizado para ${formatPrice(parsedPrice)}.`,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erro ao atualizar valor.';
      if (message.includes('Sessão') || message.includes('Autenticação')) {
        setToken(null);
      }
      setFeedback({ type: 'error', message });
    } finally {
      setSavingPriceId(null);
    }
  };

  const openCreateEditor = () => {
    setFormState(EMPTY_FORM);
    setImageUrlInput('');
    setIsEditorOpen(true);
    setFeedback(null);
  };

  const openEditEditor = (product: Product) => {
    const firstColor = product.colors[0] ?? {
      name: 'Taupe Natural',
      hex: '#9A8B84',
    };
    setFormState({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price.toFixed(2).replace('.', ','),
      originalPrice: product.originalPrice
        ? product.originalPrice.toFixed(2).replace('.', ',')
        : '',
      stock: String(product.stock),
      description: product.description,
      composition: product.composition,
      care: product.care,
      sizesInput: product.sizes.join(', '),
      colorName: firstColor.name,
      colorHex: firstColor.hex,
      images: [...product.images],
      featured: product.featured,
      isNew: product.isNew,
    });
    setImageUrlInput('');
    setIsEditorOpen(true);
    setFeedback(null);
  };

  const handleCategoryInForm = (nextCategory: CategorySlug) => {
    setFormState((prev) => {
      const isDefaultOther =
        prev.sizesInput === DEFAULT_SIZES_BY_CATEGORY.roupas ||
        prev.sizesInput === DEFAULT_SIZES_BY_CATEGORY.sapatos;
      return {
        ...prev,
        category: nextCategory,
        sizesInput:
          !prev.id && isDefaultOther
            ? DEFAULT_SIZES_BY_CATEGORY[nextCategory]
            : prev.sizesInput,
      };
    });
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !token) {
      return;
    }
    setUploadingImage(true);
    setFeedback(null);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadAdminImage(token, file);
        uploadedUrls.push(url);
      }
      setFormState((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
      setFeedback({
        type: 'success',
        message: `${uploadedUrls.length} ${uploadedUrls.length === 1 ? 'foto enviada' : 'fotos enviadas'} com sucesso.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Erro ao enviar foto.',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) {
      return;
    }
    const isAllowed =
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('/uploads/') ||
      trimmed.startsWith('/src/assets/');

    if (!isAllowed) {
      setFeedback({
        type: 'error',
        message: 'Informe uma URL válida iniciando com https://, http:// ou /uploads/.',
      });
      return;
    }

    setFormState((prev) => ({
      ...prev,
      images: [...prev.images, trimmed],
    }));
    setImageUrlInput('');
  };

  const handleMakeCoverImage = (index: number) => {
    setFormState((prev) => {
      const next = [...prev.images];
      const [chosen] = next.splice(index, 1);
      if (!chosen) {
        return prev;
      }
      return { ...prev, images: [chosen, ...next] };
    });
  };

  const handleRemoveImage = (index: number) => {
    setFormState((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveProduct = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) {
      return;
    }

    const parsedPrice = parseDecimalInput(formState.price);
    if (parsedPrice === null || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFeedback({
        type: 'error',
        message: 'Informe um preço válido maior que zero.',
      });
      return;
    }

    const parsedOrig = parseDecimalInput(formState.originalPrice);
    if (formState.images.length === 0) {
      setFeedback({
        type: 'error',
        message: 'Adicione pelo menos uma foto para o produto.',
      });
      return;
    }

    const sizes = formState.sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const colors: ProductColor[] = [
      {
        name: formState.colorName.trim() || 'Taupe Natural',
        hex: /^#[0-9a-fA-F]{3,8}$/.test(formState.colorHex.trim())
          ? formState.colorHex.trim()
          : '#9A8B84',
      },
    ];

    const payload: ProductFormPayload = {
      name: formState.name.trim(),
      category: formState.category,
      price: parsedPrice,
      ...(parsedOrig && parsedOrig > parsedPrice
        ? { originalPrice: parsedOrig }
        : { originalPrice: 0 }),
      description: formState.description.trim(),
      composition: formState.composition.trim(),
      care: formState.care.trim(),
      images: formState.images,
      sizes,
      colors,
      featured: formState.featured,
      isNew: formState.isNew,
      stock: Math.max(0, Number(formState.stock) || 0),
    };

    setSavingProduct(true);
    setFeedback(null);
    try {
      if (formState.id) {
        await updateAdminProduct(token, formState.id, payload);
        setFeedback({
          type: 'success',
          message: `"${payload.name}" atualizado com sucesso.`,
        });
      } else {
        await createAdminProduct(token, payload);
        setFeedback({
          type: 'success',
          message: `"${payload.name}" cadastrado na loja.`,
        });
      }
      setIsEditorOpen(false);
      await loadProducts();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Erro ao salvar produto.',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!token) {
      return;
    }
    setDeletingId(product.id);
    setFeedback(null);
    try {
      await deleteAdminProduct(token, product.id);
      setConfirmDeleteId(null);
      await loadProducts();
      setFeedback({
        type: 'success',
        message: `"${product.name}" removido do catálogo.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Erro ao excluir peça.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const term = searchQuery.trim().toLowerCase();
        return item.name.toLowerCase().includes(term);
      }
      return true;
    });
  }, [products, categoryFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      total: products.length,
      roupas: products.filter((p) => p.category === 'roupas').length,
      sapatos: products.filter((p) => p.category === 'sapatos').length,
    }),
    [products]
  );

  if (statusLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-userama-surface text-userama-ink rounded-xl p-8 text-center border border-userama-border">
          <p className="text-sm font-medium">Carregando painel administrativo...</p>
        </div>
      </div>
    );
  }

  if (!token) {
    const isSetup = Boolean(authStatus?.requiresSetup);
    return (
      <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
        <div className="bg-userama-surface text-userama-ink rounded-xl p-6 sm:p-8 border border-userama-border shadow-lg space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-userama-bg-dark text-userama-text">
              <KeyRound size={20} aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              {isSetup ? 'Configurar acesso administrativo' : 'Área do Administrador'}
            </h1>
            <p className="text-sm text-userama-ink-muted leading-relaxed">
              {isSetup
                ? 'Defina a senha inicial da loja para gerenciar fotos de roupas e sapatos e atualizar os valores do catálogo.'
                : 'Entre com a senha da loja para cadastrar fotos de roupas e sapatos e editar valores.'}
            </p>
          </div>

          {authError && (
            <p
              role="alert"
              className="text-xs font-medium text-red-900 bg-red-100 border border-red-300 rounded-md px-3 py-2"
            >
              {authError}
            </p>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
              >
                {isSetup ? 'Nova senha (mín. 6 caracteres)' : 'Senha do administrador'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={isSetup ? 6 : 1}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md bg-white/90 border border-userama-border text-sm text-userama-ink"
              />
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                >
                  Confirmar senha
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Repita a senha"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-md bg-white/90 border border-userama-border text-sm text-userama-ink"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors disabled:opacity-60"
            >
              {authSubmitting
                ? 'Validando...'
                : isSetup
                  ? 'Salvar senha e entrar'
                  : 'Entrar no painel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <header className="bg-userama-bg-deep text-userama-text rounded-xl p-6 sm:p-8 border border-userama-bg-soft/25 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-userama-text-strong/80">
            Painel da Loja
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Administração USERAMA
          </h1>
          <p className="text-sm text-userama-text-strong/85">
            Adicione fotos de roupas e sapatos, cadastre novas peças e atualize preços em tempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={openCreateEditor}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-userama-surface text-userama-ink text-sm font-semibold hover:bg-userama-text transition-colors whitespace-nowrap"
          >
            <Plus size={18} aria-hidden="true" />
            <span>Adicionar peça</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-md border border-userama-text/35 text-userama-text text-sm font-medium hover:bg-userama-bg-dark/60 transition-colors whitespace-nowrap"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {/* Resumo por categoria */}
      <section aria-label="Resumo do catálogo" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-userama-surface text-userama-ink rounded-lg p-5 border border-userama-border">
          <p className="text-xs uppercase tracking-[0.12em] text-userama-ink-muted font-medium">
            Total no catálogo
          </p>
          <p className="text-2xl font-bold tabular-nums mt-1">{counts.total}</p>
        </div>
        <div className="bg-userama-surface text-userama-ink rounded-lg p-5 border border-userama-border">
          <p className="text-xs uppercase tracking-[0.12em] text-userama-ink-muted font-medium">
            Roupas
          </p>
          <p className="text-2xl font-bold tabular-nums mt-1">{counts.roupas}</p>
        </div>
        <div className="bg-userama-surface text-userama-ink rounded-lg p-5 border border-userama-border">
          <p className="text-xs uppercase tracking-[0.12em] text-userama-ink-muted font-medium">
            Sapatos
          </p>
          <p className="text-2xl font-bold tabular-nums mt-1">{counts.sapatos}</p>
        </div>
      </section>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-lg px-4 py-3 text-sm font-medium flex items-center justify-between gap-4 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
              : 'bg-red-100 text-red-950 border-red-300'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Fechar mensagem"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Formulário de criação / edição */}
      {isEditorOpen && (
        <section
          aria-labelledby="editor-heading"
          className="bg-userama-surface text-userama-ink rounded-xl p-6 sm:p-8 border border-userama-border space-y-6"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-userama-border">
            <h2 id="editor-heading" className="text-xl font-bold">
              {formState.id ? 'Editar peça e fotos' : 'Cadastrar nova peça'}
            </h2>
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              aria-label="Fechar editor"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md hover:bg-userama-surface-alt"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSaveProduct} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6">
                <label
                  htmlFor="prod-name"
                  className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                >
                  Nome do produto *
                </label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Ex.: Vestido Midi Seda ou Scarpin Suede"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm"
                />
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="prod-category"
                  className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                >
                  Categoria *
                </label>
                <select
                  id="prod-category"
                  value={formState.category}
                  onChange={(e) =>
                    handleCategoryInForm(e.target.value as CategorySlug)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm font-medium"
                >
                  <option value="roupas">Roupas</option>
                  <option value="sapatos">Sapatos</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="prod-stock"
                  className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                >
                  Estoque
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min={0}
                  value={formState.stock}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, stock: e.target.value }))
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm tabular-nums"
                />
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="prod-price"
                  className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                >
                  Valor atual (R$) *
                </label>
                <input
                  id="prod-price"
                  type="text"
                  required
                  value={formState.price}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, price: e.target.value }))
                  }
                  placeholder="389,90"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm tabular-nums"
                />
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="prod-orig-price"
                  className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                >
                  Valor antigo (opcional)
                </label>
                <input
                  id="prod-orig-price"
                  type="text"
                  value={formState.originalPrice}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      originalPrice: e.target.value,
                    }))
                  }
                  placeholder="449,90"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm tabular-nums"
                />
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="prod-sizes"
                  className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                >
                  Tamanhos (separados por vírgula)
                </label>
                <input
                  id="prod-sizes"
                  type="text"
                  value={formState.sizesInput}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, sizesInput: e.target.value }))
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm"
                />
              </div>

              <div className="md:col-span-3 flex gap-2 items-end">
                <div className="flex-1">
                  <label
                    htmlFor="prod-color-name"
                    className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
                  >
                    Cor principal
                  </label>
                  <input
                    id="prod-color-name"
                    type="text"
                    value={formState.colorName}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, colorName: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-md bg-white/90 border border-userama-border text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="prod-color-hex" className="sr-only">
                    Seletor de cor
                  </label>
                  <input
                    id="prod-color-hex"
                    type="color"
                    value={formState.colorHex}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, colorHex: e.target.value }))
                    }
                    className="w-11 h-[44px] p-1 rounded-md bg-white border border-userama-border cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-desc"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-userama-ink-muted mb-1.5"
              >
                Descrição da peça
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                value={formState.description}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Descreva o caimento, material e ocasião de uso..."
                className="w-full px-3.5 py-2.5 rounded-md bg-white/90 border border-userama-border text-sm"
              />
            </div>

            {/* Gerenciador de fotos */}
            <div className="space-y-3 pt-2 border-t border-userama-border">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-userama-ink">
                    Fotos do produto *
                  </h3>
                  <p className="text-xs text-userama-ink-muted">
                    Envie fotos do seu aparelho (JPG, PNG ou WebP até 5 MB) ou adicione uma URL.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-md bg-userama-bg-dark text-userama-text text-xs sm:text-sm font-semibold hover:bg-userama-bg-deep transition-colors cursor-pointer">
                  <Upload size={16} aria-hidden="true" />
                  <span>{uploadingImage ? 'Enviando foto...' : 'Enviar foto do aparelho'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingImage}
                    onChange={(e) => {
                      void handleFileUpload(e.target.files);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Ou cole o link da foto (https://... ou /uploads/...)"
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md border border-userama-border bg-white/80 text-xs sm:text-sm font-semibold hover:bg-userama-surface-alt"
                >
                  <ImagePlus size={16} aria-hidden="true" />
                  <span>Adicionar URL</span>
                </button>
              </div>

              {formState.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
                  {formState.images.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="rounded-lg overflow-hidden border border-userama-border bg-white flex flex-col"
                    >
                      <div className="aspect-[3/4] relative bg-userama-surface-alt">
                        <ProductImage
                          src={imgUrl}
                          alt={`Prévia da foto ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-1.5 flex items-center justify-between gap-1 text-[11px]">
                        {idx === 0 ? (
                          <span className="font-semibold text-userama-bg-deep px-1">
                            Capa
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMakeCoverImage(idx)}
                            className="px-1.5 py-1 font-medium text-userama-ink hover:underline"
                          >
                            Usar capa
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label={`Remover foto ${idx + 1}`}
                          className="p-1 text-red-700 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={formState.featured}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, featured: e.target.checked }))
                  }
                  className="w-4 h-4 accent-userama-bg-dark"
                />
                <span>Destacar na página inicial</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={formState.isNew}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, isNew: e.target.checked }))
                  }
                  className="w-4 h-4 accent-userama-bg-dark"
                />
                <span>Marcar como novidade</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-userama-border">
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-md border border-userama-border text-sm font-semibold hover:bg-userama-surface-alt"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors disabled:opacity-60"
              >
                <Check size={17} aria-hidden="true" />
                <span>{savingProduct ? 'Salvando...' : 'Salvar produto'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Lista de produtos e edição rápida de valores */}
      <section
        aria-labelledby="catalog-manage-heading"
        className="bg-userama-surface text-userama-ink rounded-xl border border-userama-border overflow-hidden"
      >
        <div className="p-5 sm:p-6 border-b border-userama-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 id="catalog-manage-heading" className="text-lg font-bold">
              Roupas e Sapatos cadastrados
            </h2>
            <p className="text-xs text-userama-ink-muted">
              Altere o valor diretamente na tabela ou clique em Editar para gerenciar fotos e detalhes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar peça..."
              aria-label="Buscar peça no painel administrativo"
              className="min-h-[44px] px-3.5 py-2 rounded-md bg-white/90 border border-userama-border text-sm"
            />
            {(['all', 'roupas', 'sapatos'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[44px] px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'bg-userama-bg-dark text-userama-text'
                    : 'bg-userama-surface-alt text-userama-ink hover:bg-userama-border'
                }`}
              >
                {cat === 'all' ? 'Todos' : cat === 'roupas' ? 'Roupas' : 'Sapatos'}
              </button>
            ))}
          </div>
        </div>

        {productsLoading ? (
          <div className="p-8 text-center text-sm text-userama-ink-muted">
            Carregando produtos...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-sm text-userama-ink-muted">
            Nenhum item encontrado nesta visualização.
          </div>
        ) : (
          <div className="divide-y divide-userama-border">
            {filteredProducts.map((product) => {
              const draft = priceDrafts[product.id] ?? {
                price: product.price.toFixed(2).replace('.', ','),
                originalPrice: '',
              };

              return (
                <div
                  key={product.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="w-16 aspect-[3/4] rounded-md overflow-hidden border border-userama-border bg-userama-surface-alt shrink-0">
                      <ProductImage
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-userama-ink-muted">
                        <span className="uppercase tracking-[0.1em] font-semibold">
                          {product.categoryLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{product.images.length} {product.images.length === 1 ? 'foto' : 'fotos'}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-userama-ink truncate">
                        {product.name}
                      </h3>
                      <p className="text-xs text-userama-ink-muted tabular-nums">
                        Atual: {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>

                  {/* Edição rápida de preço */}
                  <div className="flex flex-wrap items-end gap-2.5">
                    <div>
                      <label
                        htmlFor={`price-${product.id}`}
                        className="block text-[11px] font-semibold text-userama-ink-muted mb-1"
                      >
                        Valor (R$)
                      </label>
                      <input
                        id={`price-${product.id}`}
                        type="text"
                        value={draft.price}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [product.id]: {
                              ...draft,
                              price: e.target.value,
                            },
                          }))
                        }
                        className="w-28 min-h-[44px] px-3 py-2 rounded-md bg-white border border-userama-border text-sm font-semibold tabular-nums"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`orig-${product.id}`}
                        className="block text-[11px] font-semibold text-userama-ink-muted mb-1"
                      >
                        De (opcional)
                      </label>
                      <input
                        id={`orig-${product.id}`}
                        type="text"
                        value={draft.originalPrice}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [product.id]: {
                              ...draft,
                              originalPrice: e.target.value,
                            },
                          }))
                        }
                        placeholder="—"
                        className="w-28 min-h-[44px] px-3 py-2 rounded-md bg-white border border-userama-border text-sm tabular-nums"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={savingPriceId === product.id}
                      onClick={() => handleSaveInlinePrice(product)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-userama-bg-dark text-userama-text text-xs font-semibold hover:bg-userama-bg-deep transition-colors whitespace-nowrap disabled:opacity-60"
                    >
                      <Save size={15} aria-hidden="true" />
                      <span>
                        {savingPriceId === product.id ? 'Salvando...' : 'Salvar valor'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditEditor(product)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-md border border-userama-border bg-white/80 text-xs font-semibold hover:bg-userama-surface-alt whitespace-nowrap"
                    >
                      <Pencil size={15} aria-hidden="true" />
                      <span>Fotos / Editar</span>
                    </button>

                    {confirmDeleteId === product.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === product.id}
                          onClick={() => handleDeleteProduct(product)}
                          className="min-h-[44px] px-3 py-2 rounded-md bg-red-700 text-white text-xs font-semibold hover:bg-red-800"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[44px] px-3 py-2 rounded-md border border-userama-border text-xs font-medium"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        aria-label={`Excluir ${product.name}`}
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md border border-userama-border text-red-800 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { APP_ROOT } from '../lib/appRoot.ts';
import { ValidationError } from '../lib/errors.ts';
import { IMAGES_BUCKET, SUPABASE_URL, supabase } from '../lib/supabase.ts';
import type {
  Category,
  CategorySlug,
  CreateProductInput,
  Product,
  ProductColor,
  ProductQueryFilters,
  UpdateProductInput,
} from '../types/product.types.ts';

const DATA_DIR = path.resolve(APP_ROOT, 'src', 'server', 'data');

const CATEGORY_LABELS: Record<CategorySlug, string> = {
  roupas: 'Roupas',
  sapatos: 'Sapatos',
};

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  price: number | string;
  original_price: number | string | null;
  description: string;
  composition: string;
  care: string;
  images: string[];
  sizes: string[];
  colors: ProductColor[];
  featured: boolean;
  is_new: boolean;
  stock: number;
  created_at: string;
}

export function isValidCategorySlug(value: string): value is CategorySlug {
  return value === 'roupas' || value === 'sapatos';
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed.startsWith('/src/assets/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function toSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function sanitizeColors(colors: ProductColor[] | undefined): ProductColor[] {
  if (!Array.isArray(colors) || colors.length === 0) {
    return [{ name: 'Taupe Natural', hex: '#9A8B84' }];
  }
  const valid = colors
    .filter(
      (c) =>
        typeof c?.name === 'string' &&
        c.name.trim().length > 0 &&
        typeof c?.hex === 'string' &&
        /^#[0-9a-fA-F]{3,8}$/.test(c.hex.trim())
    )
    .map((c) => ({ name: c.name.trim(), hex: c.hex.trim() }));
  return valid.length > 0 ? valid : [{ name: 'Taupe Natural', hex: '#9A8B84' }];
}

function sanitizeSizes(
  sizes: string[] | undefined,
  category: CategorySlug
): string[] {
  if (!Array.isArray(sizes)) {
    return category === 'sapatos' ? ['35', '36', '37', '38', '39'] : ['P', 'M', 'G'];
  }
  const clean = sizes.map((s) => s.trim()).filter(Boolean);
  if (clean.length > 0) {
    return clean;
  }
  return category === 'sapatos' ? ['35', '36', '37', '38', '39'] : ['P', 'M', 'G'];
}

export function rowToProduct(row: ProductRow): Product {
  const category: CategorySlug = isValidCategorySlug(row.category)
    ? row.category
    : 'roupas';
  const price = Number(row.price);
  const rawOriginal =
    row.original_price !== null && row.original_price !== undefined
      ? Number(row.original_price)
      : undefined;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category,
    categoryLabel: CATEGORY_LABELS[category],
    price: Number(price.toFixed(2)),
    ...(rawOriginal !== undefined && Number.isFinite(rawOriginal) && rawOriginal > price
      ? { originalPrice: Number(rawOriginal.toFixed(2)) }
      : {}),
    description: row.description ?? '',
    composition: row.composition ?? '',
    care: row.care ?? '',
    images: Array.isArray(row.images) ? row.images : [],
    sizes: sanitizeSizes(
      Array.isArray(row.sizes) ? row.sizes : undefined,
      category
    ),
    colors: sanitizeColors(
      Array.isArray(row.colors) ? row.colors : undefined
    ),
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    stock:
      typeof row.stock === 'number' && Number.isFinite(row.stock)
        ? Math.max(0, Math.floor(row.stock))
        : 0,
    createdAt: row.created_at,
  };
}

export function productToRow(product: Product): ProductRow {
  const price = Number(product.price.toFixed(2));
  const originalPrice =
    product.originalPrice !== undefined && product.originalPrice > price
      ? Number(product.originalPrice.toFixed(2))
      : null;

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    price,
    original_price: originalPrice,
    description: product.description,
    composition: product.composition,
    care: product.care,
    images: product.images,
    sizes: product.sizes,
    colors: product.colors,
    featured: Boolean(product.featured),
    is_new: Boolean(product.isNew),
    stock: Math.max(0, Math.floor(product.stock)),
    created_at: product.createdAt || new Date().toISOString(),
  };
}

function extractOwnedStoragePath(url: string): string | null {
  const publicPrefix = `${SUPABASE_URL}/storage/v1/object/public/${IMAGES_BUCKET}/`;
  if (!url.startsWith(publicPrefix)) {
    return null;
  }
  try {
    const rawPath = decodeURIComponent(url.slice(publicPrefix.length)).trim();
    if (!rawPath || rawPath.startsWith('/') || rawPath.includes('..')) {
      return null;
    }
    return rawPath;
  } catch {
    return null;
  }
}

export class ProductService {
  private resolveDataPath(filename: string): string {
    const filePath = path.resolve(DATA_DIR, filename);
    if (!filePath.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Caminho de dados inválido.');
    }
    return filePath;
  }

  private async removeOwnedImagesBestEffort(urls: string[]): Promise<void> {
    const uniqueUrls = Array.from(new Set(urls));
    const pathsToDelete: string[] = [];

    for (const url of uniqueUrls) {
      const storagePath = extractOwnedStoragePath(url);
      if (!storagePath) {
        continue;
      }

      try {
        const { data: stillUsed } = await supabase
          .from('products')
          .select('id')
          .contains('images', [url])
          .limit(1);

        if (stillUsed && stillUsed.length > 0) {
          continue;
        }
      } catch {
        // Prossegue com a remoção best-effort caso a consulta auxiliar falhe
      }

      pathsToDelete.push(storagePath);
    }

    if (pathsToDelete.length === 0) {
      return;
    }

    try {
      const { error } = await supabase.storage
        .from(IMAGES_BUCKET)
        .remove(pathsToDelete);
      if (error) {
        console.warn('[Storage Cleanup] Falha ao remover fotos antigas:', error.message);
      }
    } catch (err) {
      console.warn('[Storage Cleanup] Erro inesperado ao limpar fotos:', err);
    }
  }

  public async getCategories(): Promise<Category[]> {
    const filePath = this.resolveDataPath('categories.json');
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as Category[];
  }

  public async getProducts(filters: ProductQueryFilters = {}): Promise<Product[]> {
    let query = supabase.from('products').select('*');

    if (filters.category && filters.category !== 'all') {
      const normalizedCategory = filters.category.trim().toLowerCase();
      query = query.eq('category', normalizedCategory);
    }

    if (typeof filters.featured === 'boolean') {
      query = query.eq('featured', filters.featured);
    }

    if (filters.search && filters.search.trim().length > 0) {
      const sanitizedTerm = filters.search
        .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (sanitizedTerm.length === 0) {
        return [];
      }

      const pattern = `%${sanitizedTerm}%`;
      query = query.or(
        `name.ilike.${pattern},description.ilike.${pattern},category.ilike.${pattern}`
      );
    }

    switch (filters.sort) {
      case 'price-asc':
        query = query.order('price', { ascending: true });
        break;
      case 'price-desc':
        query = query.order('price', { ascending: false });
        break;
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Erro ao listar produtos: ${error.message}`);
    }

    return ((data ?? []) as ProductRow[]).map(rowToProduct);
  }

  public async getProductById(idOrSlug: string): Promise<Product | null> {
    const normalized = idOrSlug.trim().toLowerCase();
    if (!normalized || !/^[a-z0-9_-]+$/.test(normalized)) {
      return null;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .or(`id.eq.${normalized},slug.eq.${normalized}`)
      .limit(1);

    if (error) {
      throw new Error(`Erro ao consultar produto: ${error.message}`);
    }

    const row = (data as ProductRow[] | null)?.[0];
    return row ? rowToProduct(row) : null;
  }

  public async createProduct(input: CreateProductInput): Promise<Product> {
    const name = input.name?.trim();
    if (!name || name.length < 2) {
      throw new ValidationError('Informe um nome válido para o produto.');
    }

    if (!isValidCategorySlug(input.category)) {
      throw new ValidationError('Categoria inválida. Use "roupas" ou "sapatos".');
    }

    const price = Number(input.price);
    if (!Number.isFinite(price) || price <= 0) {
      throw new ValidationError('Informe um preço válido maior que zero.');
    }

    const originalPrice =
      input.originalPrice !== undefined && input.originalPrice !== null
        ? Number(input.originalPrice)
        : undefined;
    if (
      originalPrice !== undefined &&
      (!Number.isFinite(originalPrice) || originalPrice <= 0)
    ) {
      throw new ValidationError('Preço anterior inválido.');
    }

    const safeImages = (input.images ?? [])
      .map((img) => img.trim())
      .filter(isSafeImageUrl);
    if (safeImages.length === 0) {
      throw new ValidationError('Adicione ao menos uma foto válida para o produto.');
    }

    const baseSlug = toSlug(name) || `peca-${Date.now()}`;
    const { data: existingSlugRows, error: slugCheckError } = await supabase
      .from('products')
      .select('slug')
      .eq('slug', baseSlug)
      .limit(1);

    if (slugCheckError) {
      throw new Error(`Erro ao verificar slug do produto: ${slugCheckError.message}`);
    }

    const uniqueSlug =
      existingSlugRows && existingSlugRows.length > 0
        ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
        : baseSlug;

    const normalizedPrice = Number(price.toFixed(2));
    const normalizedOriginalPrice =
      originalPrice !== undefined && originalPrice > normalizedPrice
        ? Number(originalPrice.toFixed(2))
        : undefined;

    const candidateProduct: Product = {
      id: `usr-${crypto.randomBytes(3).toString('hex')}`,
      slug: uniqueSlug,
      name,
      category: input.category,
      categoryLabel: CATEGORY_LABELS[input.category],
      price: normalizedPrice,
      ...(normalizedOriginalPrice !== undefined
        ? { originalPrice: normalizedOriginalPrice }
        : {}),
      description:
        input.description?.trim() ||
        'Peça selecionada da coleção USERAMA com acabamento refinado.',
      composition:
        input.composition?.trim() || 'Consulte a etiqueta interna da peça.',
      care:
        input.care?.trim() || 'Seguir recomendações da etiqueta de conservação.',
      images: safeImages,
      sizes: sanitizeSizes(input.sizes, input.category),
      colors: sanitizeColors(input.colors),
      featured: Boolean(input.featured),
      isNew: input.isNew !== undefined ? Boolean(input.isNew) : true,
      stock:
        typeof input.stock === 'number' &&
        Number.isFinite(input.stock) &&
        input.stock >= 0
          ? Math.floor(input.stock)
          : 10,
      createdAt: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('products')
      .insert(productToRow(candidateProduct))
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new ValidationError(
          'Já existe um produto cadastrado com este identificador. Tente salvar novamente.'
        );
      }
      throw new Error(`Erro ao criar produto: ${error.message}`);
    }

    return rowToProduct(data as ProductRow);
  }

  public async updateProduct(
    idOrSlug: string,
    patch: UpdateProductInput
  ): Promise<Product | null> {
    const current = await this.getProductById(idOrSlug);
    if (!current) {
      return null;
    }

    const nextCategory = patch.category ?? current.category;
    if (!isValidCategorySlug(nextCategory)) {
      throw new ValidationError('Categoria inválida. Use "roupas" ou "sapatos".');
    }

    let nextPrice = current.price;
    if (patch.price !== undefined) {
      const parsed = Number(patch.price);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new ValidationError('Informe um preço válido maior que zero.');
      }
      nextPrice = Number(parsed.toFixed(2));
    }

    let nextOriginalPrice = current.originalPrice;
    if (patch.originalPrice !== undefined) {
      if (patch.originalPrice === null || Number(patch.originalPrice) <= 0) {
        nextOriginalPrice = undefined;
      } else {
        const parsedOrig = Number(patch.originalPrice);
        if (!Number.isFinite(parsedOrig)) {
          throw new ValidationError('Preço anterior inválido.');
        }
        nextOriginalPrice =
          parsedOrig > nextPrice ? Number(parsedOrig.toFixed(2)) : undefined;
      }
    } else if (nextOriginalPrice !== undefined && nextOriginalPrice <= nextPrice) {
      nextOriginalPrice = undefined;
    }

    let nextImages = current.images;
    if (patch.images !== undefined) {
      const safe = patch.images.map((img) => img.trim()).filter(isSafeImageUrl);
      if (safe.length === 0) {
        throw new ValidationError('O produto deve manter ao menos uma foto válida.');
      }
      nextImages = safe;
    }

    const updated: Product = {
      ...current,
      name: patch.name?.trim() ? patch.name.trim() : current.name,
      category: nextCategory,
      categoryLabel: CATEGORY_LABELS[nextCategory],
      price: nextPrice,
      originalPrice: nextOriginalPrice,
      description:
        patch.description !== undefined
          ? patch.description.trim()
          : current.description,
      composition:
        patch.composition !== undefined
          ? patch.composition.trim()
          : current.composition,
      care: patch.care !== undefined ? patch.care.trim() : current.care,
      images: nextImages,
      sizes:
        patch.sizes !== undefined
          ? sanitizeSizes(patch.sizes, nextCategory)
          : current.sizes,
      colors:
        patch.colors !== undefined
          ? sanitizeColors(patch.colors)
          : current.colors,
      featured:
        patch.featured !== undefined ? Boolean(patch.featured) : current.featured,
      isNew: patch.isNew !== undefined ? Boolean(patch.isNew) : current.isNew,
      stock:
        patch.stock !== undefined && Number.isFinite(Number(patch.stock))
          ? Math.max(0, Math.floor(Number(patch.stock)))
          : current.stock,
    };

    if (!updated.originalPrice) {
      delete updated.originalPrice;
    }

    const { data, error } = await supabase
      .from('products')
      .update(productToRow(updated))
      .eq('id', current.id)
      .select('*')
      .single();

    if (error) {
      throw new Error(`Erro ao atualizar produto: ${error.message}`);
    }

    const removedImages = current.images.filter(
      (oldUrl) => !nextImages.includes(oldUrl)
    );
    if (removedImages.length > 0) {
      await this.removeOwnedImagesBestEffort(removedImages);
    }

    return rowToProduct(data as ProductRow);
  }

  public async deleteProduct(idOrSlug: string): Promise<boolean> {
    const current = await this.getProductById(idOrSlug);
    if (!current) {
      return false;
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', current.id);

    if (error) {
      throw new Error(`Erro ao excluir produto: ${error.message}`);
    }

    if (current.images.length > 0) {
      await this.removeOwnedImagesBestEffort(current.images);
    }

    return true;
  }
}

export const productService = new ProductService();

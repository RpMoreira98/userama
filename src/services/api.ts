import type {
  AdminAuthStatus,
  ApiItemResponse,
  ApiListResponse,
  Category,
  Product,
  ProductFormPayload,
  SortOrder,
} from '../types/ecommerce.ts';

export interface FetchProductsParams {
  category?: string;
  search?: string;
  sort?: SortOrder;
  featured?: boolean;
}

const COMPRESS_THRESHOLD_BYTES = 2 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1800;
const RESIZABLE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Falha ao ler arquivo de imagem.'));
      }
    };
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.readAsDataURL(file);
  });
}

async function prepareImageForUpload(
  file: File
): Promise<{ dataUrl: string; mimeType: string; filename: string }> {
  if (!RESIZABLE_MIMES.has(file.type) || file.size <= COMPRESS_THRESHOLD_BYTES) {
    return {
      dataUrl: await readFileAsDataUrl(file),
      mimeType: file.type,
      filename: file.name,
    };
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return {
        dataUrl: await readFileAsDataUrl(file),
        mimeType: file.type,
        filename: file.name,
      };
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const targetMime = file.type === 'image/png' ? 'image/webp' : file.type;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetMime, 0.86)
    );

    if (!blob || blob.size >= file.size) {
      return {
        dataUrl: await readFileAsDataUrl(file),
        mimeType: file.type,
        filename: file.name,
      };
    }

    return {
      dataUrl: await readFileAsDataUrl(blob),
      mimeType: blob.type || targetMime,
      filename: file.name,
    };
  } catch {
    return {
      dataUrl: await readFileAsDataUrl(file),
      mimeType: file.type,
      filename: file.name,
    };
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = 'Não foi possível concluir a solicitação.';
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload.error) {
        errorMessage = payload.error;
      }
    } catch {
      // Ignora erro de parse do corpo
    }
    throw new Error(errorMessage);
  }
  return (await response.json()) as T;
}

export async function fetchProducts(
  params: FetchProductsParams = {},
  signal?: AbortSignal
): Promise<Product[]> {
  const query = new URLSearchParams();

  if (params.category && params.category !== 'all') {
    query.set('category', params.category);
  }
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.sort) {
    query.set('sort', params.sort);
  }
  if (typeof params.featured === 'boolean') {
    query.set('featured', String(params.featured));
  }

  const queryString = query.toString();
  const url = queryString ? `/api/products?${queryString}` : '/api/products';
  const res = await fetch(url, { signal });
  const payload = await handleResponse<ApiListResponse<Product>>(res);
  return payload.data;
}

export async function fetchProductById(
  id: string,
  signal?: AbortSignal
): Promise<Product> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, { signal });
  const payload = await handleResponse<ApiItemResponse<Product>>(res);
  return payload.data;
}

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  const res = await fetch('/api/categories', { signal });
  const payload = await handleResponse<ApiListResponse<Category>>(res);
  return payload.data;
}

export async function fetchAdminStatus(
  signal?: AbortSignal
): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/status', { signal });
  const payload = await handleResponse<ApiItemResponse<AdminAuthStatus>>(res);
  return payload.data;
}

export async function setupAdminPassword(password: string): Promise<string> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const payload = await handleResponse<ApiItemResponse<{ token: string }>>(res);
  return payload.data.token;
}

export async function loginAdmin(password: string): Promise<string> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const payload = await handleResponse<ApiItemResponse<{ token: string }>>(res);
  return payload.data.token;
}

export async function uploadAdminImage(
  token: string,
  file: File
): Promise<string> {
  const prepared = await prepareImageForUpload(file);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      filename: prepared.filename,
      mimeType: prepared.mimeType,
      data: prepared.dataUrl,
    }),
  });
  const payload = await handleResponse<ApiItemResponse<{ url: string }>>(res);
  return payload.data.url;
}

export async function createAdminProduct(
  token: string,
  data: ProductFormPayload
): Promise<Product> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  const payload = await handleResponse<ApiItemResponse<Product>>(res);
  return payload.data;
}

export async function updateAdminProduct(
  token: string,
  id: string,
  patch: Partial<ProductFormPayload>
): Promise<Product> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const payload = await handleResponse<ApiItemResponse<Product>>(res);
  return payload.data;
}

export async function deleteAdminProduct(
  token: string,
  id: string
): Promise<void> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  await handleResponse<ApiItemResponse<{ deleted: boolean }>>(res);
}

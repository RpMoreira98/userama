import { useCallback, useEffect, useState } from 'react';
import {
  fetchCategories,
  fetchProductById,
  fetchProducts,
  type FetchProductsParams,
} from '../services/api.ts';
import type { Category, Product } from '../types/ecommerce.ts';

export function useProducts(params: FetchProductsParams) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchProducts(
      {
        category: params.category,
        search: params.search,
        sort: params.sort,
        featured: params.featured,
      },
      controller.signal
    )
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Erro ao carregar os produtos da loja.'
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [params.category, params.search, params.sort, params.featured, reloadToken]);

  return { products, loading, error, retry };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    fetchCategories(controller.signal)
      .then((data) => {
        setCategories(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Erro ao carregar as categorias.'
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { categories, loading, error };
}

export function useProductDetail(id: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const retry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError('Produto não especificado.');
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchProductById(id, controller.signal)
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar este produto.'
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadToken]);

  return { product, loading, error, retry };
}

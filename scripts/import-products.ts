import '../src/server/lib/appRoot.ts';
import fs from 'node:fs/promises';
import path from 'node:path';
import { APP_ROOT } from '../src/server/lib/appRoot.ts';
import { supabase } from '../src/server/lib/supabase.ts';
import {
  isValidCategorySlug,
  productToRow,
} from '../src/server/services/product.service.ts';
import type { Product } from '../src/server/types/product.types.ts';

async function main(): Promise<void> {
  const customArg = process.argv[2]?.trim();
  const targetFile = customArg
    ? path.resolve(process.cwd(), customArg)
    : path.resolve(APP_ROOT, 'src', 'server', 'data', 'products.json');

  console.log(`[Import] Lendo arquivo: ${targetFile}`);
  const raw = await fs.readFile(targetFile, 'utf-8');
  const parsed: unknown = JSON.parse(raw);

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('O arquivo JSON deve conter um array não vazio de produtos.');
  }

  const products = parsed as Product[];
  for (const item of products) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.slug !== 'string' ||
      !item.slug.trim() ||
      typeof item.name !== 'string' ||
      !item.name.trim() ||
      !isValidCategorySlug(item.category) ||
      typeof item.price !== 'number' ||
      item.price <= 0
    ) {
      throw new Error(
        `Produto inválido no arquivo de importação (id=${String(item?.id ?? 'desconhecido')}).`
      );
    }
  }

  const rows = products.map(productToRow);

  const { data, error } = await supabase
    .from('products')
    .upsert(rows, { onConflict: 'id' })
    .select('id');

  if (error) {
    throw new Error(`Falha no upsert do Supabase: ${error.message}`);
  }

  console.log(
    `[Import] Concluído com sucesso: ${data?.length ?? rows.length} produto(s) importado(s)/atualizado(s).`
  );
}

main().catch((err) => {
  console.error('[Import] Erro:', err instanceof Error ? err.message : err);
  process.exit(1);
});

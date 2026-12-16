import { createClient } from '@supabase/supabase-js';

const rawUrl = process.env.SUPABASE_URL?.trim() ?? '';
const secretKey =
  process.env.SUPABASE_SECRET_KEY?.trim() ||
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  '';

if (!rawUrl) {
  throw new Error(
    'Configuração ausente: defina SUPABASE_URL nas variáveis de ambiente.'
  );
}

let normalizedUrl: string;
try {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Protocolo inválido em SUPABASE_URL.');
  }
  normalizedUrl = rawUrl.replace(/\/+$/, '');
} catch {
  throw new Error(
    'Configuração inválida: SUPABASE_URL deve ser uma URL HTTP/HTTPS válida.'
  );
}

if (!secretKey) {
  throw new Error(
    'Configuração ausente: defina SUPABASE_SECRET_KEY (sb_secret_...) nas variáveis de ambiente do servidor.'
  );
}

if (secretKey.startsWith('sb_publishable_')) {
  throw new Error(
    'Configuração inválida: SUPABASE_SECRET_KEY recebeu uma chave publicável (sb_publishable_...). Use a chave secreta (sb_secret_...) no servidor.'
  );
}

export const SUPABASE_URL = normalizedUrl;
export const IMAGES_BUCKET =
  process.env.SUPABASE_BUCKET?.trim() || 'product-images';

export const supabase = createClient(SUPABASE_URL, secretKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

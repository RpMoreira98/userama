import type { CartItem, CustomerCheckoutInfo } from '../types/ecommerce.ts';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

let warnedMissingWhatsApp = false;

export function formatPrice(value: number): string {
  return brlFormatter.format(value);
}

/**
 * Obtém e normaliza o número de WhatsApp da loja a partir de VITE_WHATSAPP_NUMBER.
 * Retorna string vazia quando não configurado (sem número fictício de fallback).
 */
export function getStoreWhatsAppNumber(): string {
  const raw = import.meta.env.VITE_WHATSAPP_NUMBER;
  const digits = typeof raw === 'string' ? raw.replace(/\D/g, '') : '';
  if (digits.length >= 10) {
    return digits;
  }
  if (!warnedMissingWhatsApp) {
    warnedMissingWhatsApp = true;
    console.warn(
      '[USERAMA] VITE_WHATSAPP_NUMBER não está configurada. Defina o número oficial da loja antes de publicar.'
    );
  }
  return '';
}

export function isStoreWhatsAppConfigured(): boolean {
  return getStoreWhatsAppNumber().length >= 10;
}

/**
 * Gera a URL oficial do WhatsApp (wa.me) com a mensagem codificada por encodeURIComponent.
 */
export function buildWhatsAppOrderUrl(
  items: CartItem[],
  total: number,
  customer?: CustomerCheckoutInfo
): string {
  if (items.length === 0) {
    throw new Error(
      'O carrinho está vazio. Adicione ao menos um item antes de finalizar.'
    );
  }

  const storeNumber = getStoreWhatsAppNumber();
  if (!storeNumber) {
    return '/contato';
  }

  const itemLines = items.map((item, index) => {
    const subtotal = formatPrice(item.price * item.quantity);
    return (
      `${index + 1}. *${item.name}*\n` +
      `   Tamanho: ${item.size} | Cor: ${item.color.name}\n` +
      `   Qtd: ${item.quantity} × ${formatPrice(item.price)} = ${subtotal}`
    );
  });

  const customerName = customer?.name?.trim() || '__________________________';
  const customerAddress =
    customer?.address?.trim() || '__________________________';
  const notesLine = customer?.notes?.trim()
    ? `\nObservações: ${customer.notes.trim()}`
    : '';

  const message = [
    'Olá, equipe USERAMA! Gostaria de finalizar meu pedido:',
    '',
    '*Itens selecionados:*',
    ...itemLines,
    '',
    `*Total do pedido: ${formatPrice(total)}*`,
    '',
    '*Dados para entrega:*',
    `Nome completo: ${customerName}`,
    `Endereço completo: ${customerAddress}${notesLine}`,
    '',
    'Aguardo a confirmação de disponibilidade e envio. Obrigada!',
  ].join('\n');

  return `https://wa.me/${storeNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppContactUrl(customMessage?: string): string {
  const storeNumber = getStoreWhatsAppNumber();
  if (!storeNumber) {
    return '/contato';
  }
  const message =
    customMessage?.trim() ||
    'Olá, equipe USERAMA! Gostaria de tirar uma dúvida sobre as peças da loja.';
  return `https://wa.me/${storeNumber}?text=${encodeURIComponent(message)}`;
}

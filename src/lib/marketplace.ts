/**
 * Marketplace LIFE24h — tipos, constantes e helpers compartilhados.
 * Especificação: SCHEMA.md (iguais na web e no app). Sem 'use server':
 * pode ser importado por Server e Client Components.
 */

export const CATEGORIAS = [
  "Eletrônicos",
  "Moda",
  "Casa e móveis",
  "Esporte e lazer",
  "Beleza",
  "Brinquedos",
  "Agro e indústria",
  "Outros",
] as const;

export const CONDICOES = [
  "Novo",
  "Usado — ótimo estado",
  "Usado — bom estado",
  "Usado",
] as const;

export type Categoria = (typeof CATEGORIAS)[number];
export type Condicao = (typeof CONDICOES)[number];
export type StatusAnuncio = "ativo" | "pausado" | "vendido";
export type MetodoPagamento = "pix" | "cartao";

/** Taxa da plataforma sobre o preço do produto, em %. */
export const TAXAS: Record<MetodoPagamento, number> = {
  pix: 5,
  cartao: 9,
};

export type Listing = {
  id: string;
  seller_id: string | null;
  seller_name: string;
  title: string;
  description: string;
  price_cents: number;
  category: string;
  condition: string;
  city: string;
  state: string;
  image_urls: string[];
  status: StatusAnuncio;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  listing_id: string | null;
  listing_title: string;
  buyer_id: string;
  seller_id: string | null;
  amount_cents: number;
  shipping_cents: number;
  platform_fee_cents: number;
  seller_amount_cents: number;
  fee_percent: number;
  payment_method: MetodoPagamento;
  status: string;
  is_test: boolean;
  created_at: string;
  updated_at: string;
};

export type Divisao = {
  /** Preço do produto (o que o comprador paga nesta fase). */
  produto_cents: number;
  fee_percent: number;
  /** Taxa LIFE24h. */
  taxa_cents: number;
  /** O que o vendedor recebe. */
  vendedor_cents: number;
};

/** fee = round(preço * % / 100); vendedor = preço - fee. Igual à validação do banco. */
export function calcularDivisao(
  price_cents: number,
  metodo: MetodoPagamento
): Divisao {
  const fee_percent = TAXAS[metodo];
  const taxa_cents = Math.round((price_cents * fee_percent) / 100);
  return {
    produto_cents: price_cents,
    fee_percent,
    taxa_cents,
    vendedor_cents: price_cents - taxa_cents,
  };
}

/** 24990 -> "R$ 249,90" */
export function formatarBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

/**
 * Preço digitado -> cents. Aceita "249,90", "249.90", "1.299,90", "250",
 * com ou sem "R$". Se tiver vírgula, ponto é separador de milhar.
 * Retorna null se inválido ou <= 0.
 */
export function parsePrecoParaCents(texto: string): number | null {
  let limpo = texto.trim().replace(/R\$\s*/i, "").replace(/\s+/g, "");
  if (!limpo) return null;
  if (limpo.includes(",")) {
    limpo = limpo.replace(/\./g, "").replace(",", ".");
  }
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const valor = Number(limpo);
  if (!Number.isFinite(valor) || valor <= 0) return null;
  return Math.round(valor * 100);
}

/** "São Paulo, SP" / "São Paulo" / "SP" / "" */
export function formatarLocal(cidade: string, uf: string): string {
  return [cidade.trim(), uf.trim()].filter(Boolean).join(", ");
}

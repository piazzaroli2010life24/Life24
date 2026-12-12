'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  CATEGORIAS,
  CONDICOES,
  calcularDivisao,
  parsePrecoParaCents,
  type MetodoPagamento,
  type StatusAnuncio,
} from '@/lib/marketplace';

export type AcaoState = { erro: string | null };

const MAX_FOTO_MB = 5;
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

async function usuarioLogado() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

// ---------------------------------------------------------------------------
// Criar anúncio
// ---------------------------------------------------------------------------
export async function criarAnuncio(
  _prev: AcaoState,
  formData: FormData
): Promise<AcaoState> {
  const { supabase, user } = await usuarioLogado();
  if (!user) redirect('/login');

  const titulo = String(formData.get('title') ?? '').trim();
  const descricao = String(formData.get('description') ?? '').trim();
  const categoria = String(formData.get('category') ?? '');
  const condicao = String(formData.get('condition') ?? '');
  const cidade = String(formData.get('city') ?? '').trim();
  const uf = String(formData.get('state') ?? '').trim().toUpperCase();
  const precoCents = parsePrecoParaCents(String(formData.get('price') ?? ''));
  const urlImagem = String(formData.get('image_url') ?? '').trim();
  const foto = formData.get('photo') as File | null;

  if (titulo.length < 3 || titulo.length > 120) {
    return { erro: 'O título precisa ter entre 3 e 120 caracteres.' };
  }
  if (precoCents === null) {
    return { erro: 'Preço inválido. Exemplos: 249,90 ou 1.299,90.' };
  }
  if (!(CATEGORIAS as readonly string[]).includes(categoria)) {
    return { erro: 'Escolha uma categoria.' };
  }
  if (!(CONDICOES as readonly string[]).includes(condicao)) {
    return { erro: 'Escolha a condição do produto.' };
  }
  if (uf && !/^[A-Z]{2}$/.test(uf)) {
    return { erro: 'UF deve ter 2 letras (ex.: MG).' };
  }
  if (descricao.length > 2000) {
    return { erro: 'A descrição pode ter no máximo 2000 caracteres.' };
  }
  if (urlImagem && !/^https?:\/\//i.test(urlImagem)) {
    return { erro: 'A URL da imagem deve começar com http:// ou https://.' };
  }

  // Foto: upload para o bucket 'marketplace' em <uid>/<arquivo>, ou URL colada.
  const imageUrls: string[] = [];
  if (foto && foto.size > 0) {
    if (!TIPOS_FOTO.includes(foto.type)) {
      return { erro: 'Foto em formato inválido. Use JPEG, PNG, WEBP ou GIF.' };
    }
    if (foto.size > MAX_FOTO_MB * 1024 * 1024) {
      return { erro: `A foto deve ter no máximo ${MAX_FOTO_MB}MB.` };
    }
    const nomeSeguro = foto.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const caminho = `${user.id}/${Date.now()}-${nomeSeguro}`;
    const { error: uploadError } = await supabase.storage
      .from('marketplace')
      .upload(caminho, foto, { contentType: foto.type });
    if (uploadError) {
      return {
        erro: `Não consegui enviar a foto (${uploadError.message}). Você pode colar a URL de uma imagem no campo abaixo da foto.`,
      };
    }
    const { data } = supabase.storage.from('marketplace').getPublicUrl(caminho);
    imageUrls.push(data.publicUrl);
  } else if (urlImagem) {
    imageUrls.push(urlImagem);
  }

  // Nome do vendedor: perfil, senão prefixo do e-mail.
  const { data: profile } = await supabase
    .from('profiles')
    .select('username, full_name')
    .eq('id', user.id)
    .maybeSingle();
  const sellerName =
    profile?.full_name ||
    profile?.username ||
    user.email?.split('@')[0] ||
    'Vendedor LIFE24h';

  const { data: anuncio, error } = await supabase
    .from('marketplace_listings')
    .insert({
      seller_id: user.id,
      seller_name: sellerName,
      title: titulo,
      description: descricao,
      price_cents: precoCents,
      category: categoria,
      condition: condicao,
      city: cidade,
      state: uf,
      image_urls: imageUrls,
      status: 'ativo',
      is_demo: false,
    })
    .select('id')
    .single();

  if (error || !anuncio) {
    return {
      erro: `Não consegui publicar o anúncio${error ? `: ${error.message}` : ''}. Se o marketplace ainda não foi ativado, falta rodar supabase/marketplace.sql no Supabase.`,
    };
  }

  revalidatePath('/marketplace');
  redirect(`/marketplace/${anuncio.id}`);
}

// ---------------------------------------------------------------------------
// Compra de teste (nenhum dinheiro real é movimentado nesta fase)
// ---------------------------------------------------------------------------
export async function comprarTeste(
  listingId: string,
  metodo: MetodoPagamento
): Promise<AcaoState> {
  const { supabase, user } = await usuarioLogado();
  if (!user) redirect('/login');
  if (metodo !== 'pix' && metodo !== 'cartao') {
    return { erro: 'Escolha Pix ou cartão.' };
  }

  const { data: anuncio, error: fetchError } = await supabase
    .from('marketplace_listings')
    .select('id, title, price_cents, seller_id, status')
    .eq('id', listingId)
    .maybeSingle();

  if (fetchError || !anuncio) {
    return { erro: 'Anúncio não encontrado.' };
  }
  if (anuncio.status !== 'ativo') {
    return { erro: 'Este anúncio não está mais ativo.' };
  }
  if (anuncio.seller_id === user.id) {
    return { erro: 'Este anúncio é seu — você não pode comprar o próprio produto.' };
  }

  const divisao = calcularDivisao(anuncio.price_cents, metodo);

  const { error } = await supabase.from('marketplace_orders').insert({
    listing_id: anuncio.id,
    listing_title: anuncio.title,
    buyer_id: user.id,
    seller_id: anuncio.seller_id,
    amount_cents: divisao.produto_cents,
    shipping_cents: 0,
    platform_fee_cents: divisao.taxa_cents,
    seller_amount_cents: divisao.vendedor_cents,
    fee_percent: divisao.fee_percent,
    payment_method: metodo,
    status: 'teste_criado',
    is_test: true,
  });

  if (error) {
    return { erro: `Não consegui registrar a compra de teste: ${error.message}` };
  }

  revalidatePath('/marketplace/pedidos');
  return { erro: null };
}

// ---------------------------------------------------------------------------
// Favorito (coração): alterna insert/delete
// ---------------------------------------------------------------------------
export async function alternarFavorito(listingId: string): Promise<void> {
  const { supabase, user } = await usuarioLogado();
  if (!user) redirect('/login');

  const { data: existente } = await supabase
    .from('marketplace_favorites')
    .select('listing_id')
    .eq('user_id', user.id)
    .eq('listing_id', listingId)
    .maybeSingle();

  if (existente) {
    await supabase
      .from('marketplace_favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('listing_id', listingId);
  } else {
    await supabase
      .from('marketplace_favorites')
      .insert({ user_id: user.id, listing_id: listingId });
  }

  revalidatePath(`/marketplace/${listingId}`);
  revalidatePath('/marketplace');
}

// ---------------------------------------------------------------------------
// Meus anúncios: pausar / reativar / marcar vendido (só o dono)
// ---------------------------------------------------------------------------
export async function alterarStatusAnuncio(
  listingId: string,
  status: StatusAnuncio
): Promise<void> {
  const { supabase, user } = await usuarioLogado();
  if (!user) redirect('/login');
  if (!['ativo', 'pausado', 'vendido'].includes(status)) return;

  await supabase
    .from('marketplace_listings')
    .update({ status })
    .eq('id', listingId)
    .eq('seller_id', user.id);

  revalidatePath('/marketplace/meus-anuncios');
  revalidatePath('/marketplace');
  revalidatePath(`/marketplace/${listingId}`);
}

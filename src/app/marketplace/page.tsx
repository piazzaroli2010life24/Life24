import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  CATEGORIAS,
  formatarBRL,
  formatarLocal,
  type Listing,
} from "@/lib/marketplace";

function linkCategoria(categoria: string | null, q: string): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (categoria) params.set("categoria", categoria);
  const qs = params.toString();
  return qs ? `/marketplace?${qs}` : "/marketplace";
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categoria?: string }>;
}) {
  const { q = "", categoria = "" } = await searchParams;
  const busca = q.trim();
  const categoriaValida = (CATEGORIAS as readonly string[]).includes(categoria)
    ? categoria
    : "";

  const supabase = await createClient();
  let query = supabase
    .from("marketplace_listings")
    .select("*")
    .eq("status", "ativo")
    .order("created_at", { ascending: false })
    .limit(60);
  if (busca) query = query.ilike("title", `%${busca}%`);
  if (categoriaValida) query = query.eq("category", categoriaValida);

  const { data, error } = await query;
  const anuncios = (data ?? []) as Listing[];

  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-6 space-y-2">
            <Link
              href="/feed"
              className="block rounded-xl px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              🏠 <span className="ml-2">Início</span>
            </Link>
            <Link
              href="/life24h"
              className="block rounded-xl px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              📺 <span className="ml-2">Ao vivo</span>
            </Link>
            <Link
              href="/marketplace"
              className="block rounded-xl bg-violet-500/15 px-4 py-3 text-sm font-medium text-violet-300"
            >
              🛍️ <span className="ml-2">Marketplace</span>
            </Link>
            <Link
              href="/marketplace/meus-anuncios"
              className="block rounded-xl px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              🏷️ <span className="ml-2">Meus anúncios</span>
            </Link>
            <Link
              href="/marketplace/pedidos"
              className="block rounded-xl px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              📦 <span className="ml-2">Pedidos</span>
            </Link>

            <div className="mt-8 rounded-2xl border border-white/10 bg-[#11111a] p-4">
              <p className="text-sm font-semibold">Venda na comunidade</p>
              <p className="mt-2 text-xs leading-5 text-zinc-400">
                Anúncio simples, em 1 minuto. Taxa só quando vende: 5% no Pix,
                9% no cartão.
              </p>
              <Link
                href="/marketplace/novo"
                className="mt-4 block w-full rounded-xl bg-violet-600 px-3 py-2.5 text-center text-sm font-semibold transition hover:bg-violet-500"
              >
                + Criar anúncio
              </Link>
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-violet-300">
                Compre e venda — inclusive ao vivo, pelos óculos
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight">
                Marketplace
              </h1>
            </div>

            <form
              method="GET"
              action="/marketplace"
              className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 sm:max-w-sm"
            >
              <span aria-hidden="true">🔎</span>
              <input
                type="search"
                name="q"
                defaultValue={busca}
                placeholder="Buscar produtos..."
                aria-label="Buscar produtos"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
              />
              {categoriaValida && (
                <input type="hidden" name="categoria" value={categoriaValida} />
              )}
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold transition hover:bg-violet-500"
              >
                Buscar
              </button>
            </form>
          </header>

          <div className="mb-6 flex flex-wrap gap-2">
            <Link
              href="/marketplace/novo"
              className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
            >
              + Criar anúncio
            </Link>
            <Link
              href="/marketplace/meus-anuncios"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              🏷️ Meus anúncios
            </Link>
            <Link
              href="/marketplace/pedidos"
              className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.07]"
            >
              📦 Pedidos
            </Link>
          </div>

          <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
            <Link
              href={linkCategoria(null, busca)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                !categoriaValida
                  ? "bg-white font-medium text-zinc-900"
                  : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10"
              }`}
            >
              Todos
            </Link>
            {CATEGORIAS.map((cat) => (
              <Link
                key={cat}
                href={linkCategoria(cat, busca)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                  categoriaValida === cat
                    ? "bg-white font-medium text-zinc-900"
                    : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/10"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>

          {error ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-6 py-14 text-center">
              <div aria-hidden="true" className="text-4xl">🛠️</div>
              <h2 className="mt-4 text-lg font-semibold">
                O marketplace está quase pronto
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">
                Falta um passo único: rodar o arquivo{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-zinc-200">
                  supabase/marketplace.sql
                </code>{" "}
                no SQL Editor do Supabase. Depois disso os anúncios aparecem
                aqui automaticamente.
              </p>
            </div>
          ) : anuncios.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-6 py-14 text-center">
              <div aria-hidden="true" className="text-4xl">🛍️</div>
              <h2 className="mt-4 text-lg font-semibold">
                {busca || categoriaValida
                  ? "Nenhum anúncio encontrado"
                  : "Ainda não há anúncios"}
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                {busca || categoriaValida
                  ? "Tente outra busca ou categoria."
                  : "Seja a primeira pessoa a anunciar — leva 1 minuto."}
              </p>
              <Link
                href="/marketplace/novo"
                className="mt-5 inline-block rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
              >
                Criar anúncio
              </Link>
            </div>
          ) : (
            <>
              <h2 className="mb-4 text-xl font-semibold">
                {categoriaValida || "Produtos para você"}
                <span className="ml-2 text-sm font-normal text-zinc-400">
                  {anuncios.length}{" "}
                  {anuncios.length === 1 ? "anúncio" : "anúncios"}
                </span>
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {anuncios.map((anuncio) => {
                  const foto = anuncio.image_urls?.[0];
                  const local = formatarLocal(anuncio.city, anuncio.state);
                  return (
                    <article
                      key={anuncio.id}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-[#11111a] transition hover:-translate-y-1 hover:border-violet-400/40"
                    >
                      <Link href={`/marketplace/${anuncio.id}`} className="block">
                        <div className="relative aspect-[4/3] overflow-hidden bg-zinc-800">
                          {foto ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={foto}
                              alt={anuncio.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="grid h-full w-full place-items-center bg-gradient-to-br from-violet-600/30 via-[#19142b] to-teal-500/20 text-5xl"
                            >
                              🛍️
                            </div>
                          )}
                          {anuncio.is_demo && (
                            <span className="absolute left-3 top-3 rounded-full border border-amber-300/30 bg-black/60 px-2.5 py-1 text-xs font-medium text-amber-200 backdrop-blur">
                              Demonstração
                            </span>
                          )}
                        </div>

                        <div className="p-4">
                          <p className="text-xs text-zinc-400">
                            {anuncio.category}
                          </p>
                          <h3 className="mt-1 line-clamp-2 font-semibold">
                            {anuncio.title}
                          </h3>
                          <p className="mt-3 text-lg font-bold">
                            {formatarBRL(anuncio.price_cents)}
                          </p>
                          <p className="mt-2 text-xs text-zinc-400">
                            {anuncio.condition}
                            {local && <> · {local}</>}
                          </p>
                          <p className="mt-1 truncate text-xs text-zinc-500">
                            por {anuncio.seller_name}
                          </p>
                          <span className="mt-4 block w-full rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2.5 text-center text-sm font-semibold text-violet-200 transition group-hover:bg-violet-500/20">
                            Ver anúncio
                          </span>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          <p className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center text-xs leading-5 text-zinc-400">
            Fase de teste: as compras registram o pedido e a divisão de
            valores, sem movimentar dinheiro real. Taxa LIFE24h: 5% no Pix,
            9% no cartão.
          </p>
        </section>
      </div>
    </main>
  );
}

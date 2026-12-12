import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatarLocal, type Listing } from "@/lib/marketplace";
import { alternarFavorito } from "@/app/marketplace/actions";
import PainelCompra from "@/components/marketplace/PainelCompra";
import BotaoVenderAoVivo from "@/components/marketplace/BotaoVenderAoVivo";

export default async function AnuncioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("marketplace_listings")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) notFound();
  const anuncio = data as Listing;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ehDono = !!user && anuncio.seller_id === user.id;
  const local = formatarLocal(anuncio.city, anuncio.state);
  const foto = anuncio.image_urls?.[0];

  let favoritado = false;
  if (user) {
    const { data: fav } = await supabase
      .from("marketplace_favorites")
      .select("listing_id")
      .eq("user_id", user.id)
      .eq("listing_id", anuncio.id)
      .maybeSingle();
    favoritado = !!fav;
  }

  return (
    <main className="min-h-screen bg-[#09090f] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/marketplace"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <span aria-hidden="true">←</span> Voltar ao marketplace
        </Link>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section>
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#11111a]">
              {foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={foto}
                  alt={anuncio.title}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="grid aspect-[4/3] w-full place-items-center bg-gradient-to-br from-violet-600/30 via-[#19142b] to-teal-500/20 text-7xl"
                >
                  🛍️
                </div>
              )}
              {anuncio.is_demo && (
                <span className="absolute left-4 top-4 rounded-full border border-amber-300/30 bg-black/60 px-3 py-1 text-xs font-medium text-amber-200 backdrop-blur">
                  Demonstração
                </span>
              )}
              {anuncio.status !== "ativo" && (
                <span className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-zinc-200 backdrop-blur">
                  {anuncio.status === "vendido" ? "Vendido" : "Pausado"}
                </span>
              )}
            </div>

            <div className="mt-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
                  {anuncio.category}
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                  {anuncio.title}
                </h1>
                <p className="mt-2 text-sm text-zinc-400">
                  {anuncio.condition}
                  {local && <> · {local}</>} · anunciado em{" "}
                  {new Date(anuncio.created_at).toLocaleDateString("pt-BR")}
                </p>
              </div>

              <form action={alternarFavorito.bind(null, anuncio.id)}>
                <button
                  type="submit"
                  aria-label={favoritado ? "Remover dos favoritos" : "Favoritar"}
                  title={user ? (favoritado ? "Remover dos favoritos" : "Favoritar") : "Entre para favoritar"}
                  className={`rounded-full border px-3.5 py-2.5 text-lg transition ${
                    favoritado
                      ? "border-red-400/40 bg-red-500/15 text-red-300"
                      : "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                  }`}
                >
                  {favoritado ? "♥" : "♡"}
                </button>
              </form>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-[#11111a] p-5">
              <h2 className="text-sm font-semibold">Vendedor</h2>
              <p className="mt-1 text-sm text-zinc-300">{anuncio.seller_name}</p>
              {anuncio.description && (
                <>
                  <h2 className="mt-5 text-sm font-semibold">Descrição</h2>
                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-zinc-300">
                    {anuncio.description}
                  </p>
                </>
              )}
            </div>
          </section>

          <aside className="space-y-4">
            {ehDono ? (
              <>
                <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 p-5">
                  <p className="font-semibold text-violet-200">
                    🏷️ Este anúncio é seu
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-zinc-300">
                    Gerencie em Meus anúncios ou venda ao vivo com os óculos.
                  </p>
                  <Link
                    href="/marketplace/meus-anuncios"
                    className="mt-4 inline-block rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10"
                  >
                    Meus anúncios
                  </Link>
                </div>
                <BotaoVenderAoVivo listingId={anuncio.id} />
              </>
            ) : anuncio.status !== "ativo" ? (
              <div className="rounded-2xl border border-white/10 bg-[#11111a] p-5 text-sm leading-6 text-zinc-300">
                Este anúncio está{" "}
                {anuncio.status === "vendido" ? "vendido" : "pausado"} e não
                pode ser comprado agora.
                <Link
                  href="/marketplace"
                  className="mt-4 block rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-violet-500"
                >
                  Ver outros anúncios
                </Link>
              </div>
            ) : (
              <PainelCompra
                listingId={anuncio.id}
                priceCents={anuncio.price_cents}
                logado={!!user}
              />
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

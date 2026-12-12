import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatarBRL, type Listing, type StatusAnuncio } from "@/lib/marketplace";
import { alterarStatusAnuncio } from "@/app/marketplace/actions";
import BotaoVenderAoVivo from "@/components/marketplace/BotaoVenderAoVivo";

const SELO_STATUS: Record<StatusAnuncio, { texto: string; classe: string }> = {
  ativo: { texto: "Ativo", classe: "border-teal-400/30 bg-teal-400/10 text-teal-200" },
  pausado: { texto: "Pausado", classe: "border-amber-400/30 bg-amber-400/10 text-amber-200" },
  vendido: { texto: "Vendido", classe: "border-white/15 bg-white/[0.06] text-zinc-300" },
};

function BotaoStatus({
  id,
  status,
  rotulo,
}: {
  id: string;
  status: StatusAnuncio;
  rotulo: string;
}) {
  return (
    <form action={alterarStatusAnuncio.bind(null, id, status)}>
      <button
        type="submit"
        className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.08]"
      >
        {rotulo}
      </button>
    </form>
  );
}

export default async function MeusAnunciosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("marketplace_listings")
    .select("*")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });
  const anuncios = (data ?? []) as Listing[];

  return (
    <main className="min-h-screen bg-[#09090f] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/marketplace"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <span aria-hidden="true">←</span> Voltar ao marketplace
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight">Meus anúncios</h1>
          <Link
            href="/marketplace/novo"
            className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
          >
            + Criar anúncio
          </Link>
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-6 py-14 text-center">
            <div aria-hidden="true" className="text-4xl">🛠️</div>
            <h2 className="mt-4 text-lg font-semibold">
              O marketplace está quase pronto
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">
              Falta rodar{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-zinc-200">
                supabase/marketplace.sql
              </code>{" "}
              no SQL Editor do Supabase.
            </p>
          </div>
        ) : anuncios.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-6 py-14 text-center">
            <div aria-hidden="true" className="text-4xl">🏷️</div>
            <h2 className="mt-4 text-lg font-semibold">
              Você ainda não anunciou nada
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
              Crie seu primeiro anúncio em 1 minuto e venda também ao vivo,
              com os óculos.
            </p>
            <Link
              href="/marketplace/novo"
              className="mt-5 inline-block rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
            >
              Criar anúncio
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {anuncios.map((anuncio) => {
              const foto = anuncio.image_urls?.[0];
              const selo = SELO_STATUS[anuncio.status];
              return (
                <article
                  key={anuncio.id}
                  className="rounded-2xl border border-white/10 bg-[#11111a] p-4"
                >
                  <div className="flex gap-4">
                    {foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={foto}
                        alt={anuncio.title}
                        className="h-24 w-24 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="grid h-24 w-24 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600/30 to-teal-500/20 text-3xl"
                      >
                        🛍️
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-semibold">{anuncio.title}</h2>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-xs font-medium ${selo.classe}`}
                        >
                          {selo.texto}
                        </span>
                      </div>
                      <p className="mt-1 text-lg font-bold">
                        {formatarBRL(anuncio.price_cents)}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {anuncio.category} · {anuncio.condition} ·{" "}
                        {new Date(anuncio.created_at).toLocaleDateString("pt-BR")}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link
                          href={`/marketplace/${anuncio.id}`}
                          className="rounded-xl border border-violet-400/25 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/20"
                        >
                          Ver anúncio
                        </Link>
                        {anuncio.status === "ativo" && (
                          <>
                            <BotaoStatus id={anuncio.id} status="pausado" rotulo="⏸️ Pausar" />
                            <BotaoStatus id={anuncio.id} status="vendido" rotulo="✅ Marcar vendido" />
                          </>
                        )}
                        {anuncio.status === "pausado" && (
                          <>
                            <BotaoStatus id={anuncio.id} status="ativo" rotulo="▶️ Reativar" />
                            <BotaoStatus id={anuncio.id} status="vendido" rotulo="✅ Marcar vendido" />
                          </>
                        )}
                        {anuncio.status === "vendido" && (
                          <BotaoStatus id={anuncio.id} status="ativo" rotulo="▶️ Reativar" />
                        )}
                      </div>
                    </div>
                  </div>
                  {anuncio.status === "ativo" && (
                    <div className="mt-4">
                      <BotaoVenderAoVivo listingId={anuncio.id} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

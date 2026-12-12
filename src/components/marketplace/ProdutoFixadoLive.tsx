import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatarBRL, type Listing } from "@/lib/marketplace";

/**
 * Cartão do produto fixado na live (/life24h?produto=<id>).
 * Camada visual ao lado da live: se o anúncio não existir ou der erro,
 * renderiza nada — nunca quebra a página da live.
 */
export default async function ProdutoFixadoLive({
  listingId,
}: {
  listingId: string;
}) {
  let anuncio: Listing | null = null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("marketplace_listings")
      .select("*")
      .eq("id", listingId)
      .eq("status", "ativo")
      .maybeSingle();
    if (!error && data) anuncio = data as Listing;
  } catch {
    return null;
  }
  if (!anuncio) return null;

  const foto = anuncio.image_urls?.[0];

  return (
    <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-violet-400/30 bg-violet-500/[0.08] p-4 sm:flex-row sm:items-center">
      {foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={foto}
          alt={anuncio.title}
          className="h-28 w-full shrink-0 rounded-xl object-cover sm:w-36"
        />
      ) : (
        <div
          aria-hidden="true"
          className="grid h-28 w-full shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600/40 to-fuchsia-600/30 text-4xl sm:w-36"
        >
          🛍️
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
          📌 Produto fixado na live
          {anuncio.is_demo && (
            <span className="ml-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-200">
              Demonstração
            </span>
          )}
        </p>
        <h3 className="mt-1 truncate text-lg font-bold text-white">
          {anuncio.title}
        </h3>
        <p className="mt-0.5 text-sm text-zinc-400">
          {anuncio.condition} · vendido por {anuncio.seller_name}
        </p>
        <p className="mt-2 text-2xl font-bold text-white">
          {formatarBRL(anuncio.price_cents)}
        </p>
      </div>

      <Link
        href={`/marketplace/${anuncio.id}`}
        className="shrink-0 rounded-xl bg-violet-600 px-6 py-3.5 text-center text-sm font-semibold text-white shadow-lg shadow-violet-900/40 transition hover:bg-violet-500"
      >
        Comprar
      </Link>
    </div>
  );
}

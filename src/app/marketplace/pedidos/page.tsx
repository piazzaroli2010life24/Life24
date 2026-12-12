import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatarBRL, type Order } from "@/lib/marketplace";

function CartaoPedido({ pedido, papel }: { pedido: Order; papel: "compra" | "venda" }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-[#11111a] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{pedido.listing_title}</h3>
          <p className="mt-1 text-xs text-zinc-400">
            {new Date(pedido.created_at).toLocaleString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            · {pedido.payment_method === "pix" ? "Pix" : "Cartão"}
          </p>
        </div>
        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-amber-200">
          Teste
        </span>
      </div>

      <dl className="mt-4 space-y-1.5 border-t border-white/5 pt-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-zinc-400">Produto</dt>
          <dd className="font-medium">{formatarBRL(pedido.amount_cents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-400">
            Taxa LIFE24h ({Number(pedido.fee_percent)}%)
          </dt>
          <dd className="font-medium">− {formatarBRL(pedido.platform_fee_cents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-400">
            {papel === "venda" ? "Você recebe" : "Vendedor recebe"}
          </dt>
          <dd className="font-semibold text-teal-300">
            {formatarBRL(pedido.seller_amount_cents)}
          </dd>
        </div>
      </dl>

      {pedido.listing_id && (
        <Link
          href={`/marketplace/${pedido.listing_id}`}
          className="mt-4 inline-block text-sm font-medium text-violet-300 transition hover:text-violet-200"
        >
          Ver anúncio →
        </Link>
      )}
    </article>
  );
}

export default async function PedidosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [comprasRes, vendasRes] = await Promise.all([
    supabase
      .from("marketplace_orders")
      .select("*")
      .eq("buyer_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("marketplace_orders")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const compras = (comprasRes.data ?? []) as Order[];
  const vendas = (vendasRes.data ?? []) as Order[];
  const erro = comprasRes.error || vendasRes.error;

  return (
    <main className="min-h-screen bg-[#09090f] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/marketplace"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <span aria-hidden="true">←</span> Voltar ao marketplace
        </Link>

        <h1 className="text-3xl font-bold tracking-tight">Pedidos</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Nesta fase todos os pedidos são de teste — nenhum dinheiro real é
          movimentado. A divisão de valores já é a definitiva: 5% no Pix, 9%
          no cartão.
        </p>

        {erro ? (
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
        ) : (
          <>
            <section className="mt-8">
              <h2 className="text-xl font-semibold">
                🛒 Minhas compras
                <span className="ml-2 text-sm font-normal text-zinc-400">
                  {compras.length}
                </span>
              </h2>
              {compras.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-5 py-8 text-center text-sm text-zinc-400">
                  Nenhuma compra ainda.{" "}
                  <Link href="/marketplace" className="font-medium text-violet-300 hover:text-violet-200">
                    Explorar anúncios
                  </Link>
                </p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {compras.map((pedido) => (
                    <CartaoPedido key={pedido.id} pedido={pedido} papel="compra" />
                  ))}
                </div>
              )}
            </section>

            <section className="mt-10">
              <h2 className="text-xl font-semibold">
                🏷️ Minhas vendas
                <span className="ml-2 text-sm font-normal text-zinc-400">
                  {vendas.length}
                </span>
              </h2>
              {vendas.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-5 py-8 text-center text-sm text-zinc-400">
                  Nenhuma venda ainda.{" "}
                  <Link href="/marketplace/novo" className="font-medium text-violet-300 hover:text-violet-200">
                    Criar um anúncio
                  </Link>
                </p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {vendas.map((pedido) => (
                    <CartaoPedido key={pedido.id} pedido={pedido} papel="venda" />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

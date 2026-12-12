"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { comprarTeste } from "@/app/marketplace/actions";
import {
  TAXAS,
  calcularDivisao,
  formatarBRL,
  type MetodoPagamento,
} from "@/lib/marketplace";

export default function PainelCompra({
  listingId,
  priceCents,
  logado,
}: {
  listingId: string;
  priceCents: number;
  logado: boolean;
}) {
  const [metodo, setMetodo] = useState<MetodoPagamento>("pix");
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [pendente, startTransition] = useTransition();

  const divisao = calcularDivisao(priceCents, metodo);

  function confirmar() {
    setErro(null);
    startTransition(async () => {
      const resultado = await comprarTeste(listingId, metodo);
      if (resultado.erro) setErro(resultado.erro);
      else setSucesso(true);
    });
  }

  if (sucesso) {
    return (
      <div className="rounded-2xl border border-teal-400/30 bg-teal-400/10 p-5">
        <p className="text-lg font-semibold text-teal-200">
          ✅ Compra de teste registrada!
        </p>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          Nenhum dinheiro real foi movimentado. O pedido de teste já aparece
          na sua lista de pedidos, com a divisão de valores.
        </p>
        <Link
          href="/marketplace/pedidos"
          className="mt-4 inline-block rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          Ver meus pedidos
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#11111a] p-5">
      <p className="text-3xl font-bold">{formatarBRL(priceCents)}</p>
      <p className="mt-1 text-xs text-zinc-400">
        Frete calculado na próxima fase (etiqueta de envio).
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Forma de pagamento">
        {(
          [
            { valor: "pix", rotulo: "Pix", detalhe: `taxa ${TAXAS.pix}%` },
            { valor: "cartao", rotulo: "Cartão", detalhe: `taxa ${TAXAS.cartao}%` },
          ] as const
        ).map((opcao) => (
          <button
            key={opcao.valor}
            type="button"
            role="radio"
            aria-checked={metodo === opcao.valor}
            onClick={() => setMetodo(opcao.valor)}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              metodo === opcao.valor
                ? "border-violet-400 bg-violet-500/15 text-white"
                : "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06]"
            }`}
          >
            <span className="block text-sm font-semibold">{opcao.rotulo}</span>
            <span className="block text-xs text-zinc-400">{opcao.detalhe}</span>
          </button>
        ))}
      </div>

      <dl className="mt-5 space-y-2 border-t border-white/5 pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-zinc-400">Produto</dt>
          <dd className="font-medium">{formatarBRL(divisao.produto_cents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-400">
            Taxa LIFE24h ({divisao.fee_percent}%)
          </dt>
          <dd className="font-medium">− {formatarBRL(divisao.taxa_cents)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-400">Vendedor recebe</dt>
          <dd className="font-semibold text-teal-300">
            {formatarBRL(divisao.vendedor_cents)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2.5 text-xs leading-5 text-amber-200">
        ⚠️ Compra de teste — nenhum dinheiro real é movimentado. O pagamento
        de verdade (Pix/cartão) entra na próxima fase.
      </p>

      {erro && (
        <p className="mt-3 rounded-xl border border-red-400/30 bg-red-400/10 px-3 py-2.5 text-sm text-red-200">
          {erro}
        </p>
      )}

      {logado ? (
        <button
          type="button"
          onClick={confirmar}
          disabled={pendente}
          className="mt-4 w-full rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-wait disabled:opacity-60"
        >
          {pendente ? "Registrando…" : "Confirmar compra de teste"}
        </button>
      ) : (
        <Link
          href="/login"
          className="mt-4 block w-full rounded-xl bg-violet-600 px-5 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          Entrar para comprar
        </Link>
      )}
    </div>
  );
}

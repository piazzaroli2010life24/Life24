"use client";

import { useState } from "react";

/**
 * "Vender ao vivo": gera o link da live com o produto fixado
 * (/life24h?produto=<id>), com copiar link e abrir a live.
 */
export default function BotaoVenderAoVivo({ listingId }: { listingId: string }) {
  const [copiado, setCopiado] = useState(false);
  const caminho = `/life24h?produto=${listingId}`;

  async function copiar() {
    const url = `${window.location.origin}${caminho}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Sem permissão de clipboard: mostra o link para copiar na mão.
      window.prompt("Copie o link da live com o produto fixado:", url);
    }
  }

  return (
    <div className="rounded-2xl border border-red-400/25 bg-red-500/[0.07] p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-red-200">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
        </span>
        Vender ao vivo
      </p>
      <p className="mt-1.5 text-xs leading-5 text-zinc-400">
        Entre ao vivo com os óculos e compartilhe este link: o produto fica
        fixado na tela da live, com botão de comprar.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copiar}
          className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400"
        >
          {copiado ? "✅ Link copiado!" : "🔗 Copiar link da live"}
        </button>
        <a
          href={caminho}
          className="rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-white/10"
        >
          Abrir live com produto
        </a>
      </div>
    </div>
  );
}

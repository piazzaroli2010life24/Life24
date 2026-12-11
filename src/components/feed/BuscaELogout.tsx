"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function BuscaELogout() {
  const [busca, setBusca] = useState("");
  const [saindo, setSaindo] = useState(false);
  const router = useRouter();

  async function sair() {
    setSaindo(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Erro ao sair:", error.message);
      setSaindo(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  function buscar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const termo = busca.trim();
    if (!termo) return;

    // Por enquanto, a busca atualiza a URL.
    // Depois podemos usar esse termo para filtrar as publicações.
    router.push(`/feed?q=${encodeURIComponent(termo)}`);
  }

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row">
      <form onSubmit={buscar} className="flex flex-1 gap-2">
        <input
          type="search"
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Buscar na comunidade..."
          aria-label="Buscar na comunidade"
          className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/15"
        />
        <button
          type="submit"
          className="rounded-2xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          Buscar
        </button>
      </form>

      <button
        type="button"
        onClick={sair}
        disabled={saindo}
        className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saindo ? "Saindo..." : "Sair"}
      </button>
    </div>
  );
}

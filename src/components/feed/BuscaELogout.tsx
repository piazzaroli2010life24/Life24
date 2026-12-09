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
          className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
        />
        <button
          type="submit"
          className="rounded-2xl bg-violet-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-800"
        >
          Buscar
        </button>
      </form>

      <button
        type="button"
        onClick={sair}
        disabled={saindo}
        className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saindo ? "Saindo..." : "Sair"}
      </button>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Comunidade = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  created_by: string;
};

export default function PaginaDetalhesComunidade() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const id = params.id as string;

  const [comunidade, setComunidade] = useState<Comunidade | null>(null);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [participando, setParticipando] = useState(false);
  const [totalMembros, setTotalMembros] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarPagina() {
      setCarregando(true);
      setErro("");

      const {
        data: { user },
        error: erroUsuario,
      } = await supabase.auth.getUser();

      if (erroUsuario) {
        setErro("Não foi possível verificar sua conta.");
        setCarregando(false);
        return;
      }

      setUsuarioId(user?.id ?? null);

      const { data: dadosComunidade, error: erroComunidade } = await supabase
        .from("communities")
        .select("id, name, description, created_at, created_by")
        .eq("id", id)
        .maybeSingle();

      if (erroComunidade || !dadosComunidade) {
        setErro("Comunidade não encontrada ou você não tem permissão para visualizá-la.");
        setCarregando(false);
        return;
      }

      setComunidade(dadosComunidade);

      const { count, error: erroContagem } = await supabase
        .from("community_members")
        .select("*", { count: "exact", head: true })
        .eq("community_id", id);

      if (!erroContagem) {
        setTotalMembros(count ?? 0);
      }

      if (user) {
        const { data: participacao } = await supabase
          .from("community_members")
          .select("community_id")
          .eq("community_id", id)
          .eq("user_id", user.id)
          .maybeSingle();

        setParticipando(Boolean(participacao));
      }

      setCarregando(false);
    }

    if (id) carregarPagina();
  }, [id, supabase]);

  async function alternarParticipacao() {
    if (!usuarioId) {
      router.push("/login");
      return;
    }

    setProcessando(true);
    setErro("");

    if (participando) {
      const { error } = await supabase
        .from("community_members")
        .delete()
        .eq("community_id", id)
        .eq("user_id", usuarioId);

      if (error) {
        setErro("Não foi possível sair da comunidade.");
      } else {
        setParticipando(false);
        setTotalMembros((total) => Math.max(0, total - 1));
      }
    } else {
      const { error } = await supabase.from("community_members").insert({
        community_id: id,
        user_id: usuarioId,
      });

      if (error) {
        setErro("Não foi possível entrar na comunidade. Talvez você já seja membro.");
      } else {
        setParticipando(true);
        setTotalMembros((total) => total + 1);
      }
    }

    setProcessando(false);
  }

  if (carregando) {
    return <main className="mx-auto max-w-3xl p-8">Carregando comunidade...</main>;
  }

  if (!comunidade) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <p className="text-red-600">{erro || "Comunidade não encontrada."}</p>
        <button
          onClick={() => router.push("/comunidades")}
          className="mt-4 rounded-lg bg-gray-200 px-4 py-2 hover:bg-gray-300"
        >
          Voltar para comunidades
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <section className="mx-auto max-w-3xl overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-8 text-white">
          <button
            onClick={() => router.push("/comunidades")}
            className="mb-6 text-sm text-white/90 hover:text-white"
          >
            ← Voltar para comunidades
          </button>

          <h1 className="text-3xl font-bold">{comunidade.name}</h1>
          <p className="mt-2 text-white/80">
            {totalMembros} {totalMembros === 1 ? "membro" : "membros"}
          </p>
        </div>

        <div className="p-8">
          <h2 className="text-lg font-semibold text-gray-900">Sobre a comunidade</h2>
          <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-600">
            {comunidade.description || "Esta comunidade ainda não tem uma descrição."}
          </p>

          <p className="mt-6 text-sm text-gray-500">
            Criada em{" "}
            {new Date(comunidade.created_at).toLocaleDateString("pt-BR")}
          </p>

          {erro && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {erro}
            </p>
          )}

          <button
            onClick={alternarParticipacao}
            disabled={processando}
            className={`mt-6 rounded-lg px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 ${
              participando
                ? "bg-gray-600 hover:bg-gray-700"
                : "bg-violet-600 hover:bg-violet-700"
            }`}
          >
            {processando
              ? "Aguarde..."
              : participando
                ? "Sair da comunidade"
                : "Participar da comunidade"}
          </button>
        </div>
      </section>
    </main>
  );
}

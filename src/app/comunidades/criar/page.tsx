"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function CriarComunidadePage() {
  const supabase = createClient();
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function criarComunidade(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");

    const nomeFinal = nome.trim();
    const descricaoFinal = descricao.trim();

    if (!nomeFinal) {
      setErro("Informe o nome da comunidade.");
      return;
    }

    setSalvando(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setErro("Sua sessão expirou. Entre novamente para continuar.");
        return;
      }

      const { data, error: insertError } = await supabase
        .from("communities")
        .insert({
          name: nomeFinal,
          description: descricaoFinal || null,
          created_by: user.id,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;

      // O criador também entra automaticamente como membro.
      const { error: memberError } = await supabase
        .from("community_members")
        .insert({ community_id: data.id, user_id: user.id });

      if (memberError) {
        setErro(
          "A comunidade foi criada, mas não foi possível registrar sua participação."
        );
        router.push(`/comunidades/${data.id}`);
        return;
      }

      router.push(`/comunidades/${data.id}`);
      router.refresh();
    } catch (error) {
      console.error("Erro ao criar comunidade:", error);
      setErro("Não foi possível criar a comunidade. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/comunidades"
          className="mb-6 inline-flex rounded-xl px-3 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50"
        >
          ← Voltar às comunidades
        </Link>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <span className="text-3xl" aria-hidden="true">🌐</span>
            <h1 className="mt-3 text-2xl font-bold">Criar comunidade</h1>
            <p className="mt-2 text-slate-600">
              Reúna pessoas que compartilham os mesmos interesses.
            </p>
          </div>

          <form onSubmit={criarComunidade} className="space-y-5">
            <div>
              <label htmlFor="nome" className="mb-2 block text-sm font-semibold">
                Nome
              </label>
              <input
                id="nome"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                maxLength={80}
                required
                placeholder="Ex.: Fotografia, Games, Jardinagem..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
              />
            </div>

            <div>
              <label
                htmlFor="descricao"
                className="mb-2 block text-sm font-semibold"
              >
                Descrição <span className="font-normal text-slate-500">(opcional)</span>
              </label>
              <textarea
                id="descricao"
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
                maxLength={500}
                rows={5}
                placeholder="Conte o que os membros vão encontrar nesta comunidade."
                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
              />
              <p className="mt-1 text-right text-xs text-slate-500">
                {descricao.length}/500
              </p>
            </div>

            {erro && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {erro}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link
                href="/comunidades"
                className="rounded-xl border border-slate-300 px-5 py-3 text-center font-semibold hover:bg-slate-50"
              >
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={salvando}
                className="rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {salvando ? "Criando..." : "Criar comunidade"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

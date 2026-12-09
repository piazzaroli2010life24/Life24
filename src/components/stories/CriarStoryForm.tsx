"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function CriarStoryForm() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [duracao, setDuracao] = useState<24 | 48>(24);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  function selecionarArquivo(event: ChangeEvent<HTMLInputElement>) {
    setArquivo(event.target.files?.[0] ?? null);
    setMensagem("");
  }

  async function publicarStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!arquivo) {
      setMensagem("Escolha uma imagem ou vídeo.");
      return;
    }

    if (!arquivo.type.startsWith("image/") && !arquivo.type.startsWith("video/")) {
      setMensagem("O arquivo precisa ser uma imagem ou vídeo.");
      return;
    }

    setEnviando(true);
    setMensagem("");

    const supabase = createClient();
    const {
      data: { user },
      error: erroUsuario,
    } = await supabase.auth.getUser();

    if (erroUsuario || !user) {
      setMensagem("Entre na sua conta para publicar um story.");
      setEnviando(false);
      return;
    }

    const extensao = arquivo.name.split(".").pop() || "bin";
    const caminho = `${user.id}/${crypto.randomUUID()}.${extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from("stories")
      .upload(caminho, arquivo, { upsert: false, contentType: arquivo.type });

    if (erroUpload) {
      setMensagem(`Não foi possível enviar o arquivo: ${erroUpload.message}`);
      setEnviando(false);
      return;
    }

    const { data: urlPublica } = supabase.storage
      .from("stories")
      .getPublicUrl(caminho);

    const agora = new Date();
    const expira = new Date(agora.getTime() + duracao * 60 * 60 * 1000);

    const { error: erroBanco } = await supabase.from("stories").insert({
      user_id: user.id,
      media_url: urlPublica.publicUrl,
      media_type: arquivo.type.startsWith("video/") ? "video" : "image",
      duration_hours: duracao,
      created_at: agora.toISOString(),
      expires_at: expira.toISOString(),
    });

    if (erroBanco) {
      // Limpa o arquivo enviado se o registro no banco falhar.
      await supabase.storage.from("stories").remove([caminho]);
      setMensagem(`Não foi possível salvar o story: ${erroBanco.message}`);
      setEnviando(false);
      return;
    }

    setArquivo(null);
    setDuracao(24);
    setMensagem("Story publicado com sucesso!");
    setEnviando(false);

    const campoArquivo = document.querySelector<HTMLInputElement>("#arquivo-story");
    if (campoArquivo) campoArquivo.value = "";
  }

  return (
    <form
      onSubmit={publicarStory}
      className="space-y-4 rounded-2xl border border-white/10 bg-slate-900 p-5 text-white shadow-lg"
    >
      <div>
        <h2 className="text-lg font-bold">Criar story</h2>
        <p className="mt-1 text-sm text-slate-400">
          Compartilhe uma imagem ou vídeo por 24 ou 48 horas.
        </p>
      </div>

      <label className="block text-sm font-medium">
        Imagem ou vídeo
        <input
          id="arquivo-story"
          type="file"
          accept="image/*,video/*"
          onChange={selecionarArquivo}
          className="mt-2 block w-full rounded-xl border border-white/10 bg-slate-800 p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-violet-600 file:px-3 file:py-2 file:font-semibold file:text-white"
        />
      </label>

      <label className="block text-sm font-medium">
        Duração
        <select
          value={duracao}
          onChange={(event) => setDuracao(Number(event.target.value) as 24 | 48)}
          className="mt-2 block w-full rounded-xl border border-white/10 bg-slate-800 p-3"
        >
          <option value={24}>24 horas</option>
          <option value={48}>48 horas</option>
        </select>
      </label>

      {mensagem && (
        <p role="status" className="text-sm text-violet-200">
          {mensagem}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="w-full rounded-xl bg-violet-600 px-4 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? "Publicando..." : "Publicar story"}
      </button>
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { criarAnuncio, type AcaoState } from "@/app/marketplace/actions";
import { CATEGORIAS, CONDICOES } from "@/lib/marketplace";

const estadoInicial: AcaoState = { erro: null };

const campo =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/60";
const rotulo = "mb-1.5 block text-sm font-medium text-zinc-200";

export default function NovoAnuncioForm() {
  const [estado, acao, pendente] = useActionState(criarAnuncio, estadoInicial);

  return (
    <form action={acao} className="space-y-5">
      <div>
        <label htmlFor="photo" className={rotulo}>
          Foto do produto
        </label>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className={`${campo} file:mr-3 file:rounded-lg file:border-0 file:bg-violet-600 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white`}
        />
        <p className="mt-1.5 text-xs text-zinc-500">
          JPEG, PNG, WEBP ou GIF, até 5MB.
        </p>
      </div>

      <div>
        <label htmlFor="image_url" className={rotulo}>
          Ou cole a URL de uma imagem
        </label>
        <input
          id="image_url"
          name="image_url"
          type="url"
          placeholder="https://…"
          className={campo}
        />
      </div>

      <div>
        <label htmlFor="title" className={rotulo}>
          Título *
        </label>
        <input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={120}
          placeholder="Ex.: Fone sem fio novo, lacrado"
          className={campo}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className={rotulo}>
            Preço (R$) *
          </label>
          <input
            id="price"
            name="price"
            required
            inputMode="decimal"
            placeholder="Ex.: 249,90"
            className={campo}
          />
          <p className="mt-1.5 text-xs text-zinc-500">
            Você recebe o preço menos a taxa: 5% no Pix, 9% no cartão.
          </p>
        </div>
        <div>
          <label htmlFor="category" className={rotulo}>
            Categoria *
          </label>
          <select id="category" name="category" required className={campo} defaultValue="">
            <option value="" disabled className="bg-[#11111a]">
              Escolha…
            </option>
            {CATEGORIAS.map((cat) => (
              <option key={cat} value={cat} className="bg-[#11111a]">
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="condition" className={rotulo}>
            Condição *
          </label>
          <select id="condition" name="condition" required className={campo} defaultValue="Novo">
            {CONDICOES.map((cond) => (
              <option key={cond} value={cond} className="bg-[#11111a]">
                {cond}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-[1fr_90px] gap-3">
          <div>
            <label htmlFor="city" className={rotulo}>
              Cidade
            </label>
            <input id="city" name="city" placeholder="Ex.: Itajubá" className={campo} />
          </div>
          <div>
            <label htmlFor="state" className={rotulo}>
              UF
            </label>
            <input
              id="state"
              name="state"
              maxLength={2}
              placeholder="MG"
              className={`${campo} uppercase`}
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={rotulo}>
          Descrição curta
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={2000}
          placeholder="Conte o essencial: estado, o que acompanha, motivo da venda…"
          className={campo}
        />
      </div>

      {estado.erro && (
        <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {estado.erro}
        </p>
      )}

      <button
        type="submit"
        disabled={pendente}
        className="w-full rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-wait disabled:opacity-60"
      >
        {pendente ? "Publicando…" : "Publicar anúncio"}
      </button>
    </form>
  );
}

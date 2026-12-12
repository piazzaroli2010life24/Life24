import Link from "next/link";
import LiveViewer from "@/components/live/LiveViewer";
import ProdutoFixadoLive from "@/components/marketplace/ProdutoFixadoLive";
import { createClient } from "@/lib/supabase/server";
import { iniciais, tempoRelativo } from "@/lib/format";

type PostComPerfil = {
  id: string;
  content: string | null;
  image_url: string | null;
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    full_name?: string;
  } | null;
};

const passos = [
  {
    numero: "1",
    titulo: "Abra o app no iPhone",
    texto: "Entre na sua conta do LIFE24h no app life24-mobile.",
  },
  {
    numero: "2",
    titulo: "Conecte os óculos Ray-Ban Meta",
    texto: "Ligue o Bluetooth, abra o app Meta AI e pareie os óculos Gen 2.",
  },
  {
    numero: "3",
    titulo: "Toque em Entrar ao vivo",
    texto: "O canal aparece aqui, nesta página, para todo mundo assistir.",
  },
];

export default async function Life24hPage({
  searchParams,
}: {
  searchParams: Promise<{ produto?: string }>;
}) {
  const { produto } = await searchParams;
  const supabase = await createClient();

  const { data: posts } = await supabase
    .from("posts")
    .select(
      "id, content, image_url, created_at, user_id, profiles (username, full_name)"
    )
    .order("created_at", { ascending: false })
    .limit(12);

  const momentos = ((posts ?? []) as unknown as PostComPerfil[]).filter(
    (post) => post.image_url
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#09090f] px-4 py-5 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1440px] min-w-0">
        <header className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/feed"
            className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
          >
            ← Voltar para o feed
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full bg-red-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
            </span>
            Ao vivo
          </span>
        </header>

        <section className="relative mb-7 overflow-hidden rounded-3xl border border-violet-300/10 bg-gradient-to-br from-[#241348] via-[#18112e] to-[#11111a] p-6 shadow-2xl shadow-violet-950/20 sm:p-10">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl"
          />

          <div className="relative">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-violet-200">
              Ray-Ban Meta · Gen 2
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              LIFE
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-teal-300 bg-clip-text text-transparent">
                24h
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300 sm:text-base">
              A vida acontece ao vivo, 24 horas por dia. Quem está com os
              óculos Ray-Ban Meta transmite direto da câmera dos óculos, e
              quem está aqui assiste em tempo real.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#ao-vivo"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 transition hover:bg-violet-500"
              >
                <span aria-hidden="true">▶</span> Ver ao vivo agora
              </a>
              <a
                href="#como-entrar"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-white/10"
              >
                Como transmitir
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-300">
                📸 {momentos.length}{" "}
                {momentos.length === 1 ? "momento" : "momentos"} da comunidade
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-300">
                🕶️ Câmera dos óculos
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-300">
                ⏱️ 24 horas por dia
              </span>
            </div>
          </div>
        </section>

        <section
          id="ao-vivo"
          aria-label="Canais ao vivo agora"
          className="mb-6 scroll-mt-6 rounded-2xl border border-white/10 bg-[#11111a] p-4 shadow-lg shadow-black/10 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                </span>
                Ao vivo agora
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Canais transmitindo neste momento
              </p>
            </div>
            <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-300">
              Sala life24h
            </span>
          </div>

          <div className="mt-5">
            <LiveViewer />
          </div>

          {produto && <ProdutoFixadoLive listingId={produto} />}

          <p className="mt-4 border-t border-white/5 pt-4 text-xs leading-5 text-zinc-500">
            A transmissão é feita pelo app do iPhone, com a câmera dos óculos
            Ray-Ban Meta. O vídeo aparece aqui automaticamente quando alguém
            entra ao vivo.
          </p>
        </section>

        <section
          id="como-entrar"
          aria-label="Como entrar ao vivo"
          className="mb-6 scroll-mt-6 rounded-2xl border border-white/10 bg-[#11111a] p-4 shadow-lg shadow-black/10 sm:p-5"
        >
          <h2 className="text-lg font-bold">Como entrar ao vivo</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Três passos para transmitir com os óculos
          </p>

          <div className="relative mt-6 grid gap-4 md:grid-cols-3">
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 top-9 hidden border-t border-dashed border-violet-400/25 md:block"
            />
            {passos.map((passo) => (
              <div
                key={passo.numero}
                className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-violet-400/30 hover:bg-white/[0.05]"
              >
                <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-lg font-bold text-white shadow-lg shadow-violet-950/40">
                  {passo.numero}
                </span>
                <h3 className="mt-3 font-semibold">{passo.titulo}</h3>
                <p className="mt-1 text-sm leading-6 text-zinc-400">
                  {passo.texto}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Últimos momentos">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                Comunidade
              </p>
              <h2 className="mt-1 text-2xl font-bold">Últimos momentos</h2>
              <p className="mt-1 text-sm text-zinc-400">
                As fotos mais recentes publicadas no feed
              </p>
            </div>
            {momentos.length > 0 && (
              <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
                {momentos.length}{" "}
                {momentos.length === 1 ? "foto" : "fotos"}
              </span>
            )}
          </div>

          {momentos.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-6 py-14 text-center">
              <div
                aria-hidden="true"
                className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-violet-500/10 text-2xl"
              >
                📸
              </div>
              <h3 className="font-semibold text-white">
                Ainda não há momentos publicados
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                Publique uma foto no feed do app ou da web e ela aparece aqui.
              </p>
              <Link
                href="/feed"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Ir para o feed
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {momentos.map((post) => {
                const nomeAutor =
                  post.profiles?.full_name ||
                  post.profiles?.username ||
                  "Pessoa";
                return (
                  <article
                    key={post.id}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#11111a] shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:border-violet-400/30"
                  >
                    <div className="relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.image_url ?? ""}
                        alt={post.content || "Foto publicada"}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                        {tempoRelativo(post.created_at)}
                      </span>
                    </div>
                    <div className="p-3">
                      <div className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-bold text-white"
                        >
                          {iniciais(nomeAutor)}
                        </span>
                        <p className="truncate text-sm font-semibold">
                          {nomeAutor}
                        </p>
                      </div>
                      {post.content ? (
                        <p className="mt-2 line-clamp-2 text-sm leading-5 text-zinc-400">
                          {post.content}
                        </p>
                      ) : null}
                      <p className="mt-2 text-xs text-zinc-500">
                        {new Date(post.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-10 border-t border-white/5 pt-6 pb-2 text-center text-xs text-zinc-500">
          LIFE24h — a vida acontece ao vivo, 24 horas por dia.
        </footer>
      </div>
    </main>
  );
}

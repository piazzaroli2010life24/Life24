import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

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

export default async function Life24hPage() {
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
          <span className="rounded-full bg-red-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-300">
            ● Ao vivo
          </span>
        </header>

        <section className="relative mb-7 overflow-hidden rounded-3xl border border-violet-300/10 bg-gradient-to-br from-[#241348] via-[#18112e] to-[#11111a] p-6 shadow-2xl shadow-violet-950/20 sm:p-8">
          <p className="mb-2 text-sm font-medium text-violet-200">
            Canais ao vivo com Ray-Ban Meta
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            LIFE24h
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-300 sm:text-base">
            A vida acontece ao vivo, 24 horas por dia. Quem está com os óculos
            Ray-Ban Meta transmite direto da câmera dos óculos, e quem está
            aqui assiste em tempo real.
          </p>
        </section>

        <section
          aria-label="Canais ao vivo agora"
          className="mb-6 rounded-2xl border border-white/10 bg-[#11111a] p-4 sm:p-5"
        >
          <h2 className="text-lg font-bold">Ao vivo agora</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Canais transmitindo neste momento
          </p>

          <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#09090f] px-6 py-10 text-center">
            <div
              aria-hidden="true"
              className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-red-500/10 text-2xl"
            >
              ●
            </div>
            <h3 className="font-semibold text-white">
              Nenhum canal ao vivo no momento
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
              Quando alguém entrar ao vivo com os óculos, o canal aparece
              aqui. A transmissão ao vivo começa no app do iPhone, não no
              navegador.
            </p>
          </div>
        </section>

        <section
          aria-label="Como entrar ao vivo"
          className="mb-6 rounded-2xl border border-white/10 bg-[#11111a] p-4 sm:p-5"
        >
          <h2 className="text-lg font-bold">Como entrar ao vivo</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Três passos para transmitir com os óculos
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {passos.map((passo) => (
              <div
                key={passo.numero}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500/20 text-lg font-bold text-violet-200">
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
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
            Comunidade
          </p>
          <h2 className="mt-1 text-2xl font-bold">Últimos momentos</h2>
          <p className="mt-1 text-sm text-zinc-400">
            As fotos mais recentes publicadas no feed
          </p>

          {momentos.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-6 py-14 text-center">
              <h3 className="font-semibold text-white">
                Ainda não há momentos publicados
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                Publique uma foto no feed do app ou da web e ela aparece aqui.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {momentos.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#11111a]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.image_url ?? ""}
                    alt={post.content || "Foto publicada"}
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                  <div className="p-3">
                    <p className="text-sm font-semibold">
                      {post.profiles?.full_name ||
                        post.profiles?.username ||
                        "Pessoa"}
                    </p>
                    {post.content ? (
                      <p className="mt-1 line-clamp-2 text-sm leading-5 text-zinc-400">
                        {post.content}
                      </p>
                    ) : null}
                    <p className="mt-2 text-xs text-zinc-500">
                      {new Date(post.created_at).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

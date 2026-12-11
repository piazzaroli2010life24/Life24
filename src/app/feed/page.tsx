import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CriarPostForm from "@/components/perfil/CriarPostForm";
import PostCard from "@/components/perfil/PostCard";
import BuscaELogout from "@/components/feed/BuscaELogout";

export type PostComPerfil = {
  id: string;
  content: string | null;
  image_url: string | null;
  created_at: string;
  user_id: string;
  profiles: {
    id: string;
    username: string;
    avatar_url: string | null;
    full_name?: string;
  } | null;
  likes: { user_id: string }[];
  comments: {
    id: string;
    content: string;
    created_at: string;
    user_id: string;
    profiles: {
      username: string;
      avatar_url: string | null;
      full_name?: string;
    } | null;
  }[];
};

const itensMenu = [
  { nome: "Perfil", icone: "👤", href: "/perfil" },
  { nome: "Amigos", icone: "👥", href: "/amigos" },
  { nome: "Fotos", icone: "📷", href: "/fotos" },
  { nome: "Chat", icone: "💬", href: "/chat" },
  { nome: "Grupo de IA", icone: "🤖", href: "/grupo-ia" },
  { nome: "Comunidades", icone: "🌐", href: "/comunidades" },
  { nome: "Reels", icone: "▶️", href: "/reels" },
  { nome: "Jogos", icone: "🎮", href: "/jogos" },
  { nome: "Marketplace", icone: "🛍️", href: "/marketplace" },
  { nome: "Life24h", icone: "✨", href: "/life24h" },
  { nome: "Segurança", icone: "🛡️", href: "/seguranca" },
  { nome: "Configurações", icone: "⚙️", href: "/configuracoes" },
];

function MenuLateral() {
  return (
    <aside className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#11111a] p-2.5 shadow-xl shadow-black/20">
      <div className="mb-3 rounded-xl bg-gradient-to-br from-violet-700 via-purple-600 to-fuchsia-600 p-3 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
          Navegação
        </p>
        <h2 className="mt-0.5 text-base font-bold">Sua comunidade</h2>
        <p className="mt-1 text-xs text-white/75">Tudo em um só lugar</p>
      </div>

      <nav
        aria-label="Menu principal"
        className="no-scrollbar flex gap-0.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
      >
        {itensMenu.map((item) => {
          const indisponivel = item.href === "#";
          const destaque = item.href === "/life24h";

          const conteudo = (
            <>
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm ${
                  destaque
                    ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-950/40"
                    : "bg-white/[0.06]"
                }`}
              >
                {item.icone}
              </span>
              <span className="whitespace-nowrap">{item.nome}</span>
              {destaque && (
                <span className="ml-auto hidden rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-300 lg:inline">
                  Ao vivo
                </span>
              )}
              {!destaque && !indisponivel && (
                <span className="ml-auto hidden text-zinc-600 transition group-hover:translate-x-1 group-hover:text-violet-300 lg:inline">
                  →
                </span>
              )}
              {indisponivel && (
                <span className="ml-auto hidden text-[10px] uppercase tracking-wider text-zinc-600 lg:inline">
                  Em breve
                </span>
              )}
            </>
          );

          if (indisponivel) {
            return (
              <span
                key={item.nome}
                aria-disabled="true"
                className="flex shrink-0 cursor-not-allowed items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-zinc-600 lg:w-full"
              >
                {conteudo}
              </span>
            );
          }

          return (
            <Link
              key={item.nome}
              href={item.href}
              className={`group flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition lg:w-full ${
                destaque
                  ? "border border-violet-400/25 bg-violet-500/10 text-white hover:bg-violet-500/15"
                  : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              {conteudo}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export default async function FeedPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: posts, error } = await supabase
    .from("posts")
    .select(
      `
      id,
      content,
      image_url,
      created_at,
      user_id,
      profiles (
        id,
        username,
        avatar_url,
        full_name
      ),
      likes (
        user_id
      ),
      comments (
        id,
        content,
        created_at,
        user_id,
        profiles (
          username,
          avatar_url,
          full_name
        )
      )
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao buscar posts:", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
  }

  // Busca stories ainda ativos.
  const { data: storiesData, error: storiesError } = await supabase
    .from("stories")
    .select("id, user_id, media_url, media_type, created_at, expires_at")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  if (storiesError) {
    console.error("Erro ao buscar stories:", storiesError.message);
  }

  // Busca os perfis dos autores dos stories separadamente.
  const storyUserIds = [
    ...new Set((storiesData ?? []).map((story) => story.user_id)),
  ];

  const { data: storyProfiles } =
    storyUserIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url")
          .in("id", storyUserIds)
      : { data: [] };

  const profilesById = new Map(
    (storyProfiles ?? []).map((profile) => [profile.id, profile])
  );

  const nome =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.username ||
    "por aqui";

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#09090f] px-4 py-4 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1440px] min-w-0">
        <BuscaELogout />

        <section
          aria-label="Stories"
          className="mt-4"
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold">Stories</h2>
            {(storiesData ?? []).length > 0 && (
              <span className="shrink-0 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
                {(storiesData ?? []).length}{" "}
                {(storiesData ?? []).length === 1 ? "ativo" : "ativos"}
              </span>
            )}
          </div>

          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            <Link
              href="/stories"
              aria-label="Criar um story"
              className="flex w-16 shrink-0 flex-col items-center gap-1.5"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-2xl text-white shadow-lg shadow-violet-950/40 ring-2 ring-violet-400/40 transition hover:scale-105">
                +
              </span>
              <span className="w-full truncate text-center text-xs text-zinc-300">
                Seu story
              </span>
            </Link>

            {(storiesData ?? []).map((story) => {
              const profile = profilesById.get(story.user_id);
              const nomeStory =
                profile?.full_name || profile?.username || "Pessoa";

              return (
                <Link
                  key={story.id}
                  href="/stories"
                  aria-label={`Abrir stories de ${nomeStory}`}
                  className="flex w-16 shrink-0 flex-col items-center gap-1.5"
                >
                  <span className="h-14 w-14 rounded-full bg-gradient-to-tr from-violet-500 via-fuchsia-500 to-amber-400 p-[3px] transition hover:scale-105">
                    <span className="block h-full w-full overflow-hidden rounded-full bg-[#09090f] ring-2 ring-[#11111a]">
                      {story.media_type === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={story.media_url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="grid h-full w-full place-items-center text-2xl text-white">
                          ▶
                        </span>
                      )}
                    </span>
                  </span>

                  <span className="w-full truncate text-center text-xs text-zinc-300">
                    {nomeStory}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <header className="relative mb-4 mt-3 overflow-hidden rounded-2xl border border-violet-300/10 bg-gradient-to-r from-[#241348] via-[#18112e] to-[#11111a] px-4 py-3 sm:px-5">
          <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-lg font-bold tracking-tight">
              Olá, {nome} <span aria-hidden="true">👋</span>
            </h1>
            <p className="hidden text-sm text-zinc-400 md:block">
              A vida acontece ao vivo.
            </p>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Link
                href="/life24h"
                className="inline-flex items-center gap-2 rounded-full bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-200 ring-1 ring-red-500/25 transition hover:bg-red-500/25"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
                </span>
                Canais ao vivo
              </Link>
              <Link
                href="/comunidades"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
              >
                🌐 Explorar comunidades
              </Link>
              <Link
                href="/notifications"
                aria-label="Ver notificações"
                title="Ver notificações"
                className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-base text-white transition hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                <span aria-hidden="true">🔔</span>
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-[#21143d] bg-violet-400"
                />
              </Link>
            </div>
          </div>
        </header>

        <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_240px]">
          <div className="min-w-0 lg:sticky lg:top-6">
            <MenuLateral />
          </div>

          <section
            aria-label="Feed de publicações"
            className="min-w-0 w-full"
          >
            <div className="mb-3 flex items-baseline gap-3">
              <h2 className="text-xl font-bold">Seu feed</h2>
              <p className="text-sm text-zinc-400">
                As publicações mais recentes
              </p>
            </div>

            <div
              id="criar-post"
              className="scroll-mt-6 rounded-2xl border border-white/10 bg-[#11111a] p-4 shadow-lg shadow-black/10"
            >
              <div className="mb-4 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/10 text-lg"
                >
                  ✍️
                </span>
                <div>
                  <h3 className="text-sm font-semibold">Criar publicação</h3>
                  <p className="text-xs text-zinc-500">
                    Compartilhe um momento com a comunidade
                  </p>
                </div>
              </div>
              <CriarPostForm />
            </div>

            <div className="mt-4 min-w-0 space-y-4">
              {posts && posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post as unknown as PostComPerfil}
                    currentUserId={user?.id}
                  />
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#11111a] px-6 py-14 text-center">
                  <div
                    className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-violet-500/10 text-2xl"
                    aria-hidden="true"
                  >
                    ✨
                  </div>
                  <h3 className="font-semibold text-white">
                    Ainda não há publicações
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                    Seja a primeira pessoa a compartilhar um momento com a
                    comunidade.
                  </p>
                  <a
                    href="#criar-post"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
                  >
                    Criar a primeira publicação
                  </a>
                </div>
              )}
            </div>
          </section>

          <aside className="hidden min-w-0 space-y-3 xl:block">
            <section className="relative overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-500/[0.12] via-[#11111a] to-[#11111a] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-red-500/15 text-base">
                  📺
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-red-300">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-400" />
                  </span>
                  Ao vivo
                </span>
              </div>
              <h2 className="text-sm font-semibold">LIFE24h ao vivo</h2>
              <p className="mt-1.5 text-[13px] leading-5 text-zinc-400">
                Canais transmitindo com os óculos Ray-Ban Meta, 24 horas por
                dia. Abra e assista em tempo real.
              </p>
              <Link
                href="/life24h"
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-violet-500"
              >
                Abrir canais ao vivo →
              </Link>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#11111a] p-4">
              <div className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-violet-500/10 text-base">
                💜
              </div>
              <h2 className="text-sm font-semibold">Bem-vindo à comunidade</h2>
              <p className="mt-1.5 text-[13px] leading-5 text-zinc-400">
                Aqui, cada momento pode virar uma boa conversa. Publique,
                interaja e acompanhe as novidades.
              </p>
            </section>

            <section className="rounded-2xl border border-violet-400/15 bg-violet-500/[0.07] p-4">
              <p className="text-[13px] font-semibold text-violet-200">
                Um espaço para compartilhar
              </p>
              <p className="mt-1.5 text-[13px] leading-5 text-zinc-400">
                Publique com respeito e ajude a tornar a comunidade acolhedora
                para todo mundo.
              </p>
            </section>

            <div className="rounded-2xl border border-white/10 bg-[#11111a] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                Dica do Conecta
              </p>
              <p className="mt-1.5 text-[13px] leading-5 text-zinc-300">
                Uma boa conversa começa com uma publicação. Que tal compartilhar
                algo do seu dia?
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

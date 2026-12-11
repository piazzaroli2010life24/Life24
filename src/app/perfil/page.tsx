import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function PerfilPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, full_name, bio, website, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const nome =
    profile?.full_name ||
    user.user_metadata?.full_name ||
    profile?.username ||
    user.user_metadata?.username ||
    "Seu perfil";

  const username =
    profile?.username || user.user_metadata?.username || "";

  const membroDesde = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date(user.created_at));

  const atalhos = [
    { nome: "Minhas fotos", icone: "📷", href: "/fotos" },
    { nome: "Amigos", icone: "👥", href: "/amigos" },
    { nome: "LIFE24h ao vivo", icone: "📺", href: "/life24h" },
    { nome: "Feed", icone: "📰", href: "/feed" },
  ];

  return (
    <main className="min-h-screen bg-[#09090f] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/feed"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <span aria-hidden="true">←</span> Voltar ao feed
        </Link>

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#11111a] shadow-2xl shadow-black/20">
          <div className="relative h-36 overflow-hidden bg-gradient-to-r from-violet-800 via-purple-700 to-fuchsia-700 sm:h-48">
            <div
              aria-hidden="true"
              className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-fuchsia-400/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-violet-400/30 blur-3xl"
            />
            <p className="absolute bottom-4 left-6 rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur sm:left-9">
              ✨ LIFE24h
            </p>
          </div>

          <div className="px-6 pb-8 sm:px-9">
            <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              {profile?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={`Foto de perfil de ${nome}`}
                  className="h-28 w-28 rounded-full border-4 border-[#11111a] bg-[#1b1b26] object-cover sm:h-32 sm:w-32"
                />
              ) : (
                <div
                  aria-label="Sem foto de perfil"
                  className="grid h-28 w-28 place-items-center rounded-full border-4 border-[#11111a] bg-violet-500/20 text-4xl font-bold text-violet-200 sm:h-32 sm:w-32"
                >
                  {nome.charAt(0).toUpperCase()}
                </div>
              )}

              <Link
                href="/perfil/editar"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                Editar perfil
              </Link>
            </div>

            <div className="mt-5">
              <h1 className="text-2xl font-bold sm:text-3xl">{nome}</h1>
              {username && (
                <p className="mt-1 text-sm text-zinc-400">@{username}</p>
              )}
              <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                <span aria-hidden="true">📅</span> Membro desde {membroDesde}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {atalhos.map((atalho) => (
                <Link
                  key={atalho.href}
                  href={atalho.href}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-violet-400/30 hover:bg-violet-500/10 hover:text-white"
                >
                  <span aria-hidden="true">{atalho.icone}</span>
                  {atalho.nome}
                </Link>
              ))}
            </div>

            <div className="mt-7 border-t border-white/10 pt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Sobre mim
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-200">
                {profile?.bio || "Você ainda não adicionou uma biografia."}
              </p>

              {profile?.website && (
                <a
                  href={
                    profile.website.startsWith("http")
                      ? profile.website
                      : `https://${profile.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block break-all text-sm text-violet-300 underline decoration-violet-300/40 underline-offset-4 hover:text-violet-200"
                >
                  {profile.website}
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

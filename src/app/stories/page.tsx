import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CriarStoryForm from "@/components/stories/CriarStoryForm";

export default async function StoriesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: storiesData, error } = await supabase
    .from("stories")
    .select("id, user_id, media_url, media_type, created_at, expires_at")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  const userIds = [
    ...new Set((storiesData ?? []).map((story) => story.user_id)),
  ];

  const { data: profilesData, error: profilesError } =
    userIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url")
          .in("id", userIds)
      : { data: [], error: null };

  if (error) {
    console.error("Erro ao buscar stories:", error.message);
  }

  if (profilesError) {
    console.error("Erro ao buscar perfis:", profilesError.message);
  }

  const profilesById = new Map(
    (profilesData ?? []).map((profile) => [profile.id, profile])
  );

  const stories = (storiesData ?? []).map((story) => ({
    ...story,
    profile: profilesById.get(story.user_id) ?? null,
  }));

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-violet-300">Conecta</p>
            <h1 className="text-3xl font-bold">Stories</h1>
          </div>

          <Link
            href="/feed"
            className="rounded-xl border border-white/10 px-4 py-2 text-sm transition hover:bg-white/10"
          >
            Voltar ao feed
          </Link>
        </header>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
          <section aria-label="Stories recentes">
            <h2 className="mb-4 text-lg font-semibold">Stories recentes</h2>

            {error ? (
              <p
                role="alert"
                className="rounded-xl bg-red-950 p-4 text-red-200"
              >
                Não foi possível carregar os stories. Confira o terminal do
                servidor para ver os detalhes do erro.
              </p>
            ) : stories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center">
                <p className="font-semibold">Ainda não há stories ativos.</p>
                <p className="mt-2 text-sm text-slate-400">
                  Publique o primeiro story da comunidade.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {stories.map((story) => {
                  const nome =
                    story.profile?.full_name ||
                    story.profile?.username ||
                    "Pessoa";

                  return (
                    <article
                      key={story.id}
                      className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900"
                    >
                      <div className="aspect-[3/4] bg-black">
                        {story.media_type === "video" ? (
                          <video
                            src={story.media_url}
                            controls
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={story.media_url}
                            alt={`Story de ${nome}`}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <div className="p-3">
                        <p className="truncate font-medium">{nome}</p>
                        <p className="text-xs text-slate-400">
                          {story.user_id === user?.id ? "Seu story" : "Story"}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <aside>
            {user ? (
              <CriarStoryForm />
            ) : (
              <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
                <p>Entre na sua conta para publicar um story.</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

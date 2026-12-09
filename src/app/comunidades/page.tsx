import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BotaoParticipacao from "@/components/comunidades/BotaoParticipacao";

export default async function ComunidadesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: communities, error } = await supabase
    .from("communities")
    .select("id, name, description, created_at")
    .order("created_at", { ascending: false });

  const { data: memberships, error: membershipsError } = await supabase
    .from("community_members")
    .select("community_id")
    .eq("user_id", user.id);

  if (error) {
    console.error("Erro ao buscar comunidades:", error.message);
  }

  if (membershipsError) {
    console.error("Erro ao buscar participações:", membershipsError.message);
  }

  const membershipIds = new Set(
    (memberships ?? []).map((membership) => membership.community_id)
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/feed"
          className="mb-6 inline-flex rounded-xl px-3 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50"
        >
          ← Voltar ao feed
        </Link>

        <header className="mb-6 rounded-3xl bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-500 p-6 text-white shadow-lg sm:p-8">
          <h1 className="text-3xl font-bold">Comunidades 🌐</h1>
          <p className="mt-2 text-white/85">
            Encontre pessoas que compartilham seus interesses.
          </p>
        </header>

        <Link
          href="/comunidades/criar"
          className="inline-flex rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white hover:bg-violet-800"
        >
          + Criar comunidade
        </Link>

        {error ? (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            Não foi possível carregar as comunidades. Confira se as tabelas e
            políticas do Supabase estão configuradas.
          </p>
        ) : communities?.length ? (
          <section className="mt-6 grid gap-4 sm:grid-cols-2">
            {communities.map((community) => (
              <article
                key={community.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-lg font-bold">{community.name}</h2>

                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                  {community.description || "Sem descrição ainda."}
                </p>

                <Link
                  href={`/comunidades/${community.id}`}
                  className="mt-4 inline-flex font-semibold text-violet-700 hover:text-violet-900"
                >
                  Ver comunidade →
                </Link>

                <BotaoParticipacao
                  communityId={community.id}
                  isMember={membershipIds.has(community.id)}
                />
              </article>
            ))}
          </section>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            Ainda não há comunidades. Crie a primeira!
          </p>
        )}

        {membershipsError && (
          <p className="mt-4 text-sm text-red-600">
            Não foi possível carregar suas participações. Os botões podem não
            mostrar seu estado atualizado.
          </p>
        )}
      </div>
    </main>
  );
}

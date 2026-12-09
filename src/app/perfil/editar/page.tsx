import Link from "next/link";
import { redirect } from "next/navigation";

import EditarPerfilForm from "@/components/perfil/EditarPerfilForm";
import { createClient } from "@/lib/supabase/server";

export default async function EditarPerfilPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, username, full_name, bio, website, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Erro ao carregar perfil:", profileError.message);

    return (
      <main className="min-h-screen bg-[#09090f] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
          <h1 className="text-xl font-semibold">Não foi possível carregar o perfil</h1>
          <p className="mt-2 text-sm text-red-200">
            Ocorreu um erro ao buscar seus dados. Tente novamente mais tarde.
          </p>
          <Link
            href="/perfil"
            className="mt-4 inline-block text-sm font-semibold text-violet-300 hover:text-violet-200"
          >
            Voltar ao perfil
          </Link>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#09090f] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-[#11111a] p-6">
          <h1 className="text-xl font-semibold">Perfil não encontrado</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Não encontramos um perfil associado à sua conta.
          </p>
          <Link
            href="/perfil"
            className="mt-4 inline-block text-sm font-semibold text-violet-300 hover:text-violet-200"
          >
            Voltar ao perfil
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-8 flex items-center gap-2 text-sm text-zinc-400">
          <Link href="/feed" className="transition hover:text-violet-300">
            Início
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/perfil" className="transition hover:text-violet-300">
            Meu perfil
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200">Editar perfil</span>
        </nav>

        <header className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
            Sua conta Conecta
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Edite seu perfil
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">
            Mantenha suas informações atualizadas para que seus amigos possam
            conhecer melhor você.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl border border-white/10 bg-[#11111a] p-5 shadow-xl shadow-black/20 sm:p-8">
            <div className="mb-7 border-b border-white/10 pb-5">
              <h2 className="text-lg font-semibold">Informações do perfil</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Atualize os dados que aparecem no seu perfil.
              </p>
            </div>

            <EditarPerfilForm profile={profile} />
          </section>

          <aside className="space-y-4">
            <section className="rounded-2xl border border-violet-400/20 bg-violet-500/[0.08] p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-xl">
                ✨
              </div>
              <h2 className="font-semibold">Um perfil que representa você</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Use uma foto e uma descrição que ajudem seus amigos a reconhecer
                e conhecer você.
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#11111a] p-5">
              <h2 className="font-semibold">Dica de privacidade</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Evite compartilhar informações sensíveis, como endereço,
                documentos ou dados financeiros, na sua descrição.
              </p>
            </section>

            <Link
              href="/seguranca"
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#11111a] p-5 transition hover:border-violet-400/40 hover:bg-white/[0.04]"
            >
              <span>
                <span className="block font-semibold">Segurança da conta</span>
                <span className="mt-1 block text-sm text-zinc-400">
                  Revise suas opções de segurança
                </span>
              </span>
              <span aria-hidden="true" className="text-violet-300">
                →
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

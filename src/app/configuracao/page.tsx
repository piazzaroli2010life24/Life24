import Link from "next/link";

const settings = [
  {
    icon: "👤",
    title: "Informações pessoais",
    description: "Edite seu nome, e-mail e outros dados da conta.",
    action: "Editar informações",
  },
  {
    icon: "🔔",
    title: "Notificações",
    description: "Escolha quais avisos deseja receber.",
    action: "Gerenciar notificações",
  },
  {
    icon: "🎨",
    title: "Aparência",
    description: "Personalize o tema e a exibição da plataforma.",
    action: "Personalizar",
    status: "Tema escuro",
  },
  {
    icon: "🌐",
    title: "Idioma e região",
    description: "Defina o idioma e as preferências regionais.",
    action: "Alterar preferências",
    status: "Português (Brasil)",
  },
  {
    icon: "🔒",
    title: "Privacidade",
    description: "Controle quem pode ver suas informações e publicações.",
    action: "Gerenciar privacidade",
  },
  {
    icon: "♿",
    title: "Acessibilidade",
    description: "Ajuste opções para uma experiência mais confortável.",
    action: "Ajustar opções",
  },
];

export default function ConfiguracoesPage() {
  return (
    <main className="min-h-screen bg-[#0b0d12] text-white">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-6 space-y-2">
            <Link
              href="/feed"
              className="block rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
            >
              🏠 <span className="ml-2">Início</span>
            </Link>
            <Link
              href="/amigos"
              className="block rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
            >
              👥 <span className="ml-2">Amigos</span>
            </Link>
            <Link
              href="/reels"
              className="block rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
            >
              🎬 <span className="ml-2">Reels</span>
            </Link>
            <Link
              href="/jogos"
              className="block rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
            >
              🎮 <span className="ml-2">Jogos</span>
            </Link>
            <Link
              href="/marketplace"
              className="block rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
            >
              🛍️ <span className="ml-2">Marketplace</span>
            </Link>
            <Link
              href="/seguranca"
              className="block rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 hover:text-white"
            >
              🔒 <span className="ml-2">Segurança</span>
            </Link>
            <Link
              href="/configuracoes"
              className="block rounded-xl bg-violet-500/15 px-4 py-3 text-sm font-medium text-violet-300"
            >
              ⚙️ <span className="ml-2">Configurações</span>
            </Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="mb-6">
            <p className="text-sm text-violet-300">Personalize sua experiência</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Configurações
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
              Gerencie suas preferências de conta e adapte a plataforma ao seu
              jeito.
            </p>
          </header>

          <div className="mb-6 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-950/60 to-[#11131b] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-violet-300">Sua conta</p>
                <h2 className="mt-1 text-lg font-semibold">
                  Preferências pessoais
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  As alterações feitas aqui são apenas uma demonstração visual.
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/20 text-xl">
                ⚙️
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {settings.map((setting) => (
              <article
                key={setting.title}
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-violet-400/30"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-xl">
                    {setting.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-semibold">{setting.title}</h2>
                      {setting.status && (
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-gray-300">
                          {setting.status}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 min-h-10 text-sm leading-5 text-gray-400">
                      {setting.description}
                    </p>

                    <button
                      type="button"
                      className="mt-4 rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-200 transition hover:bg-violet-500/20"
                    >
                      {setting.action}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="font-semibold">Ações da conta</h2>
            <p className="mt-2 text-sm leading-6 text-gray-400">
              Você também pode revisar as opções de segurança ou sair da sua
              conta neste dispositivo.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/seguranca"
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
              >
                Ir para segurança
              </Link>
              <button
                type="button"
                className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
              >
                Sair da conta
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-gray-500">
            Demonstração visual. As opções ainda não estão conectadas à conta ou
            ao Supabase.
          </p>
        </section>
      </div>
    </main>
  );
}

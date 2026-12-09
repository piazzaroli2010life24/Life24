import Link from "next/link";

const securityItems = [
  {
    icon: "🔑",
    title: "Alterar senha",
    description: "Atualize sua senha para manter sua conta protegida.",
    action: "Alterar senha",
  },
  {
    icon: "👆",
    title: "Biometria",
    description: "Use sua impressão digital ou reconhecimento facial para entrar.",
    action: "Configurar",
    status: "Desativada",
  },
  {
    icon: "🛡️",
    title: "Autenticação em duas etapas",
    description: "Adicione uma etapa extra de verificação ao fazer login.",
    action: "Ativar",
    status: "Recomendada",
  },
  {
    icon: "📱",
    title: "Dispositivos conectados",
    description: "Confira onde sua conta está conectada.",
    action: "Ver dispositivos",
    status: "2 dispositivos",
  },
  {
    icon: "🔔",
    title: "Alertas de login",
    description: "Receba um aviso quando houver um novo acesso à sua conta.",
    action: "Gerenciar alertas",
    status: "Ativados",
  },
  {
    icon: "📋",
    title: "Atividade de segurança",
    description: "Revise alterações recentes e acessos à sua conta.",
    action: "Ver atividade",
  },
];

export default function SegurancaPage() {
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
              className="block rounded-xl bg-violet-500/15 px-4 py-3 text-sm font-medium text-violet-300"
            >
              🔒 <span className="ml-2">Segurança</span>
            </Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="mb-6">
            <p className="text-sm text-violet-300">Proteja sua conta</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Segurança
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-400">
              Gerencie suas opções de acesso, acompanhe dispositivos e revise a
              atividade de segurança da sua conta.
            </p>
          </header>

          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.06] p-5 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-2xl">
              ✓
            </div>
            <div>
              <h2 className="font-semibold">Sua conta está protegida</h2>
              <p className="mt-1 text-sm text-gray-400">
                Ative a autenticação em duas etapas para adicionar mais uma
                camada de proteção.
              </p>
            </div>
            <span className="sm:ml-auto sm:whitespace-nowrap sm:text-sm sm:text-emerald-300">
              Proteção básica
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {securityItems.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-violet-400/30"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-xl">
                    {item.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-semibold">{item.title}</h2>
                      {item.status && (
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-gray-300">
                          {item.status}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 min-h-10 text-sm leading-5 text-gray-400">
                      {item.description}
                    </p>

                    <button
                      type="button"
                      className="mt-4 rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-200 transition hover:bg-violet-500/20"
                    >
                      {item.action}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="font-semibold">Dicas para manter sua conta segura</h2>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-400">
              <li>• Use uma senha forte e diferente das suas outras contas.</li>
              <li>• Nunca compartilhe códigos de verificação com outras pessoas.</li>
              <li>• Saia da sua conta em dispositivos que não reconhece.</li>
            </ul>
          </div>

          <p className="mt-6 text-center text-xs text-gray-500">
            Demonstração visual. As configurações e os botões ainda não estão
            conectados à autenticação ou ao Supabase.
          </p>
        </section>
      </div>
    </main>
  );
}

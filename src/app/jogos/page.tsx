import Link from "next/link";

const games = [
  {
    title: "Stardew Valley",
    category: "Simulação · Relaxante",
    players: "2,4 mil jogando",
    image:
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=85",
    color: "from-emerald-500/30",
  },
  {
    title: "Corrida Neon",
    category: "Corrida · Arcade",
    players: "1,8 mil jogando",
    image:
      "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=900&q=85",
    color: "from-fuchsia-500/30",
  },
  {
    title: "Aventura Pixel",
    category: "Aventura · Indie",
    players: "956 jogando",
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=85",
    color: "from-amber-500/30",
  },
  {
    title: "Arena de Batalha",
    category: "Ação · Competitivo",
    players: "3,1 mil jogando",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=85",
    color: "from-sky-500/30",
  },
  {
    title: "Mundo Fantástico",
    category: "RPG · Fantasia",
    players: "1,2 mil jogando",
    image:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=85",
    color: "from-violet-500/30",
  },
  {
    title: "Futebol de Rua",
    category: "Esportes · Multiplayer",
    players: "784 jogando",
    image:
      "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=900&q=85",
    color: "from-lime-500/30",
  },
];

const friends = [
  { name: "Marina Costa", status: "Jogando Corrida Neon", initials: "MC" },
  { name: "Lucas Alves", status: "Online agora", initials: "LA" },
  { name: "Rafa Lima", status: "Jogando Arena de Batalha", initials: "RL" },
];

export default function JogosPage() {
  return (
    <main className="min-h-screen bg-[#0b0d12] text-white">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {/* Navegação lateral */}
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
              className="block rounded-xl bg-violet-500/15 px-4 py-3 text-sm font-medium text-violet-300"
            >
              🎮 <span className="ml-2">Jogos</span>
            </Link>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm font-semibold">Convide seus amigos</p>
              <p className="mt-2 text-xs leading-5 text-gray-400">
                Descubra o que eles estão jogando e encontrem um jogo para
                jogar juntos.
              </p>
              <Link
                href="/amigos"
                className="mt-4 inline-block text-sm font-medium text-violet-300 hover:text-violet-200"
              >
                Ver amigos →
              </Link>
            </div>
          </div>
        </aside>

        {/* Conteúdo principal */}
        <section className="min-w-0 flex-1">
          <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-violet-300">Sua próxima partida começa aqui</p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight">Jogos</h1>
            </div>

            <label className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 sm:max-w-xs">
              <span aria-hidden="true">🔎</span>
              <input
                type="search"
                placeholder="Buscar jogos..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
                aria-label="Buscar jogos"
              />
            </label>
          </header>

          {/* Destaque */}
          <div className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950 via-[#19142b] to-[#10121a] p-6 sm:p-9">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="relative max-w-xl">
              <span className="rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1 text-xs font-medium text-violet-200">
                ✨ DESTAQUE DA COMUNIDADE
              </span>
              <h2 className="mt-5 text-2xl font-bold sm:text-4xl">
                Encontre seu próximo jogo favorito
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-gray-300">
                Explore sugestões, veja o que seus amigos estão jogando e
                descubra novas aventuras.
              </p>
              <a
                href="#catalogo"
                className="mt-6 inline-flex rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold transition hover:bg-violet-400"
              >
                Explorar jogos
              </a>
            </div>
          </div>

          {/* Categorias demonstrativas */}
          <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
            {["Todos", "Aventura", "Ação", "Corrida", "RPG", "Casual"].map(
              (category, index) => (
                <button
                  key={category}
                  type="button"
                  className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                    index === 0
                      ? "bg-white text-gray-900"
                      : "border border-white/10 bg-white/[0.03] text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {category}
                </button>
              ),
            )}
          </div>

          <div className="grid gap-7 xl:grid-cols-[1fr_280px]">
            <div id="catalogo">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Descubra jogos</h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Uma seleção para explorar — conteúdo de demonstração.
                  </p>
                </div>
                <span className="hidden text-sm text-gray-500 sm:block">
                  {games.length} jogos
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {games.map((game) => (
                  <article
                    key={game.title}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] transition hover:-translate-y-1 hover:border-violet-400/40"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-gray-800">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={game.image}
                        alt={`Imagem ilustrativa de ${game.title}`}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div
                        className={`absolute inset-0 bg-gradient-to-t ${game.color} to-transparent`}
                      />
                      <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-xs text-white backdrop-blur">
                        Em destaque
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold">{game.title}</h3>
                          <p className="mt-1 text-xs text-gray-400">
                            {game.category}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Salvar ${game.title}`}
                          title="Salvar jogo"
                          className="rounded-lg border border-white/10 px-2.5 py-1.5 text-sm text-gray-300 transition hover:bg-white/10"
                        >
                          ♡
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="text-xs text-gray-400">
                          ● {game.players}
                        </span>
                        <button
                          type="button"
                          className="rounded-lg bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25"
                        >
                          Ver jogo
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Atividade dos amigos */}
            <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <h2 className="font-semibold">Amigos jogando</h2>
              <p className="mt-1 text-xs text-gray-400">
                Veja quem está online
              </p>

              <div className="mt-5 space-y-4">
                {friends.map((friend) => (
                  <div key={friend.name} className="flex items-center gap-3">
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold">
                      {friend.initials}
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#15161d] bg-emerald-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{friend.name}</p>
                      <p className="truncate text-xs text-gray-400">
                        {friend.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/amigos"
                className="mt-5 block rounded-xl border border-white/10 px-4 py-2.5 text-center text-sm text-gray-300 transition hover:bg-white/5"
              >
                Ver todos os amigos
              </Link>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}

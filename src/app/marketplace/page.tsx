import Link from "next/link";

const products = [
  {
    name: "Fone sem fio Pulse",
    category: "Eletrônicos",
    price: "R$ 249,90",
    oldPrice: "R$ 319,90",
    condition: "Novo",
    location: "São Paulo, SP",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
    badge: "Oferta",
  },
  {
    name: "Câmera instantânea",
    category: "Fotografia",
    price: "R$ 389,00",
    oldPrice: "",
    condition: "Usado — ótimo estado",
    location: "Curitiba, PR",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85",
    badge: "Popular",
  },
  {
    name: "Tênis urbano",
    category: "Moda",
    price: "R$ 199,90",
    oldPrice: "",
    condition: "Novo",
    location: "Rio de Janeiro, RJ",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    badge: "",
  },
  {
    name: "Cadeira de escritório",
    category: "Casa e escritório",
    price: "R$ 450,00",
    oldPrice: "R$ 520,00",
    condition: "Usado — bom estado",
    location: "Belo Horizonte, MG",
    image:
      "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=900&q=85",
    badge: "Oferta",
  },
  {
    name: "Relógio clássico",
    category: "Acessórios",
    price: "R$ 279,00",
    oldPrice: "",
    condition: "Novo",
    location: "Porto Alegre, RS",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
    badge: "",
  },
  {
    name: "Mochila para viagem",
    category: "Acessórios",
    price: "R$ 159,90",
    oldPrice: "",
    condition: "Novo",
    location: "Recife, PE",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
    badge: "Popular",
  },
];

const categories = [
  "Todos",
  "Eletrônicos",
  "Moda",
  "Casa e escritório",
  "Acessórios",
  "Fotografia",
];

export default function MarketplacePage() {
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
              className="block rounded-xl bg-violet-500/15 px-4 py-3 text-sm font-medium text-violet-300"
            >
              🛍️ <span className="ml-2">Marketplace</span>
            </Link>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm font-semibold">Venda na comunidade</p>
              <p className="mt-2 text-xs leading-5 text-gray-400">
                Publique um anúncio e mostre seu produto para outras pessoas.
              </p>
              <button
                type="button"
                className="mt-4 w-full rounded-xl bg-violet-500 px-3 py-2.5 text-sm font-semibold transition hover:bg-violet-400"
              >
                + Criar anúncio
              </button>
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-violet-300">
                Encontre algo especial perto de você
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight">
                Marketplace
              </h1>
            </div>

            <label className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 sm:max-w-sm">
              <span aria-hidden="true">🔎</span>
              <input
                type="search"
                placeholder="Buscar produtos..."
                aria-label="Buscar produtos"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
              />
            </label>
          </header>

          <div className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950 via-[#19142b] to-[#10121a] p-6 sm:p-9">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
            <div className="relative max-w-xl">
              <span className="rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1 text-xs font-medium text-violet-200">
                COMPRE E VENDA NA COMUNIDADE
              </span>
              <h2 className="mt-5 text-2xl font-bold sm:text-4xl">
                Dê uma nova vida a algo especial
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-gray-300">
                Explore produtos de outras pessoas e encontre boas oportunidades
                em um só lugar.
              </p>
              <button
                type="button"
                className="mt-6 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold transition hover:bg-violet-400"
              >
                Criar anúncio
              </button>
            </div>
          </div>

          <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
            {categories.map((category, index) => (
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
            ))}
          </div>

          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-semibold">Produtos para você</h2>
              <p className="mt-1 text-sm text-gray-400">
                Anúncios de demonstração, sem transações reais.
              </p>
            </div>
            <button
              type="button"
              className="hidden rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 sm:block"
            >
              ⇅ Mais recentes
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.name}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] transition hover:-translate-y-1 hover:border-violet-400/40"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={`Imagem ilustrativa: ${product.name}`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {product.badge && (
                    <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur">
                      {product.badge === "Oferta" ? "🏷️ Oferta" : "🔥 Popular"}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Salvar ${product.name}`}
                    title="Salvar produto"
                    className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/50 px-2.5 py-1.5 text-white backdrop-blur transition hover:bg-black/70"
                  >
                    ♡
                  </button>
                </div>

                <div className="p-4">
                  <p className="text-xs text-gray-400">{product.category}</p>
                  <h3 className="mt-1 font-semibold">{product.name}</h3>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-lg font-bold">{product.price}</span>
                    {product.oldPrice && (
                      <span className="text-xs text-gray-500 line-through">
                        {product.oldPrice}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    {product.condition} · {product.location}
                  </p>

                  <button
                    type="button"
                    className="mt-4 w-full rounded-xl border border-violet-400/20 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/20"
                  >
                    Ver anúncio
                  </button>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center text-xs leading-5 text-gray-400">
            Página de demonstração: produtos, preços e localizações são
            fictícios. Nenhuma compra ou anúncio é processado.
          </p>
        </section>
      </div>
    </main>
  );
}

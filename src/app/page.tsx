'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUser(data.user)
      setLoading(false)
    }

    getUser()
  }, [supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    router.refresh()
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0b0d12] text-gray-300">
        <p>Carregando...</p>
      </main>
    )
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#0b0d12] text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Página inicial">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-lg font-bold shadow-lg shadow-violet-950/40">
            C
          </span>
          <span className="text-lg font-bold tracking-tight">Conecta</span>
          <span className="hidden rounded-full border border-violet-300/25 bg-violet-500/10 px-2.5 py-1 text-[11px] font-semibold text-violet-200 sm:inline">
            LIFE24h
          </span>
        </Link>

        {!user && (
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5 hover:text-white"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-400"
            >
              Cadastrar
            </Link>
          </nav>
        )}
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 py-16 sm:px-8">
        <div className="grid w-full items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="inline-flex rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1.5 text-xs font-medium text-violet-200">
              ✨ Um espaço para se conectar
            </span>

            <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Suas conexões,
              <span className="block bg-gradient-to-r from-violet-300 to-indigo-300 bg-clip-text text-transparent">
                seus interesses,
              </span>
              tudo em um só lugar.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-gray-400 sm:text-lg">
              Compartilhe momentos, acompanhe seus amigos, descubra vídeos,
              jogue e explore novidades da comunidade.
            </p>

            {user ? (
              <div className="mt-8">
                <p className="text-gray-300">
                  Você está logado como{' '}
                  <strong className="text-white">{user.email}</strong>
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/feed"
                    className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold transition hover:bg-violet-400"
                  >
                    Ir para o Feed
                  </Link>
                  <Link
                    href="/life24h"
                    className="inline-flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-6 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
                    </span>
                    Ver ao vivo
                  </Link>
                  <Link
                    href="/amigos"
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-gray-200 transition hover:bg-white/[0.08]"
                  >
                    Amigos
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    Sair
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold transition hover:bg-violet-400"
                >
                  Criar minha conta
                </Link>
                <Link
                  href="/login"
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-gray-200 transition hover:bg-white/[0.08]"
                >
                  Já tenho uma conta
                </Link>
              </div>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute inset-4 rounded-[2rem] bg-violet-500/20 blur-2xl" />

            <div className="relative rounded-[2rem] border border-white/10 bg-[#12141c]/90 p-5 shadow-2xl shadow-black/30 backdrop-blur sm:p-7">
              <div className="relative mb-5 overflow-hidden rounded-2xl border border-white/10">
                <video
                  src="/hero-oculos.mp4"
                  poster="/hero-oculos.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="aspect-video w-full object-cover"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                  Ao vivo
                </span>
                <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-8 text-sm font-medium text-white">
                  Você transmite com os óculos. Quem você ama assiste ao vivo.
                </p>
              </div>

              <div className="border-b border-white/10 pb-5">
                <p className="text-sm font-semibold">Sua comunidade</p>
                <p className="mt-1 text-xs text-gray-500">
                  Um resumo do que você pode explorar
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-400/10 text-xl">
                    📰
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Feed</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Veja novidades e publicações
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-400/10 text-xl">
                    🎬
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Reels</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Descubra vídeos curtos
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 text-xl">
                    🎮
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Jogos e Marketplace</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Explore, divirta-se e descubra
                    </p>
                  </div>
                </div>

                <Link
                  href="/life24h"
                  className="flex items-center gap-4 rounded-2xl border border-red-400/20 bg-red-500/[0.07] p-4 transition hover:border-red-400/40 hover:bg-red-500/[0.12]"
                >
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/15 text-xl">
                    📺
                    <span className="absolute -right-1 -top-1 flex h-3 w-3">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">LIFE24h ao vivo</p>
                    <p className="mt-1 text-xs text-gray-500">
                      Canais ao vivo com os óculos Ray-Ban Meta
                    </p>
                  </div>
                  <span aria-hidden="true" className="text-gray-500">→</span>
                </Link>
              </div>

              <div className="mt-5 rounded-2xl bg-gradient-to-r from-violet-500/15 to-indigo-500/10 p-4">
                <p className="text-sm font-medium">Tudo começa com uma conexão.</p>
                <p className="mt-1 text-xs text-gray-400">
                  Entre ou crie sua conta para continuar.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-violet-300/15 bg-gradient-to-br from-[#241348] via-[#18112e] to-[#11111a] p-6 shadow-2xl shadow-violet-950/30 sm:p-10">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl"
          />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-red-500/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-red-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
                </span>
                Canais ao vivo
              </p>
              <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                LIFE24h — a vida acontece ao vivo
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-300 sm:text-base">
                Quem está com os óculos Ray-Ban Meta transmite direto da
                câmera dos óculos, 24 horas por dia. Abra os canais e assista
                em tempo real, sem instalar nada.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-300">
                  🕶️ Ray-Ban Meta Gen 2
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-300">
                  📡 Transmissão em tempo real
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-300">
                  ⏱️ 24 horas por dia
                </span>
              </div>
            </div>
            <Link
              href="/life24h"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:bg-violet-500"
            >
              Abrir canais ao vivo →
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5 px-5 py-6 text-center text-xs text-gray-500">
        <div className="mx-auto mb-3 flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link href="/feed" className="transition hover:text-zinc-300">
            Feed
          </Link>
          <Link href="/life24h" className="transition hover:text-zinc-300">
            LIFE24h ao vivo
          </Link>
          <Link href="/comunidades" className="transition hover:text-zinc-300">
            Comunidades
          </Link>
          <Link href="/login" className="transition hover:text-zinc-300">
            Entrar
          </Link>
        </div>
        © {new Date().getFullYear()} Conecta. Feito para aproximar pessoas.
      </footer>
    </main>
  )
}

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
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-lg font-bold">
            C
          </span>
          <span className="text-lg font-bold tracking-tight">Conecta</span>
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

      <footer className="relative z-10 border-t border-white/5 px-5 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Conecta. Feito para aproximar pessoas.
      </footer>
    </main>
  )
}

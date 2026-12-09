'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(`Erro: ${error.message}`)
      setLoading(false)
      return
    }

    setMessage('Login realizado com sucesso! Redirecionando...')
    router.push('/feed')
    router.refresh()
    setLoading(false)
  }

  return (
    <main className="login-page">
      <div className="background-glow background-glow-one" />
      <div className="background-glow background-glow-two" />

      <section className="login-layout">
        <div className="brand-panel">
          <a className="brand" href="/" aria-label="LIFE24 — página inicial">
            <span className="brand-icon">L</span>
            <span>
              LIFE<span className="brand-accent">24</span>
            </span>
          </a>

          <div className="brand-copy">
            <span className="eyebrow">SUA VIDA, EM TEMPO REAL</span>
            <h1>
              A vida acontece
              <br />
              <span>ao vivo.</span>
            </h1>
            <p>
              Compartilhe momentos, acompanhe quem importa e faça parte da
              conversa.
            </p>
          </div>

          <div className="online-note">
            <span className="online-dot" />
            Momentos reais. Conexões de verdade.
          </div>
        </div>

        <div className="form-panel">
          <div className="form-heading">
            <span className="welcome-label">BEM-VINDO DE VOLTA</span>
            <h2>Entre na sua conta</h2>
            <p>Que bom ter você por aqui.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="field">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button className="login-button" type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          {message && (
            <p className="login-message" role="status">
              {message}
            </p>
          )}

          <p className="signup-link">
            Ainda não tem uma conta? <a href="/signup">Cadastre-se</a>
          </p>

          <div className="form-footer">LIFE24 · Conecte-se ao que importa</div>
        </div>
      </section>
    </main>
  )
}

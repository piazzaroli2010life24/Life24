'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type Reel = {
  id: string
  video_url: string
  caption: string | null
  created_at: string
}

const MAX_DURATION_SECONDS = 90
const BUCKET_NAME = 'reels'

export default function ReelsPage() {
  const [reels, setReels] = useState<Reel[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [caption, setCaption] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const supabase = createClient()

  useEffect(() => {
    void loadReels()
  }, [])

  async function loadReels() {
    setLoading(true)

    const { data, error } = await supabase
      .from('reels')
      .select('id, video_url, caption, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(`Não foi possível carregar os Reels: ${error.message}`)
    } else {
      setReels((data ?? []) as Reel[])
    }

    setLoading(false)
  }

  async function handleFileChange(file: File | undefined) {
    setMessage('')
    setSelectedFile(null)

    if (!file) return

    if (!file.type.startsWith('video/')) {
      setMessage('Selecione um arquivo de vídeo.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    try {
      const duration = await getVideoDuration(file)

      if (duration > MAX_DURATION_SECONDS) {
        setMessage('O vídeo precisa ter no máximo 90 segundos.')
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }

      setSelectedFile(file)
      setMessage(`Vídeo selecionado (${Math.ceil(duration)}s).`)
    } catch {
      setMessage('Não foi possível verificar a duração desse vídeo.')
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (!selectedFile) {
      setMessage('Escolha um vídeo antes de publicar.')
      return
    }

    setUploading(true)

    const { data: authData, error: authError } = await supabase.auth.getUser()
    const user = authData.user

    if (authError || !user) {
      setMessage('Entre na sua conta para publicar um Reel.')
      setUploading(false)
      return
    }

    const extension = selectedFile.name.split('.').pop()?.toLowerCase() || 'mp4'
    const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, selectedFile, {
        contentType: selectedFile.type,
        upsert: false,
      })

    if (uploadError) {
      setMessage(`Falha ao enviar o vídeo: ${uploadError.message}`)
      setUploading(false)
      return
    }

    const { data: publicData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath)

    const { data: insertedReel, error: insertError } = await supabase
      .from('reels')
      .insert({
        user_id: user.id,
        video_url: publicData.publicUrl,
        caption: caption.trim() || null,
      })
      .select('id, video_url, caption, created_at')
      .single()

    if (insertError) {
      setMessage(`Vídeo enviado, mas não foi possível salvar o Reel: ${insertError.message}`)
      setUploading(false)
      return
    }

    setReels((current) => [insertedReel as Reel, ...current])
    setCaption('')
    setSelectedFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setMessage('Reel publicado!')
    setUploading(false)
  }

  return (
    <main className="reels-page">
      <header className="topbar">
        <Link href="/" className="brand">LIFE24</Link>
        <nav>
          <Link href="/feed">Feed</Link>
          <Link href="/amigos">Amigos</Link>
          <Link href="/reels" aria-current="page">Reels</Link>
        </nav>
      </header>

      <div className="layout">
        <aside className="intro">
          <span className="eyebrow">LIFE24 • VÍDEOS CURTOS</span>
          <h1>Seu momento,<br /><span>em movimento.</span></h1>
          <p>Descubra e compartilhe vídeos verticais de até 90 segundos.</p>
          <a className="back-link" href="/feed">← Voltar ao feed</a>
        </aside>

        <section className="content">
          <form className="upload-card" onSubmit={handleUpload}>
            <div className="card-heading">
              <div>
                <span className="eyebrow">CRIE ALGO</span>
                <h2>Publicar um Reel</h2>
              </div>
              <span className="duration-badge">● Até 90 s</span>
            </div>

            <label className="file-picker">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={(event) => void handleFileChange(event.target.files?.[0])}
              />
              <span className="upload-icon">＋</span>
              <strong>{selectedFile ? selectedFile.name : 'Escolha seu vídeo'}</strong>
              <small>Formato vertical recomendado • máximo de 90 segundos</small>
            </label>

            <input
              className="caption-input"
              type="text"
              placeholder="Escreva uma legenda..."
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={300}
            />

            <button className="publish-button" type="submit" disabled={uploading}>
              {uploading ? 'Publicando...' : 'Publicar Reel'}
            </button>

            {message && <p className="message" role="status">{message}</p>}
          </form>

          <div className="feed-heading">
            <div>
              <span className="eyebrow">PARA VOCÊ</span>
              <h2>Reels recentes</h2>
            </div>
            <span className="reel-count">{reels.length} vídeos</span>
          </div>

          {loading ? (
            <p className="empty-state">Carregando vídeos...</p>
          ) : reels.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">▶</span>
              <strong>Seu feed de Reels começa aqui</strong>
              <p>Publique o primeiro vídeo e dê vida à comunidade.</p>
            </div>
          ) : (
            <div className="reels-grid">
              {reels.map((reel) => (
                <article className="reel-card" key={reel.id}>
                  <video
                    src={reel.video_url}
                    controls
                    playsInline
                    preload="metadata"
                  />
                  <div className="reel-caption">
                    <span className="play-dot">▶</span>
                    <p>{reel.caption || 'Reel da comunidade'}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <style jsx>{`
        * { box-sizing: border-box; }
        .reels-page {
          min-height: 100vh;
          color: #f5f3ff;
          background:
            radial-gradient(ellipse at 15% 0%, rgba(124, 58, 237, .22), transparent 38%),
            radial-gradient(ellipse at 100% 50%, rgba(14, 165, 233, .12), transparent 35%),
            #09090f;
          font-family: Arial, Helvetica, sans-serif;
        }
        .topbar {
          height: 72px;
          padding: 0 clamp(20px, 6vw, 88px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,.08);
          background: rgba(9,9,15,.8);
        }
        .brand {
          font-size: 21px;
          font-weight: 900;
          letter-spacing: 2px;
          color: #fff;
          text-decoration: none;
        }
        nav { display: flex; gap: 26px; }
        nav a, .back-link {
          color: #aaa8b8;
          text-decoration: none;
          font-size: 14px;
        }
        nav a:hover, nav a[aria-current="page"] { color: #c4a7ff; }
        .layout {
          width: min(1120px, calc(100% - 40px));
          margin: 54px auto;
          display: grid;
          grid-template-columns: 300px minmax(0, 1fr);
          gap: 52px;
          align-items: start;
        }
        .intro { position: sticky; top: 40px; padding-top: 30px; }
        .eyebrow {
          color: #a78bfa;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }
        .intro h1 {
          margin: 18px 0 14px;
          font-size: clamp(38px, 5vw, 55px);
          line-height: 1.04;
          letter-spacing: -2px;
        }
        .intro h1 span {
          background: linear-gradient(90deg, #c4b5fd, #67e8f9);
          background-clip: text;
          color: transparent;
        }
        .intro p { color: #a5a2b2; line-height: 1.7; font-size: 15px; }
        .back-link { display: inline-block; margin-top: 25px; }
        .content { min-width: 0; }
        .upload-card {
          padding: 24px;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 22px;
          background: linear-gradient(145deg, rgba(30,27,46,.95), rgba(17,17,27,.95));
          box-shadow: 0 20px 60px rgba(0,0,0,.25);
        }
        .card-heading, .feed-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
        }
        h2 { margin: 7px 0 0; font-size: 20px; }
        .duration-badge {
          padding: 8px 11px;
          border-radius: 20px;
          background: rgba(167,139,250,.12);
          color: #c4b5fd;
          font-size: 12px;
          white-space: nowrap;
        }
        .file-picker {
          min-height: 145px;
          margin: 22px 0 14px;
          border: 1px dashed rgba(196,181,253,.42);
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 8px;
          text-align: center;
          cursor: pointer;
          background: rgba(124,58,237,.06);
          padding: 16px;
        }
        .file-picker:hover { background: rgba(124,58,237,.12); }
        .file-picker input { display: none; }
        .upload-icon {
          width: 36px; height: 36px;
          display: grid; place-items: center;
          border-radius: 12px;
          background: #7c3aed;
          font-size: 25px;
        }
        .file-picker strong { max-width: 100%; overflow-wrap: anywhere; font-size: 14px; }
        .file-picker small { color: #aaa8b8; font-size: 11px; }
        .caption-input {
          width: 100%;
          padding: 13px 14px;
          color: white;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 12px;
          background: rgba(255,255,255,.04);
          outline: none;
        }
        .caption-input:focus { border-color: #a78bfa; }
        .publish-button {
          width: 100%;
          margin-top: 12px;
          padding: 13px;
          border: 0;
          border-radius: 12px;
          color: white;
          font-weight: 800;
          cursor: pointer;
          background: linear-gradient(90deg, #7c3aed, #5b4bdf);
        }
        .publish-button:disabled { opacity: .6; cursor: wait; }
        .message { margin: 12px 0 0; color: #c4b5fd; font-size: 13px; }
        .feed-heading { margin: 34px 2px 16px; }
        .reel-count { color: #888596; font-size: 12px; }
        .reels-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
          gap: 16px;
        }
        .reel-card {
          position: relative;
          overflow: hidden;
          aspect-ratio: 9 / 16;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 18px;
          background: #17151f;
        }
        .reel-card video { width: 100%; height: 100%; object-fit: cover; }
        .reel-caption {
          position: absolute;
          inset: auto 0 0;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 36px 12px 12px;
          background: linear-gradient(transparent, rgba(0,0,0,.82));
          pointer-events: none;
        }
        .reel-caption p {
          margin: 0;
          overflow: hidden;
          color: white;
          font-size: 13px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .play-dot { color: #c4b5fd; font-size: 12px; }
        .empty-state {
          min-height: 180px;
          padding: 25px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 9px;
          text-align: center;
          color: #aaa8b8;
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 18px;
          background: rgba(255,255,255,.025);
        }
        .empty-state strong { color: #eeeaf7; }
        .empty-state p { margin: 0; font-size: 13px; }
        .empty-icon { color: #a78bfa; font-size: 25px; }
        @media (max-width: 760px) {
          .topbar { height: 62px; }
          nav { gap: 14px; }
          nav a { font-size: 12px; }
          .layout { grid-template-columns: 1fr; gap: 25px; margin: 28px auto; }
          .intro { position: static; padding-top: 0; }
          .intro h1 { font-size: 40px; }
        }
        @media (max-width: 430px) {
          .topbar { padding: 0 14px; }
          .brand { font-size: 17px; }
          nav { gap: 10px; }
          nav a { font-size: 11px; }
          .upload-card { padding: 17px; }
          .reels-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        }
      `}</style>
    </main>
  )
}

function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    const objectUrl = URL.createObjectURL(file)

    video.preload = 'metadata'
    video.onloadedmetadata = () => {
      const duration = video.duration
      URL.revokeObjectURL(objectUrl)

      if (!Number.isFinite(duration)) {
        reject(new Error('Duração inválida'))
      } else {
        resolve(duration)
      }
    }

    video.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Não foi possível ler o vídeo'))
    }

    video.src = objectUrl
  })
}

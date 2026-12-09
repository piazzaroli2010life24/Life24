'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type Photo = {
  id: string
  image_url: string
  content: string | null
  created_at: string
}

export default function FotosPage() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [username, setUsername] = useState('Meu perfil')
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadPhotos() {
      const supabase = createClient()

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        setError('Entre na sua conta para acessar sua galeria.')
        setLoading(false)
        return
      }

      setUsername(
        user.user_metadata?.username ||
          user.user_metadata?.full_name ||
          user.email?.split('@')[0] ||
          'Meu perfil'
      )

      const { data, error: queryError } = await supabase
        .from('posts')
        .select('id, image_url, content, created_at')
        .eq('user_id', user.id)
        .not('image_url', 'is', null)
        .order('created_at', { ascending: false })

      if (queryError) {
        setError('Não foi possível carregar suas fotos.')
      } else {
        setPhotos((data ?? []).filter((post) => post.image_url))
      }

      setLoading(false)
    }

    loadPhotos()
  }, [])

  async function deletePhoto(photo: Photo) {
    const confirmed = window.confirm(
      'Apagar esta publicação? Essa ação não pode ser desfeita.'
    )

    if (!confirmed) return

    setError(null)
    setDeletingId(photo.id)

    const supabase = createClient()

    // Remove primeiro a publicação. A política RLS deve permitir
    // que o usuário apague somente as próprias publicações.
    const { error: deleteError } = await supabase
      .from('posts')
      .delete()
      .eq('id', photo.id)

    if (deleteError) {
      setError(`Não foi possível apagar a publicação: ${deleteError.message}`)
      setDeletingId(null)
      return
    }

    // Tenta remover também o arquivo do bucket "posts".
    // A galeria continua funcionando mesmo se o arquivo já tiver sido removido.
    const marker = '/storage/v1/object/public/posts/'
    const markerIndex = photo.image_url.indexOf(marker)

    if (markerIndex !== -1) {
      const filePath = decodeURIComponent(
        photo.image_url.slice(markerIndex + marker.length).split('?')[0]
      )

      await supabase.storage.from('posts').remove([filePath])
    }

    setPhotos((currentPhotos) =>
      currentPhotos.filter((item) => item.id !== photo.id)
    )
    setDeletingId(null)
  }

  return (
    <main className="gallery-page">
      <header className="gallery-topbar">
        <Link href="/feed" className="back-button">
          <span aria-hidden="true">←</span>
          Voltar para o feed
        </Link>

        <span className="gallery-brand">Sua galeria</span>
      </header>

      {loading ? (
        <div className="gallery-state">Carregando suas fotos...</div>
      ) : error && photos.length === 0 ? (
        <div className="gallery-state gallery-error">{error}</div>
      ) : (
        <>
          <section className="gallery-profile">
            <div className="gallery-avatar" aria-hidden="true">
              {username.charAt(0).toUpperCase()}
            </div>

            <div className="gallery-profile-info">
              <span className="gallery-eyebrow">SEU ESPAÇO</span>
              <h1>{username}</h1>
              <p>
                {photos.length} {photos.length === 1 ? 'foto publicada' : 'fotos publicadas'}
              </p>
            </div>

            <div className="gallery-profile-icon" aria-hidden="true">
              ✦
            </div>
          </section>

          {error && <p className="gallery-inline-error">{error}</p>}

          <section className="gallery-section">
            <div className="gallery-heading">
              <div>
                <span className="gallery-eyebrow">MOMENTOS COMPARTILHADOS</span>
                <h2>Suas fotos</h2>
              </div>
              <span className="gallery-count">{photos.length}</span>
            </div>

            {photos.length === 0 ? (
              <div className="gallery-empty">
                <div className="gallery-empty-icon" aria-hidden="true">▧</div>
                <h3>Sua galeria está esperando por você</h3>
                <p>As fotos que você publicar no feed aparecerão aqui.</p>
                <Link href="/feed" className="gallery-empty-link">
                  Ir para o feed
                </Link>
              </div>
            ) : (
              <div className="photo-grid">
                {photos.map((photo) => (
                  <article className="photo-card" key={photo.id}>
                    <img
                      src={photo.image_url}
                      alt={photo.content || 'Foto publicada'}
                      loading="lazy"
                    />

                    <div className="photo-card-top">
                      <span className="photo-date">
                        {new Date(photo.created_at).toLocaleDateString('pt-BR')}
                      </span>

                      <button
                        type="button"
                        className="delete-photo-button"
                        onClick={() => deletePhoto(photo)}
                        disabled={deletingId === photo.id}
                        aria-label="Apagar esta publicação"
                        title="Apagar publicação"
                      >
                        {deletingId === photo.id ? '…' : '×'}
                      </button>
                    </div>

                    {photo.content && (
                      <div className="photo-caption">
                        <p>{photo.content}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}

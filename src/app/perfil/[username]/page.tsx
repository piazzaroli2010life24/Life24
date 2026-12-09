import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import MeuPerfil from '@/components/perfil/MeuPerfil'
import PerfilVisitante from '@/components/perfil/PerfilVisitante'

interface PageProps {
  params: {
    username: string
  }
}

export default async function PerfilPage({ params }: PageProps) {
  const { username } = params
  const supabase = await createClient()

  // 1. Usuário logado atual (pode ser null se não autenticado)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const currentUserId = user?.id ?? null

  // 2. Busca o perfil pelo username da URL
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, avatar_url, bio')
    .eq('username', username)
    .single()

  if (error || !profile) {
    redirect('/404')
  }

  // 3. Decisão: é o dono do perfil ou um visitante?
  const isOwner = currentUserId === profile.id

  if (isOwner) {
    return <MeuPerfil profile={profile} />
  }

  // 4. Se for visitante, verifica se já segue esse perfil
  let initialIsFollowing = false

  if (currentUserId) {
    const { data: followData } = await supabase
      .from('followers')
      .select('follower_id')
      .eq('follower_id', currentUserId)
      .eq('following_id', profile.id)
      .maybeSingle()

    initialIsFollowing = !!followData
  }

  return (
    <PerfilVisitante
      profile={profile}
      currentUserId={currentUserId}
      initialIsFollowing={initialIsFollowing}
    />
  )
}

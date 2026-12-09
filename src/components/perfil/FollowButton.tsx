'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface FollowButtonProps {
  currentUserId: string | null
  profileId: string
  initialIsFollowing: boolean
}

export default function FollowButton({
  currentUserId,
  profileId,
  initialIsFollowing,
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleClick = async () => {
    if (!currentUserId) {
      router.push('/login')
      return
    }

    setLoading(true)

    if (isFollowing) {
      // Deixar de seguir
      const { error } = await supabase
        .from('followers')
        .delete()
        .eq('follower_id', currentUserId)
        .eq('following_id', profileId)

      if (!error) setIsFollowing(false)
    } else {
      // Seguir
      const { error } = await supabase.from('followers').insert({
        follower_id: currentUserId,
        following_id: profileId,
      })

      if (!error) setIsFollowing(true)
    }

    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`px-4 py-2 rounded-md font-medium transition-colors ${
        isFollowing
          ? 'bg-gray-200 text-gray-800 hover:bg-red-100 hover:text-red-600'
          : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
    >
      {loading ? '...' : isFollowing ? 'Seguindo' : 'Seguir'}
    </button>
  )
}

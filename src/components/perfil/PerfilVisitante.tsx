import FollowButton from './FollowButton'

interface Profile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
}

interface PerfilVisitanteProps {
  profile: Profile
  currentUserId: string | null
  initialIsFollowing: boolean
}

export default function PerfilVisitante({
  profile,
  currentUserId,
  initialIsFollowing,
}: PerfilVisitanteProps) {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-4">
        <img
          src={profile.avatar_url ?? '/default-avatar.png'}
          alt={profile.username}
          className="w-20 h-20 rounded-full object-cover"
        />
        <div className="flex-1">
          <h1 className="text-xl font-bold">
            {profile.full_name ?? profile.username}
          </h1>
          <p className="text-gray-500">@{profile.username}</p>
        </div>
        <FollowButton
          currentUserId={currentUserId}
          profileId={profile.id}
          initialIsFollowing={initialIsFollowing}
        />
      </div>

      {profile.bio && <p className="mt-4 text-gray-700">{profile.bio}</p>}
    </div>
  )
}

'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateProfile, type UpdateProfileState } from '@/app/perfil/editar/actions';

type Profile = {
  id: string;
  username: string;
  full_name: string;
  bio: string | null;
  website: string | null;
  avatar_url: string | null;
};

type Props = {
  profile: Profile;
};

const initialState: UpdateProfileState = {
  success: false,
  message: '',
};

export default function EditarPerfilForm({ profile }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [state, formAction, isPending] = useActionState(
    updateProfile,
    initialState
  );

  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    profile.avatar_url
  );
  const [avatarError, setAvatarError] = useState<string | null>(null);

  useEffect(() => {
    if (state.success) {
      router.push(`/perfil/${profile.username}`);
      router.refresh();
    }
  }, [state.success, profile.username, router]);

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    setAvatarError(null);
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setAvatarError('Formato inválido. Use JPEG, PNG ou WEBP.');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('A imagem deve ter no máximo 2 MB.');
      e.target.value = '';
      return;
    }

    setAvatarPreview(URL.createObjectURL(file));
  }

  const inputClassName =
    'mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100';

  const labelClassName = 'block text-sm font-semibold text-gray-700';

  return (
    <form action={formAction} className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="rounded-2xl bg-gradient-to-r from-violet-50 to-fuchsia-50 p-5 sm:p-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-violet-100 shadow-md">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Prévia da foto de perfil"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold text-violet-500">
                {profile.username?.charAt(0).toUpperCase() || '?'}
              </span>
            )}
          </div>

          <div className="text-center sm:text-left">
            <h2 className="font-semibold text-gray-900">Foto de perfil</h2>
            <p className="mt-1 text-sm text-gray-600">
              Escolha uma imagem JPEG, PNG ou WEBP de até 2 MB.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-lg border border-violet-200 bg-white px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
            >
              Escolher imagem
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          name="avatar"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleAvatarChange}
          className="sr-only"
        />

        {avatarError && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-600">
            {avatarError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="username" className={labelClassName}>
          Nome de usuário
        </label>
        <input
          id="username"
          name="username"
          defaultValue={profile.username ?? ''}
          autoComplete="username"
          className={inputClassName}
          placeholder="seu_usuario"
        />
        {state.errors?.username && (
          <p className="mt-1.5 text-sm text-red-600">
            {state.errors.username}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="full_name" className={labelClassName}>
          Nome completo
        </label>
        <input
          id="full_name"
          name="full_name"
          defaultValue={profile.full_name ?? ''}
          autoComplete="name"
          className={inputClassName}
          placeholder="Como você gostaria de ser chamado?"
        />
        {state.errors?.full_name && (
          <p className="mt-1.5 text-sm text-red-600">
            {state.errors.full_name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="bio" className={labelClassName}>
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          defaultValue={profile.bio ?? ''}
          rows={4}
          maxLength={200}
          className={`${inputClassName} resize-y`}
          placeholder="Conte um pouco sobre você..."
        />
        {state.errors?.bio && (
          <p className="mt-1.5 text-sm text-red-600">{state.errors.bio}</p>
        )}
      </div>

      <div>
        <label htmlFor="website" className={labelClassName}>
          Seu site
        </label>
        <input
          id="website"
          name="website"
          type="url"
          defaultValue={profile.website ?? ''}
          autoComplete="url"
          className={inputClassName}
          placeholder="https://seusite.com.br"
        />
        {state.errors?.website && (
          <p className="mt-1.5 text-sm text-red-600">
            {state.errors.website}
          </p>
        )}
      </div>

      {!state.success && state.message && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      )}

      {state.success && state.message && (
        <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          {state.message}
        </p>
      )}

      <div className="border-t border-gray-100 pt-5">
        <button
          type="submit"
          disabled={isPending || Boolean(avatarError)}
          className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-violet-200 transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Salvando alterações…' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  );
}

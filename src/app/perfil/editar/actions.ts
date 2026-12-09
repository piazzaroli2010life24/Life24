'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { profileSchema } from '@/lib/validations/profile';

const MAX_FILE_SIZE_MB = 2;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export type UpdateProfileState = {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
};

export async function updateProfile(
  prevState: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const supabase = await createClient();

  // 1. Verifica sessão atual (server-side, via cookies)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: 'Sessão inválida. Faça login novamente.',
    };
  }

  // 2. Extrai e valida os dados do formulário
  const rawData = {
    username: formData.get('username')?.toString() ?? '',
    full_name: formData.get('full_name')?.toString() ?? '',
    bio: formData.get('bio')?.toString() ?? '',
    website: formData.get('website')?.toString() ?? '',
  };

  const result = profileSchema.safeParse(rawData);

  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    result.error.issues.forEach((issue) => {
      const field = issue.path[0] as string;
      fieldErrors[field] = issue.message;
    });
    return {
      success: false,
      message: 'Erro de validação. Verifique os campos.',
      errors: fieldErrors,
    };
  }

  const { username, full_name, bio, website } = result.data;

  // 3. Processa upload do avatar (se houver arquivo novo)
  const avatarFile = formData.get('avatar') as File | null;
  let avatarUrl: string | undefined;

  if (avatarFile && avatarFile.size > 0) {
    if (!ALLOWED_TYPES.includes(avatarFile.type)) {
      return {
        success: false,
        message: 'Formato de imagem inválido. Use JPEG, PNG ou WEBP.',
      };
    }

    const sizeMB = avatarFile.size / (1024 * 1024);
    if (sizeMB > MAX_FILE_SIZE_MB) {
      return {
        success: false,
        message: `A imagem deve ter no máximo ${MAX_FILE_SIZE_MB}MB.`,
      };
    }

    const fileExt = avatarFile.name.split('.').pop();
    const filePath = `${user.id}/avatar.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, avatarFile, {
        upsert: true,
        contentType: avatarFile.type,
      });

    if (uploadError) {
      return {
        success: false,
        message: `Erro ao enviar a imagem: ${uploadError.message}`,
      };
    }

    const { data: publicUrlData } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    // Adiciona timestamp para evitar cache de imagem antiga
    avatarUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;
  }

  // 4. Atualiza o perfil no banco
  const updateData: Record<string, unknown> = {
    username,
    full_name: full_name || null,
    bio: bio || null,
    website: website || null,
    updated_at: new Date().toISOString(),
  };

  if (avatarUrl) {
    updateData.avatar_url = avatarUrl;
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('id', user.id);

  if (updateError) {
    return {
      success: false,
      message: `Erro ao atualizar perfil: ${updateError.message}`,
    };
  }

  // 5. Revalida cache e redireciona
  revalidatePath(`/perfil/${username}`);
  redirect(`/perfil/${username}`);
}

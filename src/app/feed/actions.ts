'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

const MAX_FILE_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const BUCKET_NAME = 'posts';

export type UpdatePostState = {
  success: boolean;
  message: string;
};

function extractPathFromUrl(publicUrl: string): string | null {
  const marker = `/public/${BUCKET_NAME}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const rest = publicUrl.slice(idx + marker.length);
  return rest.split('?')[0];
}

export async function updatePostContentAndImage(
  formData: FormData
): Promise<UpdatePostState> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, message: 'Sessão inválida.' };
  }

  const postId = formData.get('postId')?.toString();

  if (!postId) {
    return { success: false, message: 'ID do post não informado.' };
  }

  const { data: post, error: fetchError } = await supabase
    .from('posts')
    .select('user_id, image_url')
    .eq('id', postId)
    .single();

  if (fetchError || !post || post.user_id !== user.id) {
    return { success: false, message: 'Post não encontrado ou sem permissão.' };
  }

  const content = (formData.get('content')?.toString() ?? '').trim();
  const removeImage = formData.get('removeImage') === 'true';
  const newImage = formData.get('image') as File | null;

  const updateData: Record<string, unknown> = {
    content,
    updated_at: new Date().toISOString(),
  };

  // Caso: remover imagem sem substituir
  if (removeImage && (!newImage || newImage.size === 0)) {
    if (post.image_url) {
      const oldPath = extractPathFromUrl(post.image_url);
      if (oldPath) {
        await supabase.storage.from(BUCKET_NAME).remove([oldPath]);
      }
    }
    updateData.image_url = null;
  }

  // Caso: trocar por nova imagem
  if (newImage && newImage.size > 0) {
    if (!ALLOWED_TYPES.includes(newImage.type)) {
      return { success: false, message: 'Formato inválido. Use JPEG, PNG ou WEBP.' };
    }

    const sizeMB = newImage.size / (1024 * 1024);
    if (sizeMB > MAX_FILE_SIZE_MB) {
      return { success: false, message: `A imagem deve ter no máximo ${MAX_FILE_SIZE_MB}MB.` };
    }

    const fileExt = newImage.name.split('.').pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const filePath = `posts/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, newImage, { contentType: newImage.type });

    if (uploadError) {
      return { success: false, message: `Erro ao enviar imagem: ${uploadError.message}` };
    }

    if (post.image_url) {
      const oldPath = extractPathFromUrl(post.image_url);
      if (oldPath) {
        await supabase.storage.from(BUCKET_NAME).remove([oldPath]);
      }
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    updateData.image_url = publicUrlData.publicUrl;
  }

  const { error: updateError } = await supabase
    .from('posts')
    .update(updateData)
    .eq('id', postId);

  if (updateError) {
    return { success: false, message: `Erro ao atualizar post: ${updateError.message}` };
  }

  revalidatePath('/feed');
  return { success: true, message: 'Post atualizado com sucesso.' };
}

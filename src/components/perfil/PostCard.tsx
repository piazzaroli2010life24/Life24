"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { PostComPerfil } from "@/app/feed/page";
import { updatePostContentAndImage } from "@/app/feed/actions";

type Props = {
  post: PostComPerfil;
  currentUserId?: string;
};

export default function PostCard({ post, currentUserId }: Props) {
  const supabase = createClient();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [liking, setLiking] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  // --- estados de edição ---
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content ?? "");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const isOwner = currentUserId === post.user_id;
  const author = post.profiles;

  const likes = post.likes ?? [];
  const comments = post.comments ?? [];

  const userLiked = currentUserId
    ? likes.some((l) => l.user_id === currentUserId)
    : false;

  const formattedDate = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(post.created_at));

  // Limpa a URL temporaria do preview quando ela mudar ou o componente desmontar
  useEffect(() => {
    return () => {
      if (editImagePreview) {
        URL.revokeObjectURL(editImagePreview);
      }
    };
  }, [editImagePreview]);

  async function handleDelete() {
    if (!confirm("Tem certeza que deseja excluir este post?")) return;

    setDeleting(true);

    try {
      const { error } = await supabase.from("posts").delete().eq("id", post.id);

      if (error) throw error;

      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Nao foi possivel excluir o post.");
      setDeleting(false);
    }
  }

  function handleEditImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (editImagePreview) {
      URL.revokeObjectURL(editImagePreview);
    }

    setEditImageFile(file);
    setEditImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);
  }

  function handleRemoveImage() {
    if (editImagePreview) {
      URL.revokeObjectURL(editImagePreview);
    }
    setEditImageFile(null);
    setEditImagePreview(null);
    setRemoveImage(true);
  }

  function handleCancelEdit() {
    if (editImagePreview) {
      URL.revokeObjectURL(editImagePreview);
    }
    setEditContent(post.content ?? "");
    setEditImageFile(null);
    setEditImagePreview(null);
    setRemoveImage(false);
    setEditing(false);
  }

  async function handleSaveEdit() {
    if (!editContent.trim() && !post.image_url && !editImageFile) {
      alert("O conteudo nao pode ficar vazio.");
      return;
    }

    setSavingEdit(true);

    try {
      const formData = new FormData();
      formData.append("postId", post.id);
      formData.append("content", editContent.trim());
      formData.append("removeImage", removeImage ? "true" : "false");

      if (editImageFile) {
        formData.append("image", editImageFile);
      }

      const result = await updatePostContentAndImage(formData);

      if (!result.success) {
        alert(result.message || "Nao foi possivel salvar a edicao.");
        return;
      }

      if (editImagePreview) {
        URL.revokeObjectURL(editImagePreview);
      }

      setEditing(false);
      setEditImageFile(null);
      setEditImagePreview(null);
      setRemoveImage(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Nao foi possivel salvar a edicao.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleToggleLike() {
    if (!currentUserId) {
      alert("Voce precisa estar logado para curtir.");
      return;
    }

    setLiking(true);

    try {
      if (userLiked) {
        const { error } = await supabase
          .from("likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", currentUserId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("likes")
          .insert({ post_id: post.id, user_id: currentUserId });

        if (error) throw error;
      }

      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Nao foi possivel atualizar a curtida.");
    } finally {
      setLiking(false);
    }
  }

  async function handleAddComment() {
    if (!currentUserId) {
      alert("Voce precisa estar logado para comentar.");
      return;
    }

    if (!commentText.trim()) return;

    setSendingComment(true);

    try {
      const { error } = await supabase.from("comments").insert({
        post_id: post.id,
        user_id: currentUserId,
        content: commentText.trim(),
      });

      if (error) throw error;

      setCommentText("");
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Nao foi possivel enviar o comentario.");
    } finally {
      setSendingComment(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    if (!confirm("Excluir este comentario?")) return;

    try {
      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", commentId);

      if (error) throw error;

      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Nao foi possivel excluir o comentario.");
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-xl border p-4 shadow-sm">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={author?.avatar_url || "/default-avatar.png"}
            alt={author?.full_name ?? "Usuario"}
            className="h-10 w-10 rounded-full object-cover"
          />
          <div>
            <p className="text-sm font-semibold">
              {author?.full_name ?? "Usuario desconhecido"}
            </p>
            <p className="text-xs text-muted-foreground">{formattedDate}</p>
          </div>
        </div>

        {isOwner && (
          <div className="flex items-center gap-3">
            {!editing && (
              <button
                onClick={() => {
                  setEditContent(post.content ?? "");
                  setEditImageFile(null);
                  setEditImagePreview(null);
                  setRemoveImage(false);
                  setEditing(true);
                }}
                className="text-xs text-blue-500 hover:underline"
              >
                Editar
              </button>
            )}
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-xs text-red-500 hover:underline disabled:opacity-50"
            >
              {deleting ? "Excluindo..." : "Excluir"}
            </button>
          </div>
        )}
      </header>

      {editing ? (
        <div className="flex flex-col gap-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full rounded-md border p-2 text-sm"
            rows={3}
          />

          {/* Preview da imagem atual, nova ou removida */}
          {!removeImage && (editImagePreview || post.image_url) && (
            <div className="relative">
              <img
                src={editImagePreview || post.image_url || ""}
                alt="Preview"
                className="max-h-72 w-full rounded-md object-cover"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 rounded bg-black/70 px-2 py-1 text-xs text-white hover:bg-black"
              >
                Remover imagem
              </button>
            </div>
          )}

          {removeImage && (
            <p className="text-xs text-gray-500">
              A imagem sera removida ao salvar.
            </p>
          )}

          <div className="flex items-center gap-3">
            <label className="text-xs text-blue-500 hover:underline cursor-pointer">
              Trocar imagem
              <input
                type="file"
                accept="image/*"
                onChange={handleEditImageChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSaveEdit}
              disabled={savingEdit}
              className="text-sm text-green-600 hover:underline disabled:opacity-50"
            >
              {savingEdit ? "Salvando..." : "Salvar"}
            </button>
            <button
              onClick={handleCancelEdit}
              className="text-sm text-gray-500 hover:underline"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          {post.content && (
            <p className="whitespace-pre-wrap text-sm">{post.content}</p>
          )}

          {post.image_url && (
            <img
              src={post.image_url}
              alt="Imagem do post"
              className="max-h-96 w-full rounded-md object-cover"
            />
          )}
        </>
      )}

      <div className="flex items-center gap-4 border-t pt-3 text-sm">
        <button
          onClick={handleToggleLike}
          disabled={liking}
          className={`flex items-center gap-1 disabled:opacity-50 ${
            userLiked ? "text-red-500 font-semibold" : "text-gray-600"
          }`}
        >
          {userLiked ? "❤️ Curtido" : "🤍 Curtir"} ({likes.length})
        </button>

        <button
          onClick={() => setShowComments((v) => !v)}
          className="text-gray-600 hover:underline"
        >
          💬 Comentarios ({comments.length})
        </button>
      </div>

      {showComments && (
        <div className="flex flex-col gap-3 border-t pt-3">
          {comments.length > 0 ? (
            comments.map((c) => (
              <div key={c.id} className="flex items-start gap-2 text-sm">
                <img
                  src={c.profiles?.avatar_url || "/default-avatar.png"}
                  alt={c.profiles?.full_name ?? "Usuario"}
                  className="h-7 w-7 rounded-full object-cover"
                />
                <div className="flex-1">
                  <p>
                    <span className="font-semibold">
                      {c.profiles?.full_name ?? "Usuario"}
                    </span>{" "}
                    {c.content}
                  </p>
                </div>
                {currentUserId === c.user_id && (
                  <button
                    onClick={() => handleDeleteComment(c.id)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Excluir
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500">Nenhum comentario ainda.</p>
          )}

          {currentUserId && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escreva um comentario..."
                className="flex-1 rounded-md border px-3 py-1 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddComment();
                }}
              />
              <button
                onClick={handleAddComment}
                disabled={sendingComment}
                className="text-sm text-blue-600 hover:underline disabled:opacity-50"
              >
                Enviar
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { PostComPerfil } from "@/app/feed/page";
import { updatePostContentAndImage } from "@/app/feed/actions";
import { iniciais, tempoRelativo } from "@/lib/format";

type Props = {
  post: PostComPerfil;
  currentUserId?: string;
};

function AvatarAutor({
  nome,
  url,
  tamanho,
}: {
  nome: string;
  url?: string | null;
  tamanho: "md" | "sm";
}) {
  const base =
    tamanho === "md" ? "h-10 w-10 text-sm" : "h-7 w-7 text-[11px]";
  if (url) {
    return (
      <img
        src={url}
        alt={nome}
        className={`${base} shrink-0 rounded-full object-cover ring-2 ring-white/10`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${base} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold text-white`}
    >
      {iniciais(nome)}
    </span>
  );
}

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

  const nomeAutor = author?.full_name ?? "Usuário";
  const tempoPost = tempoRelativo(post.created_at);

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
    <article className="rounded-2xl border border-white/10 bg-[#11111a] p-4 shadow-lg shadow-black/10 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <AvatarAutor
            nome={nomeAutor}
            url={author?.avatar_url}
            tamanho="md"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {nomeAutor}
              {author?.username && (
                <span className="ml-1.5 font-normal text-zinc-500">
                  @{author.username}
                </span>
              )}
            </p>
            <p
              className="text-xs text-zinc-500"
              title={formattedDate}
            >
              {tempoPost}
            </p>
          </div>
        </div>

        {isOwner && (
          <div className="flex shrink-0 items-center gap-1">
            {!editing && (
              <button
                onClick={() => {
                  setEditContent(post.content ?? "");
                  setEditImageFile(null);
                  setEditImagePreview(null);
                  setRemoveImage(false);
                  setEditing(true);
                }}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
              >
                Editar
              </button>
            )}
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              {deleting ? "Excluindo..." : "Excluir"}
            </button>
          </div>
        )}
      </header>

      {editing ? (
        <div className="mt-4 flex flex-col gap-3">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/15"
            rows={3}
          />

          {/* Preview da imagem atual, nova ou removida */}
          {!removeImage && (editImagePreview || post.image_url) && (
            <div className="relative">
              <img
                src={editImagePreview || post.image_url || ""}
                alt="Preview"
                className="max-h-72 w-full rounded-xl border border-white/10 object-cover"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-black"
              >
                Remover imagem
              </button>
            </div>
          )}

          {removeImage && (
            <p className="text-xs text-zinc-500">
              A imagem sera removida ao salvar.
            </p>
          )}

          <div className="flex items-center gap-3">
            <label className="cursor-pointer rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20">
              Trocar imagem
              <input
                type="file"
                accept="image/*"
                onChange={handleEditImageChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSaveEdit}
              disabled={savingEdit}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
            >
              {savingEdit ? "Salvando..." : "Salvar"}
            </button>
            <button
              onClick={handleCancelEdit}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.06]"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3">
          {post.content && (
            <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-200">
              {post.content}
            </p>
          )}

          {post.image_url && (
            <img
              src={post.image_url}
              alt="Imagem do post"
              className="mt-3 max-h-96 w-full rounded-xl border border-white/10 object-cover"
            />
          )}
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 border-t border-white/5 pt-3">
        <button
          onClick={handleToggleLike}
          disabled={liking}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition disabled:opacity-50 ${
            userLiked
              ? "bg-red-500/10 text-red-400"
              : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
          }`}
        >
          {userLiked ? "❤️ Curtido" : "🤍 Curtir"} ({likes.length})
        </button>

        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          💬 Comentários ({comments.length})
        </button>
      </div>

      {showComments && (
        <div className="mt-3 flex flex-col gap-3 border-t border-white/5 pt-4">
          {comments.length > 0 ? (
            comments.map((c) => {
              const nomeComentario =
                c.profiles?.full_name ?? "Usuário";
              return (
                <div key={c.id} className="flex items-start gap-2.5 text-sm">
                  <AvatarAutor
                    nome={nomeComentario}
                    url={c.profiles?.avatar_url}
                    tamanho="sm"
                  />
                  <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-white/[0.04] px-3.5 py-2.5">
                    <p className="text-[13px] leading-5 text-zinc-200">
                      <span className="mr-1.5 font-semibold text-white">
                        {nomeComentario}
                      </span>
                      {c.content}
                    </p>
                  </div>
                  {currentUserId === c.user_id && (
                    <button
                      onClick={() => handleDeleteComment(c.id)}
                      aria-label="Excluir comentário"
                      className="mt-1 shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-red-400 transition hover:bg-red-500/10"
                    >
                      Excluir
                    </button>
                  )}
                </div>
              );
            })
          ) : (
            <p className="text-xs text-zinc-500">
              Nenhum comentário ainda. Seja o primeiro a comentar.
            </p>
          )}

          {currentUserId && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escreva um comentário..."
                className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/15"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddComment();
                }}
              />
              <button
                onClick={handleAddComment}
                disabled={sendingComment}
                className="shrink-0 rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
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

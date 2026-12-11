"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CriarPostForm() {
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!content.trim() && !imageFile) {
      setErrorMsg("Escreva algo ou adicione uma imagem para publicar.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      console.log("auth.uid():", user?.id);

      if (userError || !user) {
        setErrorMsg("Sessão expirada. Faça login novamente.");
        setLoading(false);
        return;
      }

      let imageUrl: string | null = null;

      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `posts/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("posts")
          .upload(filePath, imageFile);

        if (uploadError) {
          console.error("Erro ao enviar imagem:", {
            message: uploadError.message,
          });
          setErrorMsg("Não foi possível enviar a imagem.");
          setLoading(false);
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from("posts")
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      }

      const { error: insertError } = await supabase.from("posts").insert({
        user_id: user.id,
        content: content.trim(),
        image_url: imageUrl,
      });

      if (insertError) {
        console.error("Erro ao publicar post:", {
          message: insertError.message,
          details: insertError.details,
          hint: insertError.hint,
          code: insertError.code,
        });
        setErrorMsg("Não foi possível publicar o post. Tente novamente.");
        setLoading(false);
        return;
      }

      setContent("");
      setImageFile(null);
      setImagePreview(null);

      router.refresh();
    } catch (err: any) {
      console.error("Erro inesperado ao publicar post:", {
        message: err?.message,
        details: err?.details,
        hint: err?.hint,
        code: err?.code,
      });
      setErrorMsg("Não foi possível publicar o post. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="No que você está pensando?"
        className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/15"
        rows={3}
      />

      {imagePreview && (
        <div>
          <img
            src={imagePreview}
            alt="Preview"
            className="max-h-64 rounded-xl border border-white/10 object-cover"
          />
        </div>
      )}

      {errorMsg && <p className="text-sm text-red-400">{errorMsg}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="cursor-pointer rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-2 text-sm font-medium text-violet-200 transition hover:bg-violet-500/20">
          📷 Adicionar imagem
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Publicando..." : "Publicar"}
        </button>
      </div>
    </form>
  );
}

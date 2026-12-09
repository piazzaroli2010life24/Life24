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
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-lg shadow p-4 mb-6 border border-gray-200"
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="No que você está pensando?"
        className="w-full resize-none border border-gray-300 rounded-md p-2 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows={3}
      />

      {imagePreview && (
        <div className="mb-3">
          <img
            src={imagePreview}
            alt="Preview"
            className="max-h-64 rounded-md object-cover"
          />
        </div>
      )}

      {errorMsg && <p className="text-red-600 text-sm mb-3">{errorMsg}</p>}

      <div className="flex items-center justify-between">
        <label className="cursor-pointer text-blue-600 hover:text-blue-700 text-sm font-medium">
          Adicionar imagem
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
          className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Publicando..." : "Publicar"}
        </button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  communityId: string;
  isMember: boolean;
};

export default function BotaoParticipacao({
  communityId,
  isMember: initialIsMember,
}: Props) {
  const supabase = createClient();
  const router = useRouter();
  const [isMember, setIsMember] = useState(initialIsMember);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  async function alternarParticipacao() {
    setLoading(true);
    setErro("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setErro("Entre novamente para participar.");
        return;
      }

      if (isMember) {
        const { error } = await supabase
          .from("community_members")
          .delete()
          .eq("community_id", communityId)
          .eq("user_id", user.id);

        if (error) throw error;
        setIsMember(false);
      } else {
        const { error } = await supabase.from("community_members").insert({
          community_id: communityId,
          user_id: user.id,
        });

        if (error) throw error;
        setIsMember(true);
      }

      router.refresh();
    } catch (error) {
      console.error("Erro ao atualizar participação:", error);
      setErro("Não foi possível atualizar sua participação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={alternarParticipacao}
        disabled={loading}
        className={`rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60 ${
          isMember
            ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            : "bg-violet-700 text-white hover:bg-violet-800"
        }`}
      >
        {loading ? "Aguarde..." : isMember ? "Sair da comunidade" : "Entrar na comunidade"}
      </button>

      {erro && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {erro}
        </p>
      )}
    </div>
  );
}

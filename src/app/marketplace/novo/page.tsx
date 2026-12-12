import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NovoAnuncioForm from "@/components/marketplace/NovoAnuncioForm";

export default async function NovoAnuncioPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="min-h-screen bg-[#09090f] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/marketplace"
          className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <span aria-hidden="true">←</span> Voltar ao marketplace
        </Link>

        <h1 className="text-3xl font-bold tracking-tight">Criar anúncio</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Simples e rápido: foto, título e preço. Sem taxa para anunciar — a
          LIFE24h só ganha quando você vende (5% no Pix, 9% no cartão).
        </p>

        <section className="mt-6 rounded-3xl border border-white/10 bg-[#11111a] p-5 sm:p-7">
          <NovoAnuncioForm />
        </section>
      </div>
    </main>
  );
}

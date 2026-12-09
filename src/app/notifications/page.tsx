"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: string;
  recipient_id: string;
  actor_id: string;
  type: string;
  post_id: string | null;
  comment_id: string | null;
  created_at: string;
  read_at: string | null;
};

type Profile = {
  id: string;
  username: string | null;
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [usernames, setUsernames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadNotifications() {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Entre na sua conta para ver as notificações.");
        setLoading(false);
        return;
      }

      const { data, error: queryError } = await supabase
        .from("notifications")
        .select(
          "id, recipient_id, actor_id, type, post_id, comment_id, created_at, read_at"
        )
        .eq("recipient_id", user.id)
        .order("created_at", { ascending: false });

      if (queryError) {
        setError(
          `Não foi possível carregar as notificações: ${queryError.message}`
        );
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as Notification[];
      setNotifications(rows);

      const actorIds = [...new Set(rows.map((item) => item.actor_id))];

      if (actorIds.length > 0) {
        const { data: profiles, error: profileError } = await supabase
          .from("profiles")
          .select("id, username")
          .in("id", actorIds);

        if (!profileError && profiles) {
          const names: Record<string, string> = {};
          (profiles as Profile[]).forEach((profile) => {
            names[profile.id] = profile.username || "Alguém";
          });
          setUsernames(names);
        }
      }

      // Marca como lidas as notificações ainda não lidas.
      const unreadIds = rows
        .filter((item) => !item.read_at)
        .map((item) => item.id);

      if (unreadIds.length > 0) {
        const readAt = new Date().toISOString();
        const { error: updateError } = await supabase
          .from("notifications")
          .update({ read_at: readAt })
          .in("id", unreadIds);

        if (!updateError) {
          setNotifications((current) =>
            current.map((item) =>
              unreadIds.includes(item.id) ? { ...item, read_at: readAt } : item
            )
          );
        }
      }

      setLoading(false);
    }

    loadNotifications();
  }, []);

  function notificationText(type: string) {
    switch (type) {
      case "like":
        return "curtiu sua publicação.";
      case "comment":
        return "comentou na sua publicação.";
      case "friend_request":
        return "enviou um pedido de amizade.";
      case "friend":
        return "começou uma amizade com você.";
      default:
        return "interagiu com você.";
    }
  }

  function notificationIcon(type: string) {
    switch (type) {
      case "like":
        return "❤️";
      case "comment":
        return "💬";
      case "friend_request":
      case "friend":
        return "👥";
      default:
        return "🔔";
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090f] px-4 py-10 text-white">
        <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-[#11111a] p-8 text-center text-zinc-400">
          <span className="mb-3 block text-3xl" aria-hidden="true">
            🔔
          </span>
          Carregando notificações...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/feed"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-violet-400/30 hover:bg-white/[0.08] hover:text-white"
        >
          <span aria-hidden="true">←</span>
          Voltar ao feed
        </Link>

        <header className="relative mt-6 overflow-hidden rounded-3xl border border-violet-300/10 bg-gradient-to-br from-[#241348] via-[#18112e] to-[#11111a] p-6 shadow-2xl shadow-violet-950/20 sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-20 h-52 w-52 rounded-full bg-fuchsia-500/20 blur-3xl"
          />
          <div className="relative flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/10 text-2xl shadow-lg">
              🔔
            </span>
            <div>
              <p className="text-sm font-medium text-violet-200">
                Fique por dentro
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight">
                Notificações
              </h1>
              <p className="mt-2 text-sm text-zinc-300">
                Veja quem interagiu com você e com suas publicações.
              </p>
            </div>
          </div>
        </header>

        <section className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[#11111a] shadow-xl shadow-black/20">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-semibold">Recentes</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Suas últimas interações no Conecta
              </p>
            </div>
            {notifications.length > 0 && (
              <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
                {notifications.length}
              </span>
            )}
          </div>

          {error ? (
            <div className="p-6">
              <p
                role="alert"
                className="rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200"
              >
                {error}
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <span
                aria-hidden="true"
                className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-violet-500/10 text-3xl"
              >
                ✨
              </span>
              <h3 className="font-semibold">Você está em dia!</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                Quando alguém curtir, comentar ou se conectar com você, a
                notificação aparecerá aqui.
              </p>
              <Link
                href="/feed"
                className="mt-5 inline-flex rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Ir para o feed
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-start gap-3 px-4 py-4 transition hover:bg-white/[0.04] sm:gap-4 sm:px-6 ${
                    !item.read_at ? "bg-blue-500/[0.06]" : ""
                  }`}
                >
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-600/30 to-fuchsia-600/20 text-xl ring-1 ring-white/10">
                    {notificationIcon(item.type)}
                    {!item.read_at && (
                      <span
                        aria-label="Não lida"
                        className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-[#11111a] bg-blue-400"
                      />
                    )}
                  </span>

                  <div className="min-w-0 flex-1 pt-1">
                    <p className="text-sm leading-6 text-zinc-300">
                      <strong className="font-semibold text-white">
                        {usernames[item.actor_id] || "Alguém"}
                      </strong>{" "}
                      {notificationText(item.type)}
                    </p>
                    <time
                      dateTime={item.created_at}
                      className="mt-1 block text-xs text-zinc-500"
                    >
                      {new Date(item.created_at).toLocaleString("pt-BR")}
                    </time>
                  </div>

                  {item.post_id && (
                    <Link
                      href={`/feed?post=${item.post_id}`}
                      className="mt-1 shrink-0 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:border-violet-300/40 hover:bg-violet-500/20"
                    >
                      Ver publicação
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
``

"use client";

import { useEffect, useState } from "react";
import {
  LiveKitRoom,
  VideoTrack,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";

function RoomView() {
  const tracks = useTracks([Track.Source.Camera]);

  if (tracks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-[#09090f] px-6 py-10 text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-red-500/10 text-2xl"
        >
          ●
        </div>
        <h3 className="font-semibold text-white">
          Nenhum canal ao vivo no momento
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
          Quando alguém entrar ao vivo, o vídeo aparece aqui. A transmissão
          começa no app do iPhone.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {tracks.map((trackRef) => (
        <div
          key={trackRef.publication?.trackSid ?? trackRef.participant.identity}
          className="overflow-hidden rounded-2xl border border-white/10 bg-black"
        >
          <VideoTrack
            trackRef={trackRef}
            className="aspect-video w-full object-cover"
          />
          <p className="p-3 text-sm font-semibold">
            {trackRef.participant.name ||
              trackRef.participant.identity ||
              "Ao vivo"}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function LiveViewer({ room = "life24h" }: { room?: string }) {
  const [token, setToken] = useState<string | null>(null);
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadToken() {
      try {
        const res = await fetch("/api/livekit/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ room, role: "viewer" }),
        });
        const data = (await res.json()) as {
          token?: string;
          url?: string;
          error?: string;
        };
        if (!res.ok || !data.token || !data.url) {
          setError(data.error || "Não foi possível conectar ao ao vivo.");
          return;
        }
        setToken(data.token);
        setServerUrl(data.url);
      } catch {
        setError("Não foi possível conectar ao ao vivo.");
      } finally {
        setLoading(false);
      }
    }
    void loadToken();
  }, [room]);

  if (loading) {
    return <p className="py-6 text-sm text-zinc-400">Conectando ao ao vivo...</p>;
  }

  if (error || !token || !serverUrl) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-[#09090f] px-6 py-10 text-center">
        <h3 className="font-semibold text-white">Ao vivo ainda não configurado</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-400">
          {error ||
            "Crie um projeto no LiveKit Cloud e configure as chaves no servidor para ativar o ao vivo."}
        </p>
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={serverUrl}
      token={token}
      connect
      video={false}
      audio={false}
    >
      <RoomView />
    </LiveKitRoom>
  );
}

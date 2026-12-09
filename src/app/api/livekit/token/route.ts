import { NextRequest, NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    room?: string;
    identity?: string;
    role?: "viewer" | "publisher";
  };

  const url = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;

  if (!url || !apiKey || !apiSecret) {
    return NextResponse.json(
      {
        error:
          "LiveKit não configurado no servidor. Defina LIVEKIT_URL, LIVEKIT_API_KEY e LIVEKIT_API_SECRET.",
      },
      { status: 500 }
    );
  }

  const room = body.room || "life24h";
  const role = body.role || "viewer";
  const identity =
    body.identity || `${role}-${Date.now().toString(36)}`;

  const token = new AccessToken(apiKey, apiSecret, {
    identity,
    ttl: "1h",
  });

  token.addGrant({
    room,
    roomJoin: true,
    canPublish: role === "publisher",
    canSubscribe: true,
  });

  return NextResponse.json({ token: await token.toJwt(), url });
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
};

type Conversation = {
  id: string;
  user_one: string;
  user_two: string;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

export default function ChatPage() {
  const supabase = useMemo(() => createClient(), []);

  const [myId, setMyId] = useState("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = useCallback(
    async (conversationId: string) => {
      const { data, error: queryError } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (queryError) {
        setError(queryError.message);
        return;
      }

      setMessages(data ?? []);
    },
    [supabase]
  );

  const loadChat = useCallback(async () => {
    setError("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setError("Entre na sua conta para acessar as mensagens.");
      setLoading(false);
      return;
    }

    const userId = authData.user.id;
    setMyId(userId);

    const [profilesResult, conversationsResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, username, full_name, avatar_url")
        .neq("id", userId)
        .order("username"),
      supabase
        .from("conversations")
        .select("id, user_one, user_two")
        .or(`user_one.eq.${userId},user_two.eq.${userId}`),
    ]);

    if (profilesResult.error) {
      setError(profilesResult.error.message);
    } else {
      setProfiles(profilesResult.data ?? []);
    }

    if (conversationsResult.error) {
      setError(conversationsResult.error.message);
    } else {
      setConversations(conversationsResult.data ?? []);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadChat();
  }, [loadChat]);

  function displayName(profile: Profile) {
    return profile.full_name || profile.username || "Usuário";
  }

  function initials(profile: Profile) {
    return displayName(profile).trim().charAt(0).toUpperCase() || "?";
  }

  function getConversation(profile: Profile) {
    return conversations.find(
      (conversation) =>
        (conversation.user_one === myId &&
          conversation.user_two === profile.id) ||
        (conversation.user_two === myId &&
          conversation.user_one === profile.id)
    );
  }

  async function openConversation(profile: Profile) {
    setError("");
    setSelectedProfile(profile);
    setMessages([]);

    const first = myId < profile.id ? myId : profile.id;
    const second = myId < profile.id ? profile.id : myId;

    const { data: existing, error: lookupError } = await supabase
      .from("conversations")
      .select("id, user_one, user_two")
      .eq("user_one", first)
      .eq("user_two", second)
      .maybeSingle();

    if (lookupError) {
      setError(lookupError.message);
      return;
    }

    let conversation: Conversation | null = existing;

    if (!conversation) {
      const { data: created, error: insertError } = await supabase
        .from("conversations")
        .insert({ user_one: first, user_two: second })
        .select("id, user_one, user_two")
        .single();

      if (insertError) {
        setError(insertError.message);
        return;
      }

      conversation = created;
    }

    setConversations((current) =>
      current.some((item) => item.id === conversation!.id)
        ? current
        : [...current, conversation!]
    );

    await loadMessages(conversation.id);
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = text.trim();
    if (!content || !selectedProfile || sending) return;

    const conversation = getConversation(selectedProfile);

    if (!conversation) {
      setError("Não foi possível encontrar essa conversa. Tente novamente.");
      return;
    }

    setSending(true);
    setError("");

    const { error: sendError } = await supabase.from("messages").insert({
      conversation_id: conversation.id,
      sender_id: myId,
      content,
    });

    if (sendError) {
      setError(sendError.message);
    } else {
      setText("");
      await loadMessages(conversation.id);
    }

    setSending(false);
  }

  useEffect(() => {
    const conversation = selectedProfile
      ? getConversation(selectedProfile)
      : null;

    if (!conversation) return;

    const channel = supabase
      .channel(`chat-${conversation.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversation.id}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages((current) =>
            current.some((message) => message.id === newMessage.id)
              ? current
              : [...current, newMessage]
          );
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
    // A assinatura deve mudar quando a conversa selecionada mudar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProfile?.id, conversations, supabase]);

  const filteredProfiles = profiles.filter((profile) =>
    displayName(profile).toLowerCase().includes(search.toLowerCase())
  );

  const selectedConversation = selectedProfile
    ? getConversation(selectedProfile)
    : null;

  if (loading) {
    return (
      <main className="social-chat-page">
        <style>{chatStyles}</style>
        <div className="social-chat-loading">Carregando mensagens...</div>
      </main>
    );
  }

  return (
    <main className="social-chat-page">
      <style>{chatStyles}</style>

      <div className="social-chat-app">
        <aside className="social-chat-sidebar">
          <a href="/feed" className="social-chat-logo">
            <span className="social-chat-logo-icon">✦</span>
            <span>Conexões</span>
          </a>

          <nav className="social-chat-nav">
            <a href="/feed"><span>🏠</span> Início</a>
            <a href="/amigos"><span>👥</span> Amigos</a>
            <a href="/reels"><span>🎬</span> Reels</a>
            <a href="/jogos"><span>🎮</span> Jogos</a>
            <a href="/grupo-ia"><span>🤖</span> Grupo de IA</a>
            <a href="/chat" className="selected"><span>💬</span> Mensagens</a>
          </nav>

          <div className="social-chat-sidebar-note">
            <strong>Converse com sua comunidade</strong>
            <p>Suas mensagens privadas ficam organizadas aqui.</p>
          </div>
        </aside>

        <section className="social-chat-center">
          <header className="social-chat-heading">
            <div>
              <span className="social-chat-eyebrow">SUA COMUNIDADE</span>
              <h1>Mensagens</h1>
              <p>Escolha uma pessoa para começar ou continuar uma conversa.</p>
            </div>
            <span className="social-chat-heading-icon">✉</span>
          </header>

          {error && (
            <div className="social-chat-error" role="alert">
              {error}
            </div>
          )}

          <div className="social-chat-layout">
            <aside className="social-chat-people">
              <div className="social-chat-people-title">
                <div>
                  <h2>Pessoas</h2>
                  <p>{profiles.length} pessoas na comunidade</p>
                </div>
                <span>{profiles.length}</span>
              </div>

              <label className="social-chat-search">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar pessoas..."
                />
              </label>

              <div className="social-chat-contact-list">
                {filteredProfiles.map((profile) => {
                  const isSelected = selectedProfile?.id === profile.id;
                  const conversation = getConversation(profile);

                  return (
                    <button
                      type="button"
                      key={profile.id}
                      className={`social-chat-contact ${
                        isSelected ? "active" : ""
                      }`}
                      onClick={() => void openConversation(profile)}
                    >
                      <span className="social-chat-avatar">
                        {profile.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={profile.avatar_url} alt="" />
                        ) : (
                          initials(profile)
                        )}
                      </span>

                      <span className="social-chat-contact-info">
                        <strong>{displayName(profile)}</strong>
                        <small>
                          {conversation ? "Abrir conversa" : "Iniciar conversa"}
                        </small>
                      </span>

                      <span className="social-chat-contact-arrow">›</span>
                    </button>
                  );
                })}

                {filteredProfiles.length === 0 && (
                  <p className="social-chat-no-people">
                    Nenhuma pessoa encontrada.
                  </p>
                )}
              </div>
            </aside>

            <section className="social-chat-window">
              {selectedProfile ? (
                <>
                  <header className="social-chat-window-header">
                    <span className="social-chat-avatar large">
                      {selectedProfile.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={selectedProfile.avatar_url} alt="" />
                      ) : (
                        initials(selectedProfile)
                      )}
                    </span>

                    <div className="social-chat-user-title">
                      <strong>{displayName(selectedProfile)}</strong>
                      <small>
                        {selectedProfile.username
                          ? `@${selectedProfile.username}`
                          : "Conversa privada"}
                      </small>
                    </div>

                    <span className="social-chat-private">🔒 Privado</span>
                  </header>

                  <div className="social-chat-messages">
                    {messages.length === 0 ? (
                      <div className="social-chat-empty">
                        <span>✦</span>
                        <strong>Comece uma conversa</strong>
                        <p>Envie uma mensagem para iniciar o bate-papo.</p>
                      </div>
                    ) : (
                      messages.map((message) => {
                        const isMine = message.sender_id === myId;

                        return (
                          <div
                            key={message.id}
                            className={`social-chat-message ${
                              isMine ? "mine" : ""
                            }`}
                          >
                            {!isMine && (
                              <span className="social-chat-mini-avatar">
                                {initials(selectedProfile)}
                              </span>
                            )}

                            <div className="social-chat-bubble">
                              <p>{message.content}</p>
                              <time>
                                {new Date(message.created_at).toLocaleTimeString(
                                  "pt-BR",
                                  { hour: "2-digit", minute: "2-digit" }
                                )}
                              </time>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form className="social-chat-form" onSubmit={sendMessage}>
                    <input
                      value={text}
                      onChange={(event) => setText(event.target.value)}
                      placeholder={`Escreva para ${displayName(selectedProfile)}...`}
                      aria-label="Escreva uma mensagem"
                    />
                    <button
                      type="submit"
                      disabled={!text.trim() || sending || !selectedConversation}
                    >
                      {sending ? "Enviando..." : "Enviar"}
                      <span>➤</span>
                    </button>
                  </form>

                  <p className="social-chat-footnote">
                    Suas mensagens são privadas entre vocês.
                  </p>
                </>
              ) : (
                <div className="social-chat-welcome">
                  <span>✦</span>
                  <h2>Seu espaço de conversa</h2>
                  <p>
                    Selecione uma pessoa na lista para abrir uma conversa
                    privada.
                  </p>
                </div>
              )}
            </section>
          </div>
        </section>

        <aside className="social-chat-rightbar">
          <div className="social-chat-info-card">
            <span className="social-chat-info-icon">💬</span>
            <h2>Mensagens privadas</h2>
            <p>
              Converse individualmente com pessoas da sua comunidade. Selecione
              um perfil para começar.
            </p>
            <div className="social-chat-divider" />
            <span className="social-chat-info-label">DICAS DE CONVIVÊNCIA</span>
            <div className="social-chat-tip">
              <span>🤝</span>
              <p>Seja respeitoso e gentil nas conversas.</p>
            </div>
            <div className="social-chat-tip">
              <span>🔐</span>
              <p>Não compartilhe informações pessoais sensíveis.</p>
            </div>
          </div>

          {selectedProfile && (
            <div className="social-chat-profile-card">
              <span className="social-chat-profile-avatar">
                {selectedProfile.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selectedProfile.avatar_url} alt="" />
                ) : (
                  initials(selectedProfile)
                )}
              </span>
              <strong>{displayName(selectedProfile)}</strong>
              <small>
                {selectedProfile.username
                  ? `@${selectedProfile.username}`
                  : "Membro da comunidade"}
              </small>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

const chatStyles = `
  .social-chat-page {
    min-height: 100vh;
    padding: 28px 20px;
    color: #f4f2fa;
    background: #0b0b0f;
    font-family: Arial, Helvetica, sans-serif;
  }

  .social-chat-app {
    width: min(1408px, 100%);
    margin: 0 auto;
    display: grid;
    grid-template-columns: 225px minmax(0, 1fr) 245px;
    gap: 22px;
    align-items: start;
  }

  .social-chat-sidebar, .social-chat-rightbar {
    position: sticky;
    top: 22px;
  }

  .social-chat-sidebar { min-height: calc(100vh - 44px); }

  .social-chat-logo {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 8px 12px 27px;
    color: #fff;
    text-decoration: none;
    font-size: 17px;
    font-weight: 700;
  }

  .social-chat-logo-icon {
    display: grid;
    width: 34px;
    height: 34px;
    place-items: center;
    border-radius: 11px;
    background: linear-gradient(135deg, #a84cff, #7444e8);
  }

  .social-chat-nav { display: grid; gap: 5px; }

  .social-chat-nav a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 13px 14px;
    border-radius: 13px;
    color: #d0ced8;
    text-decoration: none;
    font-size: 13px;
  }

  .social-chat-nav a:hover, .social-chat-nav a.selected {
    color: #d4baff;
    background: #211735;
  }

  .social-chat-nav a span { width: 20px; text-align: center; }

  .social-chat-sidebar-note, .social-chat-info-card, .social-chat-profile-card {
    border: 1px solid #2b2a32;
    border-radius: 17px;
    background: #141419;
  }

  .social-chat-sidebar-note { margin-top: 25px; padding: 16px; }
  .social-chat-sidebar-note strong { font-size: 12px; }
  .social-chat-sidebar-note p { margin: 8px 0 0; color: #a5a2b0; font-size: 11px; line-height: 1.6; }

  .social-chat-center { min-width: 0; }

  .social-chat-heading {
    min-height: 112px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    padding: 22px 26px;
    border: 1px solid #34254f;
    border-radius: 20px;
    background:
      radial-gradient(circle at 90% 25%, rgba(153, 70, 255, .35), transparent 28%),
      linear-gradient(115deg, #211333, #15121e 72%);
  }

  .social-chat-eyebrow { color: #c9a3ff; font-size: 9px; font-weight: 700; letter-spacing: 1.4px; }
  .social-chat-heading h1 { margin: 8px 0 5px; font-size: 25px; }
  .social-chat-heading p { margin: 0; color: #bbb6c8; font-size: 12px; }
  .social-chat-heading-icon { color: #c69aff; font-size: 40px; }

  .social-chat-layout {
    min-height: 620px;
    display: grid;
    grid-template-columns: 245px minmax(0, 1fr);
    overflow: hidden;
    border: 1px solid #302e37;
    border-radius: 18px;
    background: #141419;
  }

  .social-chat-people {
    min-width: 0;
    display: flex;
    flex-direction: column;
    border-right: 1px solid #2b2a32;
    background: #111115;
  }

  .social-chat-people-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 15px 14px;
  }

  .social-chat-people-title h2 { margin: 0; font-size: 14px; }
  .social-chat-people-title p { margin: 5px 0 0; color: #9793a2; font-size: 10px; }
  .social-chat-people-title > span {
    display: grid;
    width: 25px;
    height: 25px;
    place-items: center;
    border-radius: 8px;
    color: #d4baff;
    background: #281b3d;
    font-size: 10px;
  }

  .social-chat-search {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 37px;
    margin: 0 12px 14px;
    padding: 0 10px;
    border: 1px solid #302e37;
    border-radius: 10px;
    color: #a5a2b0;
    background: #19191f;
  }

  .social-chat-search span { font-size: 20px; }
  .social-chat-search input {
    width: 100%;
    border: 0;
    outline: 0;
    color: #f4f2fa;
    background: transparent;
    font-size: 11px;
  }

  .social-chat-contact-list { flex: 1; padding: 0 8px 12px; }

  .social-chat-contact {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 8px;
    border: 0;
    border-radius: 11px;
    color: #e6e3ec;
    background: transparent;
    text-align: left;
    cursor: pointer;
  }

  .social-chat-contact:hover, .social-chat-contact.active { background: #251a35; }

  .social-chat-avatar {
    flex: 0 0 37px;
    width: 37px;
    height: 37px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 50%;
    color: white;
    background: linear-gradient(145deg, #a88af2, #6748bd);
    font-size: 12px;
    font-weight: 700;
  }

  .social-chat-avatar img, .social-chat-profile-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .social-chat-contact-info { min-width: 0; flex: 1; }
  .social-chat-contact-info strong, .social-chat-contact-info small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .social-chat-contact-info strong { font-size: 11px; }
  .social-chat-contact-info small { margin-top: 5px; color: #9793a2; font-size: 9px; }
  .social-chat-contact-arrow { color: #878391; font-size: 19px; }
  .social-chat-no-people { padding: 8px; color: #a5a2b0; font-size: 11px; }

  .social-chat-window {
    min-width: 0;
    display: flex;
    flex-direction: column;
    background:
      radial-gradient(ellipse at 80% 10%, rgba(77, 49, 115, .12), transparent 40%),
      #151519;
  }

  .social-chat-window-header {
    min-height: 70px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border-bottom: 1px solid #2b2a32;
  }

  .social-chat-avatar.large { width: 40px; height: 40px; flex-basis: 40px; }
  .social-chat-user-title { min-width: 0; }
  .social-chat-user-title strong, .social-chat-user-title small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .social-chat-user-title strong { font-size: 12px; }
  .social-chat-user-title small { margin-top: 5px; color: #a5a2b0; font-size: 10px; }

  .social-chat-private {
    margin-left: auto;
    padding: 7px 9px;
    border-radius: 16px;
    color: #cfbaff;
    background: #281b3d;
    font-size: 9px;
    white-space: nowrap;
  }

  .social-chat-messages {
    flex: 1;
    min-height: 390px;
    max-height: 500px;
    overflow-y: auto;
    padding: 18px 15px;
  }

  .social-chat-message { display: flex; align-items: flex-end; gap: 7px; margin: 12px 0; }
  .social-chat-message.mine { justify-content: flex-end; }

  .social-chat-mini-avatar {
    flex: 0 0 24px;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: white;
    background: #765ac2;
    font-size: 9px;
    font-weight: 700;
  }

  .social-chat-bubble {
    max-width: 78%;
    padding: 10px 12px 7px;
    border: 1px solid #302e37;
    border-radius: 14px 14px 14px 4px;
    color: #e9e6ee;
    background: #222127;
  }

  .social-chat-message.mine .social-chat-bubble {
    border-color: #7448b4;
    border-radius: 14px 14px 4px 14px;
    color: white;
    background: linear-gradient(135deg, #8250c6, #603c9e);
  }

  .social-chat-bubble p { margin: 0; overflow-wrap: anywhere; font-size: 11px; line-height: 1.5; }
  .social-chat-bubble time { display: block; margin-top: 5px; opacity: .65; font-size: 8px; text-align: right; }

  .social-chat-empty, .social-chat-welcome {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin: auto;
    padding: 25px 15px;
    color: #aaa7b4;
    text-align: center;
  }

  .social-chat-empty { min-height: 350px; }
  .social-chat-empty > span, .social-chat-welcome > span {
    display: grid;
    width: 54px;
    height: 54px;
    place-items: center;
    margin-bottom: 14px;
    border-radius: 18px;
    color: #d2b8ff;
    background: #281b3d;
    font-size: 23px;
  }

  .social-chat-empty strong, .social-chat-welcome h2 { color: #f4f2fa; font-size: 14px; }
  .social-chat-empty p, .social-chat-welcome p { max-width: 290px; font-size: 11px; line-height: 1.6; }
  .social-chat-welcome { flex: 1; }
  .social-chat-welcome h2 { margin: 0; font-size: 17px; }

  .social-chat-form {
    display: flex;
    gap: 8px;
    margin: 0 12px;
    padding: 7px;
    border: 1px solid #302e37;
    border-radius: 12px;
    background: #1b1a20;
  }

  .social-chat-form input {
    min-width: 0;
    flex: 1;
    padding: 0 8px;
    border: 0;
    outline: 0;
    color: #fff;
    background: transparent;
    font-size: 11px;
  }

  .social-chat-form input::placeholder { color: #908d9a; }

  .social-chat-form button {
    padding: 9px 12px;
    border: 0;
    border-radius: 9px;
    color: white;
    background: #7849bc;
    font-size: 10px;
    font-weight: 700;
    cursor: pointer;
  }

  .social-chat-form button span { margin-left: 7px; }
  .social-chat-form button:disabled { opacity: .48; cursor: not-allowed; }
  .social-chat-footnote { margin: 8px 12px 12px; color: #898694; font-size: 9px; text-align: center; }

  .social-chat-rightbar { padding-top: 6px; }
  .social-chat-info-card { padding: 17px; }
  .social-chat-info-icon {
    display: grid;
    width: 36px;
    height: 36px;
    place-items: center;
    margin-bottom: 13px;
    border-radius: 12px;
    background: #281b3d;
  }

  .social-chat-info-card h2 { margin: 0 0 8px; font-size: 13px; }
  .social-chat-info-card > p { margin: 0; color: #a5a2b0; font-size: 11px; line-height: 1.6; }
  .social-chat-divider { height: 1px; margin: 16px 0; background: #302e37; }
  .social-chat-info-label { color: #888593; font-size: 9px; font-weight: 700; letter-spacing: 1px; }

  .social-chat-tip { display: flex; align-items: flex-start; gap: 9px; margin-top: 13px; }
  .social-chat-tip > span { font-size: 14px; }
  .social-chat-tip p { margin: 0; color: #c4c1cc; font-size: 10px; line-height: 1.5; }

  .social-chat-profile-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 14px;
    padding: 18px;
  }

  .social-chat-profile-avatar {
    width: 54px;
    height: 54px;
    display: grid;
    place-items: center;
    overflow: hidden;
    margin-bottom: 10px;
    border-radius: 50%;
    color: white;
    background: linear-gradient(145deg, #a88af2, #6748bd);
    font-weight: 700;
  }

  .social-chat-profile-card strong { font-size: 12px; }
  .social-chat-profile-card small { margin-top: 5px; color: #a5a2b0; font-size: 10px; }

  .social-chat-error {
    margin: 0 0 12px;
    padding: 10px 13px;
    border: 1px solid #6a3540;
    border-radius: 10px;
    color: #ffc3cb;
    background: #291519;
    font-size: 11px;
  }

  .social-chat-loading { margin: 70px auto; color: #c4c1cc; text-align: center; }

  @media (max-width: 1150px) {
    .social-chat-app { grid-template-columns: 190px minmax(0, 1fr); }
    .social-chat-rightbar { display: none; }
  }

  @media (max-width: 760px) {
    .social-chat-page { padding: 12px; }
    .social-chat-app { display: block; }
    .social-chat-sidebar { position: static; min-height: 0; }
    .social-chat-logo { padding: 5px 5px 12px; }
    .social-chat-nav { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 12px; }
    .social-chat-nav a { flex: 0 0 auto; padding: 9px 11px; font-size: 11px; }
    .social-chat-sidebar-note { display: none; }
    .social-chat-heading { min-height: 100px; padding: 18px; }
    .social-chat-layout { min-height: calc(100vh - 190px); grid-template-columns: 95px minmax(0, 1fr); }
    .social-chat-people-title { justify-content: center; padding: 13px 3px 10px; }
    .social-chat-people-title h2 { font-size: 11px; }
    .social-chat-people-title p, .social-chat-people-title > span, .social-chat-search,
    .social-chat-contact-info, .social-chat-contact-arrow { display: none; }
    .social-chat-contact { justify-content: center; padding: 9px 2px; }
    .social-chat-messages { min-height: 350px; padding: 12px 8px; }
    .social-chat-window-header { padding: 10px; }
    .social-chat-private { padding: 6px; font-size: 8px; }
    .social-chat-form { margin: 0 7px; }
    .social-chat-form button { padding: 9px; }
  }
`;

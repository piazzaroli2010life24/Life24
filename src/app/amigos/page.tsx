"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
};

type FriendRequest = {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: string;
};

const sidebarLinks = [
  { label: "Início", icon: "🏠", href: "/feed" },
  { label: "Amigos", icon: "👥", href: "/amigos" },
  { label: "Fotos", icon: "🖼️", href: "/fotos" },
  { label: "Reels", icon: "🎬", href: "/reels" },
  { label: "Jogos", icon: "🎮", href: "/jogos" },
  { label: "Grupo de IA", icon: "🤖", href: "/grupo-ia" },
  { label: "Mensagens", icon: "💬", href: "/chat" },
];

export default function AmigosPage() {
  const supabase = useMemo(() => createClient(), []);
  const [myId, setMyId] = useState("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [friends, setFriends] = useState<Profile[]>([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setError("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setError("Entre na sua conta para gerenciar seus amigos.");
      setLoading(false);
      return;
    }

    const userId = authData.user.id;
    setMyId(userId);

    const [{ data: people, error: peopleError }, { data: requestData, error: requestError }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, full_name, avatar_url")
          .neq("id", userId)
          .order("username"),
        supabase
          .from("friend_requests")
          .select("id, sender_id, receiver_id, status")
          .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
          .eq("status", "pending"),
      ]);

    if (peopleError) setError(peopleError.message);
    if (requestError) setError(requestError.message);

    const allProfiles = (people ?? []) as Profile[];
    const allRequests = (requestData ?? []) as FriendRequest[];

    setProfiles(allProfiles);
    setRequests(allRequests);

    const acceptedIds = new Set(
      allRequests
        .filter((request) => request.status === "accepted")
        .map((request) =>
          request.sender_id === userId
            ? request.receiver_id
            : request.sender_id
        )
    );

    // Carrega solicitações aceitas separadamente, caso a consulta acima
    // seja limitada apenas às pendentes no seu esquema.
    const { data: acceptedRequests, error: acceptedError } = await supabase
      .from("friend_requests")
      .select("sender_id, receiver_id")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .eq("status", "accepted");

    if (acceptedError) {
      setError(acceptedError.message);
    } else {
      for (const request of acceptedRequests ?? []) {
        acceptedIds.add(
          request.sender_id === userId
            ? request.receiver_id
            : request.sender_id
        );
      }
    }

    setFriends(allProfiles.filter((profile) => acceptedIds.has(profile.id)));
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function nameOf(profile: Profile) {
    return profile.full_name || profile.username || "Usuário";
  }

  function initials(profile: Profile) {
    return nameOf(profile).trim().charAt(0).toUpperCase() || "?";
  }

  async function searchPeople() {
    const term = search.trim().replace(/^@/, "");
    if (!term) {
      setResults([]);
      setNotice("Digite um nome ou nome de usuário para buscar.");
      return;
    }

    setSearching(true);
    setNotice("");
    setError("");

    const { data, error: searchError } = await supabase
      .from("profiles")
      .select("id, username, full_name, avatar_url")
      .neq("id", myId)
      .or(`username.ilike.%${term}%,full_name.ilike.%${term}%`)
      .limit(20);

    if (searchError) {
      setError(searchError.message);
      setResults([]);
    } else {
      setResults((data ?? []) as Profile[]);
    }

    setSearching(false);
  }

  async function sendRequest(profile: Profile) {
    setBusyId(profile.id);
    setError("");
    setNotice("");

    const alreadyRequested = requests.some(
      (request) =>
        (request.sender_id === myId && request.receiver_id === profile.id) ||
        (request.receiver_id === myId && request.sender_id === profile.id)
    );

    if (alreadyRequested) {
      setNotice("Você já tem uma solicitação pendente com essa pessoa.");
      setBusyId("");
      return;
    }

    const first = myId < profile.id ? myId : profile.id;
    const second = myId < profile.id ? profile.id : myId;

    const { error: insertError } = await supabase
      .from("friend_requests")
      .insert({
        sender_id: first,
        receiver_id: second,
        status: "pending",
      });

    if (insertError) {
      setError(insertError.message);
    } else {
      setNotice(`Solicitação enviada para ${nameOf(profile)}.`);
      await loadData();
    }

    setBusyId("");
  }

  async function respondToRequest(request: FriendRequest, accept: boolean) {
    setBusyId(request.id);
    setError("");

    if (accept) {
      const { error: updateError } = await supabase
        .from("friend_requests")
        .update({ status: "accepted" })
        .eq("id", request.id)
        .eq("receiver_id", myId);

      if (updateError) setError(updateError.message);
    } else {
      const { error: deleteError } = await supabase
        .from("friend_requests")
        .delete()
        .eq("id", request.id)
        .eq("receiver_id", myId);

      if (deleteError) setError(deleteError.message);
    }

    await loadData();
    setBusyId("");
  }

  const incomingRequests = requests.filter(
    (request) =>
      request.receiver_id === myId && request.status === "pending"
  );

  const outgoingIds = new Set(
    requests
      .filter((request) => request.sender_id === myId)
      .map((request) => request.receiver_id)
  );

  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));

  const suggestedPeople = profiles
    .filter(
      (profile) =>
        !friends.some((friend) => friend.id === profile.id) &&
        !requests.some(
          (request) =>
            request.sender_id === profile.id ||
            request.receiver_id === profile.id
        )
    )
    .slice(0, 6);

  function PersonCard({
    profile,
    action,
  }: {
    profile: Profile;
    action: React.ReactNode;
  }) {
    return (
      <div className="friend-person">
        <span className="friend-avatar">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="" />
          ) : (
            initials(profile)
          )}
        </span>
        <span className="friend-person-details">
          <strong>{nameOf(profile)}</strong>
          <small>{profile.username ? `@${profile.username}` : "Membro da comunidade"}</small>
        </span>
        <span className="friend-person-action">{action}</span>
      </div>
    );
  }

  if (loading) {
    return (
      <main className="friends-page">
        <style>{friendsStyles}</style>
        <p className="friends-loading">Carregando amigos...</p>
      </main>
    );
  }

  return (
    <main className="friends-page">
      <style>{friendsStyles}</style>

      <div className="friends-app">
        <aside className="friends-sidebar">
          <a href="/feed" className="friends-brand">
            <span className="friends-brand-icon">✦</span>
            <span>Conexões</span>
          </a>

          <p className="friends-sidebar-caption">MENU PRINCIPAL</p>
          <nav className="friends-nav">
            {sidebarLinks.map((link) => (
              <a
                href={link.href}
                key={link.href}
                className={link.href === "/amigos" ? "active" : ""}
              >
                <span className="friends-nav-icon">{link.icon}</span>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="friends-sidebar-card">
            <span>✦</span>
            <strong>Boas conexões</strong>
            <p>Amizades tornam a comunidade ainda melhor.</p>
          </div>
        </aside>

        <section className="friends-main">
          <header className="friends-header">
            <div>
              <span className="friends-eyebrow">SUA COMUNIDADE</span>
              <h1>Amigos</h1>
              <p>Descubra pessoas, aceite solicitações e cuide das suas conexões.</p>
            </div>
            <span className="friends-header-icon">♡</span>
          </header>

          {(error || notice) && (
            <div className={error ? "friends-alert error" : "friends-alert"}>
              {error || notice}
            </div>
          )}

          <section className="friends-card">
            <div className="friends-card-heading">
              <div>
                <span className="friends-eyebrow">EXPLORE</span>
                <h2>Encontre pessoas</h2>
                <p>Pesquise pelo nome ou nome de usuário.</p>
              </div>
              <span className="friends-card-icon">⌕</span>
            </div>

            <form
              className="friends-search"
              onSubmit={(event) => {
                event.preventDefault();
                void searchPeople();
              }}
            >
              <span>⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Ex.: Ana Silva ou @ana"
              />
              <button type="submit" disabled={searching}>
                {searching ? "Buscando..." : "Buscar"}
              </button>
            </form>

            {results.length > 0 && (
              <div className="friends-results">
                {results.map((profile) => (
                  <PersonCard
                    key={profile.id}
                    profile={profile}
                    action={
                      friends.some((friend) => friend.id === profile.id) ? (
                        <span className="friends-status">Amigo</span>
                      ) : outgoingIds.has(profile.id) ? (
                        <span className="friends-status">Pendente</span>
                      ) : (
                        <button
                          className="friends-button"
                          onClick={() => void sendRequest(profile)}
                          disabled={busyId === profile.id}
                        >
                          {busyId === profile.id ? "Enviando..." : "Adicionar"}
                        </button>
                      )
                    }
                  />
                ))}
              </div>
            )}
          </section>

          <section className="friends-card">
            <div className="friends-card-heading">
              <div>
                <span className="friends-eyebrow">CONEXÕES</span>
                <h2>Solicitações recebidas</h2>
                <p>Pessoas que querem se conectar com você.</p>
              </div>
              <span className="friends-count">{incomingRequests.length}</span>
            </div>

            {incomingRequests.length === 0 ? (
              <div className="friends-empty">
                <span>✉</span>
                <strong>Tudo em dia</strong>
                <p>Você não tem solicitações pendentes.</p>
              </div>
            ) : (
              <div className="friends-people-list">
                {incomingRequests.map((request) => {
                  const profile = profileById.get(request.sender_id);
                  if (!profile) return null;

                  return (
                    <PersonCard
                      key={request.id}
                      profile={profile}
                      action={
                        <div className="friends-actions">
                          <button
                            className="friends-button"
                            disabled={busyId === request.id}
                            onClick={() => void respondToRequest(request, true)}
                          >
                            Aceitar
                          </button>
                          <button
                            className="friends-button secondary"
                            disabled={busyId === request.id}
                            onClick={() => void respondToRequest(request, false)}
                          >
                            Recusar
                          </button>
                        </div>
                      }
                    />
                  );
                })}
              </div>
            )}
          </section>

          <section className="friends-card">
            <div className="friends-card-heading">
              <div>
                <span className="friends-eyebrow">SUA REDE</span>
                <h2>Meus amigos</h2>
                <p>Suas conexões aceitas aparecem aqui.</p>
              </div>
              <span className="friends-count">{friends.length}</span>
            </div>

            {friends.length === 0 ? (
              <div className="friends-empty compact">
                <span>♡</span>
                <strong>Sua rede está começando</strong>
                <p>Encontre pessoas para adicionar à sua lista de amigos.</p>
              </div>
            ) : (
              <div className="friends-people-list">
                {friends.map((profile) => (
                  <PersonCard
                    key={profile.id}
                    profile={profile}
                    action={
                      <a className="friends-button link-button" href="/chat">
                        Mensagem
                      </a>
                    }
                  />
                ))}
              </div>
            )}
          </section>

          <section className="friends-card">
            <div className="friends-card-heading">
              <div>
                <span className="friends-eyebrow">PARA VOCÊ</span>
                <h2>Pessoas que talvez conheça</h2>
                <p>Descubra novos membros da comunidade.</p>
              </div>
              <span className="friends-card-icon">✧</span>
            </div>

            {suggestedPeople.length === 0 ? (
              <div className="friends-empty compact">
                <p>Não há sugestões no momento. Tente buscar pessoas pelo nome.</p>
              </div>
            ) : (
              <div className="friends-people-list">
                {suggestedPeople.map((profile) => (
                  <PersonCard
                    key={profile.id}
                    profile={profile}
                    action={
                      <button
                        className="friends-button"
                        onClick={() => void sendRequest(profile)}
                        disabled={busyId === profile.id}
                      >
                        {busyId === profile.id ? "Enviando..." : "Adicionar"}
                      </button>
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}

const friendsStyles = `
  .friends-page {
    min-height: 100vh;
    padding: 28px 20px;
    color: #f4f2fa;
    background: #0b0b0f;
    font-family: Arial, Helvetica, sans-serif;
  }

  .friends-app {
    width: min(1320px, 100%);
    margin: 0 auto;
    display: grid;
    grid-template-columns: 225px minmax(0, 1fr);
    gap: 24px;
    align-items: start;
  }

  .friends-sidebar { position: sticky; top: 22px; }
  .friends-brand {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 8px 12px 25px;
    color: #fff;
    text-decoration: none;
    font-size: 17px;
    font-weight: 700;
  }

  .friends-brand-icon {
    display: grid;
    width: 35px;
    height: 35px;
    place-items: center;
    border-radius: 11px;
    color: white;
    background: linear-gradient(135deg, #a84cff, #7444e8);
  }

  .friends-sidebar-caption, .friends-eyebrow {
    color: #b995ee;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 1.4px;
  }

  .friends-sidebar-caption { margin: 0 12px 9px; color: #85818f; }

  .friends-nav { display: grid; gap: 5px; }
  .friends-nav a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 13px;
    border-radius: 12px;
    color: #d0ced8;
    text-decoration: none;
    font-size: 12px;
    transition: background .15s, color .15s;
  }

  .friends-nav a:hover, .friends-nav a.active {
    color: #d4baff;
    background: #211735;
  }

  .friends-nav-icon { width: 20px; text-align: center; }

  .friends-sidebar-card {
    display: grid;
    gap: 9px;
    margin-top: 25px;
    padding: 16px;
    border: 1px solid #302a3a;
    border-radius: 16px;
    background: linear-gradient(145deg, #1c1824, #141419);
  }

  .friends-sidebar-card > span { color: #d1b3ff; }
  .friends-sidebar-card strong { font-size: 12px; }
  .friends-sidebar-card p { margin: 0; color: #aaa6b3; font-size: 11px; line-height: 1.5; }

  .friends-main { min-width: 0; }
  .friends-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 2px 0 18px;
    padding: 12px 6px 14px;
  }

  .friends-header h1 { margin: 8px 0 5px; font-size: 27px; }
  .friends-header p { margin: 0; color: #aaa6b3; font-size: 12px; }
  .friends-header-icon {
    display: grid;
    width: 48px;
    height: 48px;
    place-items: center;
    border: 1px solid #3a2b4e;
    border-radius: 15px;
    color: #d4baff;
    background: #211735;
    font-size: 23px;
  }

  .friends-card {
    margin-bottom: 18px;
    padding: 22px 24px;
    border: 1px solid #2b2a32;
    border-radius: 19px;
    background: #141419;
    box-shadow: 0 12px 35px rgba(0, 0, 0, .13);
  }

  .friends-card-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
  }

  .friends-card-heading h2 { margin: 8px 0 5px; font-size: 17px; }
  .friends-card-heading p { margin: 0; color: #aaa6b3; font-size: 12px; }
  .friends-card-icon { color: #c8a6ff; font-size: 23px; }

  .friends-search {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 6px 7px 6px 13px;
    border: 1px solid #34323b;
    border-radius: 13px;
    color: #a5a2b0;
    background: #1a191f;
  }

  .friends-search > span { font-size: 21px; }
  .friends-search input {
    min-width: 0;
    flex: 1;
    border: 0;
    outline: 0;
    color: #f4f2fa;
    background: transparent;
    font-size: 12px;
  }

  .friends-search input::placeholder { color: #888593; }

  .friends-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 35px;
    padding: 0 13px;
    border: 0;
    border-radius: 10px;
    color: white;
    background: #7849bc;
    text-decoration: none;
    font-size: 10px;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
  }

  .friends-button:hover { background: #895bd0; }
  .friends-button:disabled { opacity: .55; cursor: not-allowed; }
  .friends-button.secondary { border: 1px solid #393640; color: #d4d1db; background: #222127; }
  .friends-button.link-button { min-height: 32px; }

  .friends-results, .friends-people-list { margin-top: 14px; }
  .friend-person {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 64px;
    padding: 10px 0;
    border-top: 1px solid #292830;
  }

  .friend-avatar {
    flex: 0 0 42px;
    width: 42px;
    height: 42px;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: 50%;
    color: #fff;
    background: linear-gradient(145deg, #a274dc, #583b92);
    font-size: 13px;
    font-weight: 700;
  }

  .friend-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .friend-person-details { min-width: 0; flex: 1; }
  .friend-person-details strong, .friend-person-details small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .friend-person-details strong { color: #f0eef5; font-size: 12px; }
  .friend-person-details small { margin-top: 5px; color: #9995a3; font-size: 10px; }
  .friend-person-action { flex: 0 0 auto; }
  .friends-actions { display: flex; gap: 7px; }
  .friends-status { color: #cbb3f1; font-size: 10px; }

  .friends-count {
    display: grid;
    width: 30px;
    height: 30px;
    place-items: center;
    border-radius: 10px;
    color: #d4baff;
    background: #281b3d;
    font-size: 11px;
    font-weight: 700;
  }

  .friends-empty {
    display: flex;
    min-height: 145px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #a5a2b0;
    text-align: center;
  }

  .friends-empty > span {
    display: grid;
    width: 40px;
    height: 40px;
    place-items: center;
    margin-bottom: 10px;
    border-radius: 13px;
    color: #d4baff;
    background: #281b3d;
    font-size: 17px;
  }

  .friends-empty strong { color: #e9e6ee; font-size: 12px; }
  .friends-empty p { margin: 7px 0 0; font-size: 11px; }
  .friends-empty.compact { min-height: 110px; }

  .friends-alert {
    margin: 0 0 14px;
    padding: 11px 14px;
    border: 1px solid #4e3b67;
    border-radius: 11px;
    color: #ddcaff;
    background: #211735;
    font-size: 11px;
  }

  .friends-alert.error {
    border-color: #6a3540;
    color: #ffc3cb;
    background: #291519;
  }

  .friends-loading { margin: 70px auto; color: #ccc8d3; text-align: center; }

  @media (max-width: 760px) {
    .friends-page { padding: 14px; }
    .friends-app { display: block; }
    .friends-sidebar { position: static; margin-bottom: 13px; }
    .friends-brand { padding: 4px 4px 13px; }
    .friends-sidebar-caption, .friends-sidebar-card { display: none; }
    .friends-nav { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 10px; }
    .friends-nav a { flex: 0 0 auto; padding: 9px 11px; font-size: 10px; }
    .friends-card { padding: 17px; }
    .friends-header h1 { font-size: 23px; }
    .friends-header p { max-width: 280px; line-height: 1.5; }
    .friend-person { gap: 8px; }
    .friends-actions { flex-direction: column; }
  }
`;

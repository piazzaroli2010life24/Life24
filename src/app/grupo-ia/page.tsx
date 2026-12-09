"use client";

import { useState } from "react";

const aiTools = [
  {
    name: "ChatGPT",
    category: "Assistentes",
    description: "Converse, escreva, aprenda e crie com o assistente da OpenAI.",
    url: "https://chatgpt.com",
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85",
    label: "Popular",
  },
  {
    name: "Google Gemini",
    category: "Assistentes",
    description: "Assistente do Google para ideias, pesquisas e tarefas do dia a dia.",
    url: "https://gemini.google.com",
    image:
      "https://images.unsplash.com/photo-1676299081847-824916de030a?auto=format&fit=crop&w=900&q=85",
    label: "Destaque",
  },
  {
    name: "Claude",
    category: "Assistentes",
    description: "IA da Anthropic para escrita, análise e conversas complexas.",
    url: "https://claude.ai",
    image:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=85",
    label: "Para escrever",
  },
  {
    name: "Microsoft Copilot",
    category: "Assistentes",
    description: "Assistente de IA da Microsoft para responder e ajudar em tarefas.",
    url: "https://copilot.microsoft.com",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85",
    label: "Destaque",
  },
  {
    name: "Perplexity",
    category: "Pesquisa",
    description: "Pesquise na internet com respostas acompanhadas de fontes.",
    url: "https://www.perplexity.ai",
    image:
      "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=900&q=85",
    label: "Pesquisa",
  },
  {
    name: "Midjourney",
    category: "Imagens",
    description: "Crie imagens a partir de descrições em texto.",
    url: "https://www.midjourney.com",
    image:
      "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=900&q=85",
    label: "Criatividade",
  },
  {
    name: "Canva Magic Studio",
    category: "Design",
    description: "Crie designs e use ferramentas de IA dentro do Canva.",
    url: "https://www.canva.com/magic/",
    image:
      "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=900&q=85",
    label: "Design",
  },
  {
    name: "GitHub Copilot",
    category: "Programação",
    description: "Assistente de programação integrado ao seu fluxo de trabalho.",
    url: "https://github.com/features/copilot",
    image:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=85",
    label: "Programação",
  },
];

const categories = [
  "Todas",
  "Assistentes",
  "Pesquisa",
  "Imagens",
  "Design",
  "Programação",
];

export default function GrupoIAPage() {
  const [category, setCategory] = useState("Todas");

  const filteredTools =
    category === "Todas"
      ? aiTools
      : aiTools.filter((tool) => tool.category === category);

  return (
    <main className="ai-page">
      <style>{styles}</style>

      <div className="ai-app">
        <aside className="ai-sidebar">
          <a href="/feed" className="ai-logo">
            <span className="ai-logo-icon">✦</span>
            <span>Conexões</span>
          </a>

          <nav className="ai-nav">
            <a href="/feed"><span>🏠</span> Início</a>
            <a href="/amigos"><span>👥</span> Amigos</a>
            <a href="/reels"><span>🎬</span> Reels</a>
            <a href="/jogos"><span>🎮</span> Jogos</a>
            <a href="/grupo-ia" className="selected">
              <span>🤖</span> Grupo de IA
            </a>
            <a href="/chat"><span>💬</span> Mensagens</a>
          </nav>

          <div className="ai-sidebar-card">
            <strong>Descubra novas IAs</strong>
            <p>
              Explore ferramentas para estudar, criar, pesquisar e trabalhar.
            </p>
            <a href="#ferramentas">Explorar ferramentas →</a>
          </div>
        </aside>

        <section className="ai-content">
          <header className="ai-hero">
            <div className="ai-hero-copy">
              <span className="ai-eyebrow">CENTRAL DE FERRAMENTAS</span>
              <h1>Descubra ferramentas de IA</h1>
              <p>
                Uma seleção para explorar assistentes e ferramentas de
                inteligência artificial.
              </p>
              <a href="#ferramentas" className="ai-hero-button">
                Explorar IAs
              </a>
            </div>
            <div className="ai-hero-art" aria-hidden="true">✦</div>
          </header>

          <div className="ai-categories" aria-label="Categorias de IA">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="ai-section-heading" id="ferramentas">
            <div>
              <h2>Explore ferramentas</h2>
              <p>Abra o site oficial para conhecer cada ferramenta.</p>
            </div>
            <span>{filteredTools.length} ferramentas</span>
          </div>

          <div className="ai-grid">
            {filteredTools.map((tool) => (
              <article className="ai-card" key={tool.name}>
                <div className="ai-card-image">
                  {/* Imagem ilustrativa da categoria, não é o logotipo oficial. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tool.image} alt="" loading="lazy" />
                  <span className="ai-card-label">{tool.label}</span>
                </div>

                <div className="ai-card-body">
                  <div className="ai-card-title">
                    <h3>{tool.name}</h3>
                    <span className="ai-card-sparkle">✦</span>
                  </div>

                  <p className="ai-card-category">{tool.category}</p>
                  <p className="ai-card-description">{tool.description}</p>

                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ai-card-link"
                  >
                    Acessar site oficial <span>↗</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="ai-rightbar">
          <div className="ai-side-panel">
            <h2>Sobre esta seleção</h2>
            <p>
              Os cartões levam aos sites oficiais das ferramentas. Alguns
              serviços podem exigir cadastro ou oferecer planos pagos.
            </p>
            <div className="ai-side-divider" />
            <span className="ai-side-label">CATEGORIAS</span>
            {categories.slice(1).map((item) => (
              <button
                type="button"
                className="ai-category-row"
                key={item}
                onClick={() => setCategory(item)}
              >
                <span>{categoryIcon(item)}</span>
                {item}
                <b>›</b>
              </button>
            ))}
          </div>

          <div className="ai-side-note">
            <span>💡</span>
            <div>
              <strong>Dica</strong>
              <p>Confira sempre os termos e a disponibilidade no site oficial.</p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

function categoryIcon(category: string) {
  const icons: Record<string, string> = {
    Assistentes: "💬",
    Pesquisa: "🔎",
    Imagens: "🎨",
    Design: "🖌️",
    Programação: "⌨️",
  };

  return icons[category] ?? "✦";
}

const styles = `
  .ai-page {
    min-height: 100vh;
    padding: 28px 20px;
    color: #f4f2fa;
    background: #0b0b0f;
    font-family: Arial, Helvetica, sans-serif;
  }

  .ai-app {
    width: min(1408px, 100%);
    margin: 0 auto;
    display: grid;
    grid-template-columns: 252px minmax(0, 1fr) 272px;
    gap: 26px;
    align-items: start;
  }

  .ai-sidebar {
    position: sticky;
    top: 22px;
    min-height: calc(100vh - 44px);
    display: flex;
    flex-direction: column;
  }

  .ai-logo {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 8px 16px 28px;
    color: #fff;
    text-decoration: none;
    font-size: 17px;
    font-weight: 700;
  }

  .ai-logo-icon {
    display: grid;
    width: 34px;
    height: 34px;
    place-items: center;
    border-radius: 11px;
    background: linear-gradient(135deg, #a84cff, #7444e8);
  }

  .ai-nav { display: grid; gap: 5px; }

  .ai-nav a {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 14px 17px;
    border-radius: 14px;
    color: #d0ced8;
    text-decoration: none;
    font-size: 14px;
  }

  .ai-nav a:hover, .ai-nav a.selected {
    color: #d4baff;
    background: #211735;
  }

  .ai-nav a span { width: 20px; text-align: center; }

  .ai-sidebar-card, .ai-side-panel, .ai-side-note {
    border: 1px solid #2b2a32;
    border-radius: 18px;
    background: #141419;
  }

  .ai-sidebar-card {
    margin-top: 28px;
    padding: 18px;
  }

  .ai-sidebar-card strong, .ai-side-panel h2 { font-size: 14px; }
  .ai-sidebar-card p, .ai-side-panel > p, .ai-side-note p {
    color: #a5a2b0;
    font-size: 12px;
    line-height: 1.6;
  }

  .ai-sidebar-card a {
    display: inline-block;
    margin-top: 8px;
    color: #c5a7ff;
    text-decoration: none;
    font-size: 12px;
    font-weight: 700;
  }

  .ai-content { min-width: 0; }

  .ai-hero {
    position: relative;
    min-height: 230px;
    display: flex;
    align-items: center;
    overflow: hidden;
    padding: 30px 38px;
    border: 1px solid #34254f;
    border-radius: 22px;
    background:
      radial-gradient(circle at 85% 30%, rgba(153, 70, 255, .42), transparent 29%),
      linear-gradient(115deg, #211333, #15121e 72%);
  }

  .ai-hero-copy { position: relative; z-index: 1; max-width: 590px; }
  .ai-eyebrow { color: #c9a3ff; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; }
  .ai-hero h1 { margin: 13px 0 9px; font-size: clamp(25px, 3vw, 36px); letter-spacing: -.8px; }
  .ai-hero p { max-width: 490px; margin: 0; color: #bbb6c8; font-size: 14px; line-height: 1.6; }

  .ai-hero-button {
    display: inline-block;
    margin-top: 19px;
    padding: 10px 16px;
    border-radius: 10px;
    color: #fff;
    background: #8a4bea;
    text-decoration: none;
    font-size: 12px;
    font-weight: 700;
  }

  .ai-hero-art {
    position: absolute;
    right: 45px;
    color: rgba(201, 155, 255, .23);
    font-size: 150px;
    text-shadow: 0 0 55px rgba(174, 92, 255, .28);
  }

  .ai-categories {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    margin: 28px 0 30px;
  }

  .ai-categories button {
    padding: 10px 16px;
    border: 1px solid #2b2a32;
    border-radius: 25px;
    color: #e2e0e8;
    background: #141419;
    font-size: 12px;
    cursor: pointer;
  }

  .ai-categories button:hover { border-color: #8d63d8; }
  .ai-categories button.active { border-color: #fff; color: #15141a; background: #fff; }

  .ai-section-heading {
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }

  .ai-section-heading h2 { margin: 0; font-size: 19px; }
  .ai-section-heading p { margin: 6px 0 0; color: #aaa7b4; font-size: 12px; }
  .ai-section-heading > span { color: #9793a2; font-size: 12px; white-space: nowrap; }

  .ai-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }

  .ai-card {
    overflow: hidden;
    border: 1px solid #302e37;
    border-radius: 17px;
    background: #151519;
    transition: transform .18s ease, border-color .18s ease;
  }

  .ai-card:hover { transform: translateY(-3px); border-color: #7853bd; }

  .ai-card-image {
    position: relative;
    height: 142px;
    overflow: hidden;
    background: #211b2e;
  }

  .ai-card-image::after {
    position: absolute;
    inset: 35% 0 0;
    content: "";
    background: linear-gradient(transparent, rgba(15, 14, 19, .54));
  }

  .ai-card-image img { width: 100%; height: 100%; display: block; object-fit: cover; }

  .ai-card-label {
    position: absolute;
    z-index: 1;
    top: 12px;
    left: 12px;
    padding: 6px 10px;
    border: 1px solid rgba(255, 255, 255, .12);
    border-radius: 18px;
    color: #fff;
    background: rgba(13, 12, 17, .76);
    font-size: 10px;
  }

  .ai-card-body { padding: 14px 15px 15px; }
  .ai-card-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .ai-card-title h3 { overflow: hidden; margin: 0; font-size: 14px; text-overflow: ellipsis; white-space: nowrap; }
  .ai-card-sparkle { color: #c5a0ff; }
  .ai-card-category { margin: 6px 0 8px; color: #a89bbd; font-size: 11px; }
  .ai-card-description { min-height: 38px; margin: 0; color: #aaa7b4; font-size: 11px; line-height: 1.55; }

  .ai-card-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 15px;
    padding: 9px 11px;
    border-radius: 9px;
    color: #e7d9ff;
    background: #281b3d;
    text-decoration: none;
    font-size: 11px;
    font-weight: 700;
  }

  .ai-card-link:hover { background: #392357; }

  .ai-rightbar { position: sticky; top: 22px; padding-top: 54px; }
  .ai-side-panel { padding: 18px; }
  .ai-side-panel h2 { margin: 0 0 9px; }
  .ai-side-panel > p { margin: 0; }
  .ai-side-divider { height: 1px; margin: 17px 0; background: #2b2a32; }
  .ai-side-label { display: block; margin-bottom: 9px; color: #888593; font-size: 9px; font-weight: 700; letter-spacing: 1px; }

  .ai-category-row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 2px;
    border: 0;
    color: #d6d3dd;
    background: transparent;
    text-align: left;
    font-size: 12px;
    cursor: pointer;
  }

  .ai-category-row b { margin-left: auto; color: #888593; font-size: 19px; font-weight: 400; }
  .ai-category-row:hover { color: #c9a3ff; }

  .ai-side-note { display: flex; gap: 11px; margin-top: 14px; padding: 15px; }
  .ai-side-note > span { font-size: 18px; }
  .ai-side-note strong { font-size: 12px; }
  .ai-side-note p { margin: 5px 0 0; }

  @media (max-width: 1100px) {
    .ai-app { grid-template-columns: 210px minmax(0, 1fr); }
    .ai-rightbar { display: none; }
    .ai-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (max-width: 650px) {
    .ai-page { padding: 12px; }
    .ai-app { display: block; }
    .ai-sidebar { position: static; min-height: 0; }
    .ai-logo { padding: 5px 5px 14px; }
    .ai-nav {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 12px;
    }
    .ai-nav a { flex: 0 0 auto; padding: 10px 12px; font-size: 12px; }
    .ai-nav a span { width: auto; }
    .ai-sidebar-card { display: none; }
    .ai-hero { min-height: 205px; padding: 24px 20px; }
    .ai-hero-art { right: 4px; font-size: 100px; }
    .ai-hero h1 { max-width: 330px; }
    .ai-categories { gap: 7px; margin: 20px 0 24px; }
    .ai-categories button { padding: 9px 12px; }
    .ai-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .ai-card-image { height: 112px; }
    .ai-card-body { padding: 11px; }
    .ai-card-title h3 { font-size: 12px; }
    .ai-card-description { min-height: 50px; font-size: 10px; }
    .ai-card-link { padding: 9px; font-size: 10px; }
  }

  @media (max-width: 390px) {
    .ai-grid { grid-template-columns: 1fr; }
    .ai-card-image { height: 160px; }
  }
`;

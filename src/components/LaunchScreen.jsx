export default function LaunchScreen({ onSelect }) {
  return (
    <div className="launch">
      <div className="launch-header">
        <h1 className="launch-title">DUALMIND</h1>
        <p className="launch-sub">Elige tu experiencia</p>
      </div>

      <div className="launch-cards">
        <button className="mode-card mode-card--chat" onClick={() => onSelect('chat')}>
          <span className="mode-icon">💬</span>
          <h2 className="mode-name">CHAT</h2>
          <p className="mode-desc">Habla con un asistente inteligente. Pregunta lo que quieras, explora ideas, resuelve problemas.</p>
          <span className="mode-cta">Empezar a chatear →</span>
        </button>

        <div className="mode-divider">
          <span>O</span>
        </div>

        <button className="mode-card mode-card--debate" onClick={() => onSelect('debate')}>
          <span className="mode-icon">⚔️</span>
          <h2 className="mode-name">DEBATE CLUB</h2>
          <p className="mode-desc">Dos IAs se enfrentan en cualquier tema. Elige un bando, mira la pelea y vota al ganador.</p>
          <span className="mode-cta">Entrar al ring →</span>
        </button>
      </div>

      <style>{`
        .launch {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          gap: 3rem;
          background: radial-gradient(ellipse at 50% 0%, rgba(192, 132, 252, 0.08) 0%, transparent 60%);
        }

        .launch-header {
          text-align: center;
        }

        .launch-title {
          font-family: var(--font-heading);
          font-size: clamp(4rem, 12vw, 9rem);
          letter-spacing: 0.05em;
          background: linear-gradient(135deg, #ffffff 0%, #c084fc 50%, #818cf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }

        .launch-sub {
          color: var(--text-muted);
          font-size: 0.95rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          margin-top: 0.5rem;
        }

        .launch-cards {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          width: 100%;
          max-width: 760px;
        }

        .mode-card {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 2rem;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          text-align: left;
          position: relative;
          overflow: hidden;
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .mode-card::before {
          content: '';
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 0.25s ease;
        }

        .mode-card--chat::before {
          background: radial-gradient(ellipse at top left, rgba(192, 132, 252, 0.12) 0%, transparent 60%);
        }

        .mode-card--debate::before {
          background: radial-gradient(ellipse at top left, rgba(232, 67, 58, 0.08) 0%, rgba(58, 123, 232, 0.08) 100%);
        }

        .mode-card:hover {
          transform: translateY(-4px);
        }

        .mode-card--chat:hover {
          border-color: #c084fc;
          box-shadow: 0 0 40px rgba(192, 132, 252, 0.15);
        }

        .mode-card--debate:hover {
          border-color: var(--alex);
          box-shadow: 0 0 40px rgba(232, 67, 58, 0.12);
        }

        .mode-card:hover::before {
          opacity: 1;
        }

        .mode-icon {
          font-size: 2rem;
        }

        .mode-name {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          letter-spacing: 0.05em;
          color: var(--text);
        }

        .mode-desc {
          font-size: 0.9rem;
          color: var(--text-muted);
          line-height: 1.6;
        }

        .mode-cta {
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          margin-top: 0.5rem;
        }

        .mode-card--chat .mode-cta { color: #c084fc; }
        .mode-card--debate .mode-cta { color: var(--alex); }

        .mode-divider {
          color: var(--text-muted);
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          flex-shrink: 0;
        }

        @media (max-width: 600px) {
          .launch-cards {
            flex-direction: column;
          }
          .mode-divider {
            transform: none;
          }
          .mode-card {
            width: 100%;
          }
          body { overflow: auto; }
        }
      `}</style>
    </div>
  )
}

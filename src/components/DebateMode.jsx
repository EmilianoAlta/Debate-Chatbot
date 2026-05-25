import { useState } from 'react'

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY

async function callDebater(systemPrompt, history) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 300,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history,
      ],
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `HTTP ${res.status}`)
  }
  const data = await res.json()
  return data.choices[0].message.content
}

function buildPrompt(side, topic) {
  if (side === 'alex') {
    return `You are ALEX, a passionate debater. You ALWAYS defend the position IN FAVOR of: "${topic}". Max 3 sentences. No greetings. Use facts and real examples. Never concede your position. Respond in the same language as the topic.`
  }
  if (side === 'jordan') {
    return `You are JORDAN, a cold analytical debater. You ALWAYS defend the position AGAINST: "${topic}". Max 3 sentences. Logic only. Dismantle opposing arguments. Never concede. Respond in the same language as the topic.`
  }
  return ''
}

function buildJudgePrompt(topic, rounds) {
  let allArgs = `Topic: "${topic}"\n\n`
  rounds.forEach((r, i) => {
    allArgs += `--- Round ${i + 1} ---\nALEX (In Favor): ${r.alex}\nJORDAN (Against): ${r.jordan}\n\n`
  })
  return `You are an impartial debate judge. Read all the arguments from both debaters and declare a winner. Explain in 2-3 sentences why one side argued better. Be specific about which arguments were strongest. Respond in the same language as the topic.\n\n${allArgs}`
}

const MAX_ROUNDS = 3

export default function DebateMode({ onBack }) {
  const [topic, setTopic] = useState('')
  const [phase, setPhase] = useState('setup') // setup | debating | voting | verdict
  const [rounds, setRounds] = useState([])
  const [scores, setScores] = useState({ alex: 0, jordan: 0 })
  const [roundVotes, setRoundVotes] = useState({})
  const [verdict, setVerdict] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentRound, setCurrentRound] = useState(null) // pending round being shown

  const currentRoundNum = rounds.length + 1

  async function startDebate() {
    if (!topic.trim() || loading) return
    setError(null)
    setLoading(true)

    try {
      const [alexReply, jordanReply] = await Promise.all([
        callDebater(buildPrompt('alex', topic), [{ role: 'user', content: `The topic is: ${topic}. Make your opening argument.` }]),
        callDebater(buildPrompt('jordan', topic), [{ role: 'user', content: `The topic is: ${topic}. Make your opening argument.` }]),
      ])

      const round = { alex: alexReply, jordan: jordanReply }
      setRounds([round])
      setCurrentRound(round)
      setPhase('voting')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function nextRound() {
    if (loading) return
    setError(null)
    setLoading(true)

    const nextNum = rounds.length + 1

    try {
      const alexHistory = rounds.map(r => [
        { role: 'user', content: `The topic is: ${topic}. Continue arguing your position.` },
        { role: 'assistant', content: r.alex },
      ]).flat()
      alexHistory.push({ role: 'user', content: 'Continue with your next argument.' })

      const jordanHistory = rounds.map(r => [
        { role: 'user', content: `The topic is: ${topic}. Continue arguing your position.` },
        { role: 'assistant', content: r.jordan },
      ]).flat()
      jordanHistory.push({ role: 'user', content: 'Continue with your next argument.' })

      const [alexReply, jordanReply] = await Promise.all([
        callDebater(buildPrompt('alex', topic), alexHistory),
        callDebater(buildPrompt('jordan', topic), jordanHistory),
      ])

      const round = { alex: alexReply, jordan: jordanReply }
      const newRounds = [...rounds, round]
      setRounds(newRounds)
      setCurrentRound(round)

      if (nextNum >= MAX_ROUNDS) {
        setPhase('judging')
        const judgeText = await callDebater(
          buildJudgePrompt(topic, newRounds),
          [{ role: 'user', content: 'Read all arguments and declare a winner.' }]
        )
        setVerdict(judgeText)
        setPhase('verdict')
      } else {
        setPhase('voting')
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function vote(roundIndex, side) {
    setRoundVotes(prev => ({ ...prev, [roundIndex]: side }))
    if (side !== 'tie') {
      setScores(prev => ({ ...prev, [side]: prev[side] + 1 }))
    }
  }

  function reset() {
    setTopic('')
    setPhase('setup')
    setRounds([])
    setScores({ alex: 0, jordan: 0 })
    setRoundVotes({})
    setVerdict(null)
    setError(null)
    setCurrentRound(null)
  }

  const roundIndex = rounds.length - 1
  const hasVoted = roundVotes[roundIndex] !== undefined

  return (
    <div className="debate-layout">
      <header className="debate-header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h2 className="debate-title">DEBATE CLUB</h2>
        {phase !== 'setup' && (
          <div className="scoreboard">
            <span className="score score--alex">{scores.alex}</span>
            <span className="score-sep">–</span>
            <span className="score score--jordan">{scores.jordan}</span>
          </div>
        )}
        {phase === 'setup' && <div style={{ width: 100 }} />}
      </header>

      <div className="debate-body">

        {/* SETUP */}
        {phase === 'setup' && (
          <div className="setup-panel fade-in">
            <div className="setup-intro">
              <div className="fighters">
                <span className="fighter fighter--alex">ALEX</span>
                <span className="vs">VS</span>
                <span className="fighter fighter--jordan">JORDAN</span>
              </div>
              <p className="setup-hint">Escribe un tema y mira a dos IAs pelearse</p>
            </div>
            <div className="setup-form">
              <input
                className="topic-input"
                type="text"
                placeholder="ej. Las redes sociales hacen más daño que bien"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && startDebate()}
                disabled={loading}
              />
              <button
                className="start-btn"
                onClick={startDebate}
                disabled={!topic.trim() || loading}
              >
                {loading ? 'Iniciando…' : 'INICIAR DEBATE'}
              </button>
            </div>
            {error && <div className="debate-error">⚠️ {error}</div>}
          </div>
        )}

        {/* LOADING FIRST ROUND */}
        {loading && phase === 'setup' && (
          <div className="loading-overlay fade-in">
            <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
            <p>Los debatientes están preparando sus argumentos…</p>
          </div>
        )}

        {/* DEBATE ROUNDS */}
        {(phase === 'voting' || phase === 'judging') && currentRound && (
          <div className="debate-arena fade-in">
            <div className="round-label">Ronda {rounds.length} de {MAX_ROUNDS}</div>

            <div className="ring">
              <div className="corner corner--alex">
                <div className="corner-header">
                  <span className="debater-name debater-name--alex">ALEX</span>
                  <span className="stance">A favor</span>
                </div>
                <p className="argument">{currentRound.alex}</p>
              </div>

              <div className="ring-divider">⚡</div>

              <div className="corner corner--jordan">
                <div className="corner-header">
                  <span className="debater-name debater-name--jordan">JORDAN</span>
                  <span className="stance">En contra</span>
                </div>
                <p className="argument">{currentRound.jordan}</p>
              </div>
            </div>

            {/* Previous rounds summary */}
            {rounds.length > 1 && (
              <div className="prev-rounds">
                <p className="prev-rounds-title">Rondas anteriores</p>
                {rounds.slice(0, -1).map((r, i) => (
                  <div key={i} className="prev-round">
                    <span className="prev-round-num">R{i + 1}</span>
                    <span className={`prev-vote prev-vote--${roundVotes[i] || 'tie'}`}>
                      {roundVotes[i] === 'alex' ? '▲ Alex' : roundVotes[i] === 'jordan' ? '▲ Jordan' : '= Tie'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Vote buttons */}
            {phase === 'voting' && !hasVoted && (
              <div className="vote-section">
                <p className="vote-prompt">¿Quién ganó esta ronda?</p>
                <div className="vote-buttons">
                  <button className="vote-btn vote-btn--alex" onClick={() => vote(roundIndex, 'alex')}>▲ Alex</button>
                  <button className="vote-btn vote-btn--tie" onClick={() => vote(roundIndex, 'tie')}>= Tie</button>
                  <button className="vote-btn vote-btn--jordan" onClick={() => vote(roundIndex, 'jordan')}>▲ Jordan</button>
                </div>
              </div>
            )}

            {phase === 'voting' && hasVoted && (
              <div className="voted-section fade-in">
                <p className="voted-label">
                  Votaste por: <strong>{roundVotes[roundIndex] === 'tie' ? 'Empate' : roundVotes[roundIndex] === 'alex' ? 'Alex' : 'Jordan'}</strong>
                </p>
                {rounds.length < MAX_ROUNDS ? (
                  <button
                    className="next-btn"
                    onClick={nextRound}
                    disabled={loading}
                  >
                    {loading ? 'Cargando…' : `Siguiente ronda (${rounds.length + 1}/${MAX_ROUNDS}) →`}
                  </button>
                ) : (
                  <button
                    className="next-btn"
                    onClick={nextRound}
                    disabled={loading}
                  >
                    {loading ? 'Obteniendo veredicto…' : 'Ver veredicto final →'}
                  </button>
                )}
              </div>
            )}

            {phase === 'judging' && (
              <div className="loading-msg fade-in">
                <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                <span style={{ marginLeft: '0.5rem', color: 'var(--text-muted)' }}>El juez está deliberando…</span>
              </div>
            )}

            {error && <div className="debate-error">⚠️ {error}</div>}
          </div>
        )}

        {/* VERDICT */}
        {phase === 'verdict' && verdict && (
          <div className="verdict-panel fade-in">
            <div className="verdict-badge">VEREDICTO FINAL</div>
            <div className="final-scores">
              <div className={`final-score ${scores.alex > scores.jordan ? 'final-score--winner' : ''}`}>
                <span className="fs-name" style={{ color: 'var(--alex)' }}>ALEX</span>
                <span className="fs-num">{scores.alex}</span>
                <span className="fs-label">rondas</span>
              </div>
              <div className="fs-vs">VS</div>
              <div className={`final-score ${scores.jordan > scores.alex ? 'final-score--winner' : ''}`}>
                <span className="fs-name" style={{ color: 'var(--jordan)' }}>JORDAN</span>
                <span className="fs-num">{scores.jordan}</span>
                <span className="fs-label">rondas</span>
              </div>
            </div>
            <div className="judge-card">
              <p className="judge-label">⚖️ Decisión del juez</p>
              <p className="judge-text">{verdict}</p>
            </div>
            <button className="start-btn" onClick={reset}>Nuevo debate</button>
          </div>
        )}
      </div>

      <style>{`
        .debate-layout {
          flex: 1;
          display: flex;
          flex-direction: column;
          height: 100vh;
        }

        .debate-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.5rem;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }

        .back-btn {
          background: transparent;
          color: var(--text-muted);
          font-size: 0.9rem;
          font-weight: 500;
          padding: 0.4rem 0.75rem;
          border-radius: 6px;
          border: 1px solid var(--border);
          width: 80px;
        }
        .back-btn:hover { color: var(--text); border-color: var(--text-muted); }

        .debate-title {
          font-family: var(--font-heading);
          font-size: 1.8rem;
          letter-spacing: 0.08em;
        }

        .scoreboard {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-heading);
          font-size: 1.6rem;
        }
        .score--alex { color: var(--alex); }
        .score--jordan { color: var(--jordan); }
        .score-sep { color: var(--text-muted); }

        .debate-body {
          flex: 1;
          overflow-y: auto;
          padding: 2rem 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* SETUP */
        .setup-panel {
          width: 100%;
          max-width: 620px;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .setup-intro {
          text-align: center;
        }

        .fighters {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          font-family: var(--font-heading);
          font-size: 3rem;
          letter-spacing: 0.05em;
        }
        .fighter--alex { color: var(--alex); }
        .fighter--jordan { color: var(--jordan); }
        .vs { color: var(--text-muted); font-size: 1.5rem; }

        .setup-hint {
          color: var(--text-muted);
          margin-top: 0.75rem;
          font-size: 0.9rem;
        }

        .setup-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .topic-input {
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 1rem 1.25rem;
          color: var(--text);
          font-size: 1rem;
          width: 100%;
        }
        .topic-input:focus { border-color: var(--alex); }
        .topic-input::placeholder { color: var(--text-muted); }

        .start-btn {
          background: linear-gradient(135deg, var(--alex), #c0392b);
          color: #fff;
          font-family: var(--font-heading);
          font-size: 1.4rem;
          letter-spacing: 0.1em;
          padding: 0.85rem;
          border-radius: 10px;
          width: 100%;
        }
        .start-btn:hover:not(:disabled) {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .debate-error {
          background: rgba(232, 67, 58, 0.1);
          border: 1px solid rgba(232, 67, 58, 0.3);
          color: #f87171;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.88rem;
        }

        /* ARENA */
        .debate-arena {
          width: 100%;
          max-width: 900px;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .round-label {
          text-align: center;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--text-muted);
        }

        .ring {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 1rem;
          align-items: start;
        }

        .corner {
          background: var(--surface);
          border-radius: var(--radius);
          padding: 1.25rem;
          border-top: 3px solid transparent;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .corner--alex { border-top-color: var(--alex); background: var(--alex-dim); }
        .corner--jordan { border-top-color: var(--jordan); background: var(--jordan-dim); }

        .corner-header {
          display: flex;
          align-items: baseline;
          gap: 0.5rem;
        }

        .debater-name {
          font-family: var(--font-heading);
          font-size: 1.4rem;
          letter-spacing: 0.05em;
        }
        .debater-name--alex { color: var(--alex); }
        .debater-name--jordan { color: var(--jordan); }

        .stance {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .argument {
          font-size: 0.9rem;
          line-height: 1.65;
          color: var(--text);
        }

        .ring-divider {
          display: flex;
          align-items: center;
          padding-top: 1.25rem;
          font-size: 1.2rem;
          color: var(--text-muted);
        }

        /* Vote */
        .vote-section {
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .vote-prompt {
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }

        .vote-buttons {
          display: flex;
          gap: 0.75rem;
          justify-content: center;
        }

        .vote-btn {
          padding: 0.6rem 1.5rem;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
          border: 1px solid transparent;
        }
        .vote-btn--alex { background: var(--alex-dim); color: var(--alex); border-color: var(--alex); }
        .vote-btn--alex:hover { background: var(--alex); color: #fff; }
        .vote-btn--jordan { background: var(--jordan-dim); color: var(--jordan); border-color: var(--jordan); }
        .vote-btn--jordan:hover { background: var(--jordan); color: #fff; }
        .vote-btn--tie { background: var(--surface2); color: var(--text-muted); border-color: var(--border); }
        .vote-btn--tie:hover { color: var(--text); border-color: var(--text-muted); }

        .voted-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .voted-label {
          font-size: 0.9rem;
          color: var(--text-muted);
        }

        .next-btn {
          background: var(--surface2);
          color: var(--text);
          border: 1px solid var(--border);
          padding: 0.65rem 1.5rem;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
        }
        .next-btn:hover:not(:disabled) {
          border-color: var(--text-muted);
          transform: translateY(-1px);
        }

        .prev-rounds {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          justify-content: center;
        }

        .prev-rounds-title {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }

        .prev-round {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.8rem;
        }

        .prev-round-num {
          color: var(--text-muted);
        }

        .prev-vote--alex { color: var(--alex); font-weight: 600; }
        .prev-vote--jordan { color: var(--jordan); font-weight: 600; }
        .prev-vote--tie { color: var(--text-muted); }

        .loading-msg {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          gap: 4px;
        }

        /* VERDICT */
        .verdict-panel {
          width: 100%;
          max-width: 600px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
        }

        .verdict-badge {
          font-family: var(--font-heading);
          font-size: 1.2rem;
          letter-spacing: 0.2em;
          color: var(--accent);
          border: 1px solid var(--accent);
          padding: 0.4rem 1.2rem;
          border-radius: 4px;
        }

        .final-scores {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .final-score {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          opacity: 0.6;
          transition: opacity 0.3s;
        }
        .final-score--winner { opacity: 1; }

        .fs-name {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          letter-spacing: 0.05em;
        }
        .fs-num {
          font-family: var(--font-heading);
          font-size: 3.5rem;
          line-height: 1;
        }
        .fs-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
        }
        .fs-vs {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          color: var(--text-muted);
        }

        .judge-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 1.5rem;
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .judge-label {
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--text-muted);
        }

        .judge-text {
          font-size: 0.95rem;
          line-height: 1.7;
          color: var(--text);
        }

        /* Responsive */
        @media (max-width: 600px) {
          .ring {
            grid-template-columns: 1fr;
            grid-template-rows: auto auto auto;
          }
          .ring-divider { justify-content: center; padding: 0; }
          .vote-buttons { flex-wrap: wrap; }
          body { overflow: auto; }
        }
      `}</style>
    </div>
  )
}

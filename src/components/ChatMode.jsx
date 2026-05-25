import { useState, useRef, useEffect } from 'react'

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY

async function sendMessage(messages) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 1000,
      messages: [
        { role: 'system', content: 'Eres un asistente inteligente y conciso. Responde siempre en el idioma del usuario.' },
        ...messages,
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

export default function ChatMode({ onBack }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSend() {
    const text = input.trim()
    if (!text || loading) return

    const userMsg = { role: 'user', content: text }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setError(null)
    setLoading(true)

    try {
      const reply = await sendMessage(next)
      setMessages([...next, { role: 'assistant', content: reply }])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="chat-layout">
      <header className="chat-header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h2 className="chat-title">CHAT</h2>
        <div style={{ width: 80 }} />
      </header>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-empty">
            <span className="chat-empty-icon">💬</span>
            <p>Pregúntame lo que quieras. Seré claro y directo.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`bubble-row ${m.role === 'user' ? 'bubble-row--user' : 'bubble-row--ai'} fade-in`}>
            {m.role === 'assistant' && <div className="avatar avatar--ai">AI</div>}
            <div className={`bubble ${m.role === 'user' ? 'bubble--user' : 'bubble--ai'}`}>
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="bubble-row bubble-row--ai fade-in">
            <div className="avatar avatar--ai">AI</div>
            <div className="bubble bubble--ai bubble--typing">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}

        {error && (
          <div className="chat-error fade-in">
            ⚠️ {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="chat-input-area">
        <textarea
          ref={inputRef}
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Escribe un mensaje... (Enter para enviar)"
          rows={1}
          disabled={loading}
        />
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!input.trim() || loading}
        >
          ↑
        </button>
      </div>

      <style>{`
        .chat-layout {
          flex: 1;
          display: flex;
          flex-direction: column;
          height: 100vh;
          max-width: 800px;
          margin: 0 auto;
          width: 100%;
        }

        .chat-header {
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

        .chat-title {
          font-family: var(--font-heading);
          font-size: 1.8rem;
          letter-spacing: 0.08em;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .chat-empty {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          color: var(--text-muted);
          font-size: 0.95rem;
        }
        .chat-empty-icon { font-size: 2.5rem; }

        .bubble-row {
          display: flex;
          align-items: flex-end;
          gap: 0.6rem;
        }
        .bubble-row--user { flex-direction: row-reverse; }

        .avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.65rem;
          font-weight: 700;
          flex-shrink: 0;
          letter-spacing: 0.02em;
        }
        .avatar--ai {
          background: linear-gradient(135deg, #c084fc, #818cf8);
          color: #fff;
        }

        .bubble {
          max-width: 72%;
          padding: 0.75rem 1rem;
          border-radius: 16px;
          font-size: 0.92rem;
          line-height: 1.6;
          white-space: pre-wrap;
          word-break: break-word;
        }
        .bubble--user {
          background: linear-gradient(135deg, #7c3aed, #6d28d9);
          color: #fff;
          border-bottom-right-radius: 4px;
        }
        .bubble--ai {
          background: var(--surface2);
          color: var(--text);
          border-bottom-left-radius: 4px;
        }
        .bubble--typing {
          display: flex;
          gap: 4px;
          align-items: center;
          padding: 0.9rem 1rem;
        }

        .chat-error {
          background: rgba(232, 67, 58, 0.1);
          border: 1px solid rgba(232, 67, 58, 0.3);
          color: #f87171;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.88rem;
        }

        .chat-input-area {
          padding: 1rem 1.5rem;
          border-top: 1px solid var(--border);
          display: flex;
          gap: 0.75rem;
          align-items: flex-end;
          flex-shrink: 0;
        }

        .chat-input {
          flex: 1;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 0.75rem 1rem;
          color: var(--text);
          font-size: 0.92rem;
          resize: none;
          max-height: 120px;
          line-height: 1.5;
        }
        .chat-input:focus { border-color: #7c3aed; }
        .chat-input::placeholder { color: var(--text-muted); }

        .send-btn {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          background: linear-gradient(135deg, #7c3aed, #6d28d9);
          color: #fff;
          font-size: 1.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .send-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          transform: scale(1.05);
        }
      `}</style>
    </div>
  )
}

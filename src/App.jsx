import { useEffect, useRef, useState } from 'react'
import { Bot, Code2, GraduationCap, Send, Sparkles, Trash2, Wifi, WifiOff, LoaderCircle, Plus, MessageCircle } from 'lucide-react'

const API_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

const suggestions = [
  'Explain Python variables',
  'What is a for loop?',
  'Explain lists vs tuples',
  'How do Python functions work?',
]

function App() {
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [backendStatus, setBackendStatus] = useState('checking')
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const inputRef = useRef(null)

  async function checkBackend() {
    if (!API_URL) {
      setBackendStatus('offline')
      return
    }
    try {
      const response = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(10000) })
      if (!response.ok) throw new Error('Backend unavailable')
      const data = await response.json()
      setBackendStatus(data.status === 'ok' ? 'online' : 'offline')
    } catch {
      setBackendStatus('offline')
    }
  }

  useEffect(() => {
    checkBackend()
    const interval = setInterval(checkBackend, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  async function sendQuestion(value = question) {
    const text = value.trim()
    if (!text || loading) return
    if (!API_URL) {
      setError('Backend URL is missing. Add VITE_API_BASE_URL in your Vercel project environment variables.')
      return
    }

    setError('')
    setMessages((current) => [...current, { role: 'user', content: text }])
    setQuestion('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
        signal: AbortSignal.timeout(120000),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.detail || data.error || `Request failed (${response.status})`)
      if (!data.answer) throw new Error('The backend returned an empty answer.')
      setMessages((current) => [...current, { role: 'assistant', content: data.answer }])
      setBackendStatus('online')
    } catch (err) {
      const message = err.name === 'TimeoutError'
        ? 'The request took too long. Your Railway service may be waking up. Please try again.'
        : err.message.includes('Failed to fetch')
          ? 'Could not reach the backend. Check the Railway URL and make sure CORS allows your Vercel domain.'
          : err.message || 'Something went wrong while contacting the backend.'
      setMessages((current) => [...current, { role: 'assistant', content: `Sorry, ${message}` }])
      setBackendStatus('offline')
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  function clearChat() {
    setMessages([])
    setError('')
    setQuestion('')
    inputRef.current?.focus()
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendQuestion()
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Code2 size={21} /></div>
          <div><div className="brand-name">Py<span>Teacher</span></div><div className="brand-caption">YOUR PYTHON COMPANION</div></div>
        </div>

        <button className="new-chat" onClick={clearChat}><Plus size={17} /> New conversation</button>

        <div className="sidebar-section-label">LEARN PYTHON</div>
        <div className="nav-item active"><MessageCircle size={17} /> <span>AI Tutor</span></div>
        <div className="sidebar-note">
          <div className="note-icon"><GraduationCap size={19} /></div>
          <div><strong>Learn at your pace</strong><p>Ask questions, explore concepts, and build your Python skills one step at a time.</p></div>
        </div>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-heading">
              {backendStatus === 'online' ? <Wifi size={15} /> : backendStatus === 'checking' ? <LoaderCircle className="spin" size={15} /> : <WifiOff size={15} />}
              <span>Backend status</span>
              <span className={`status-dot ${backendStatus}`} />
            </div>
            <div className={`connection-status ${backendStatus}`}>{backendStatus === 'checking' ? 'Checking connection…' : backendStatus === 'online' ? 'Connected to Railway' : 'Not connected'}</div>
            <button className="retry-link" onClick={checkBackend}>Check connection</button>
          </div>
          <div className="sidebar-footer">Powered by FastAPI &amp; Groq</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-icon"><Code2 size={18} /></div><strong>PyTeacher</strong></div>
          <div className="topbar-context"><span className="context-dot" /> Python learning assistant</div>
          <button className="clear-button" onClick={clearChat} disabled={!messages.length && !question}><Trash2 size={15} /><span>Clear chat</span></button>
        </header>

        <section className={`chat-area ${messages.length === 0 ? 'empty' : ''}`}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon"><Bot size={30} /></div>
              <div className="eyebrow"><Sparkles size={13} /> YOUR PERSONAL PYTHON TUTOR</div>
              <h1>Let's learn <span>Python.</span></h1>
              <p className="welcome-description">Have a question? I'm here to make Python easier to understand. Ask me anything, from the basics to more advanced concepts.</p>
              <div className="suggestion-heading">NOT SURE WHERE TO START?</div>
              <div className="suggestions">
                {suggestions.map((item) => <button key={item} onClick={() => sendQuestion(item)}>{item}<span>↗</span></button>)}
              </div>
            </div>
          ) : (
            <div className="conversation">
              {messages.map((message, index) => (
                <div className={`message-row ${message.role}`} key={index}>
                  <div className={`avatar ${message.role}`}>{message.role === 'assistant' ? <Bot size={17} /> : <span>Y</span>}</div>
                  <div className="message-content">
                    <div className="message-author">{message.role === 'assistant' ? 'PyTeacher' : 'You'}</div>
                    <div className="message-bubble">{message.content}</div>
                  </div>
                </div>
              ))}
              {loading && <div className="message-row assistant"><div className="avatar assistant"><Bot size={17} /></div><div className="message-content"><div className="message-author">PyTeacher</div><div className="typing"><span /><span /><span /><em>Thinking…</em></div></div></div>}
              <div ref={endRef} />
            </div>
          )}
        </section>

        <footer className="composer-wrap">
          {error && <div className="inline-error">{error}</div>}
          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); handleSubmit(event) } }}
              placeholder="Ask me anything about Python…"
              rows={1}
              disabled={loading}
              aria-label="Your Python question"
            />
            <button className="send-button" type="submit" disabled={!question.trim() || loading} aria-label="Send question">
              {loading ? <LoaderCircle className="spin" size={18} /> : <Send size={17} />}
            </button>
          </form>
          <div className="composer-hint">Press <kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</div>
        </footer>
      </main>
    </div>
  )
}

export default App

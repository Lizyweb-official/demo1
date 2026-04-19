import { useState, useEffect } from 'react'

// ── API URL — reads from .env file automatically ───────────────────────────
// During development: uses localhost:4000
// After deploying:    uses your DigitalOcean backend URL
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// ── Small reusable components ─────────────────────────────────────────────

function StatusBar({ ok, info }) {
  return (
    <div className={`status-row ${ok ? '' : 'error'}`}>
      <div className={`dot ${ok ? 'green' : 'red'}`}></div>
      <div className={`status-text ${ok ? '' : 'error'}`}>
        {ok
          ? `✅ Backend connected!  •  ${info?.time}  •  ${info?.status}`
          : '❌ Backend not connected — make sure npm start is running in the backend folder'
        }
      </div>
    </div>
  )
}

function QuoteBox({ quote }) {
  if (!quote) return <div className="loading">Click the button to get a quote</div>
  return (
    <div className="quote-box">
      <div className="quote-text">"{quote.text}"</div>
      <div className="quote-author">— {quote.author}</div>
    </div>
  )
}

function QuoteList({ quotes, loading }) {
  if (loading) return <div className="loading">Loading quotes...</div>
  return (
    <div className="all-quotes">
      {quotes.map(q => (
        <div key={q.id} className="quote-item">
          <div className="q-num">{q.id}</div>
          <div>
            <div className="q-text">"{q.text}"</div>
            <div className="q-author">— {q.author}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Main App component ────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab]             = useState('random')
  const [serverInfo, setServerInfo] = useState(null)
  const [serverOk, setServerOk]   = useState(false)
  const [randomQuote, setRandom]  = useState(null)
  const [allQuotes, setAllQuotes] = useState([])
  const [loading, setLoading]     = useState(false)
  const [newText, setNewText]     = useState('')
  const [newAuthor, setNewAuthor] = useState('')
  const [msg, setMsg]             = useState(null)

  // Check backend when page loads
  useEffect(() => {
    fetch(`${API}/api/hello`)
      .then(r => r.json())
      .then(data => { setServerInfo(data); setServerOk(true) })
      .catch(() => setServerOk(false))
  }, [])

  // Load content when tab changes
  useEffect(() => {
    setMsg(null)
    if (tab === 'random') fetchRandom()
    if (tab === 'all')    fetchAll()
  }, [tab])

  function fetchRandom() {
    setLoading(true)
    fetch(`${API}/api/quotes/random`)
      .then(r => r.json())
      .then(data => { setRandom(data.quote); setLoading(false) })
      .catch(() => setLoading(false))
  }

  function fetchAll() {
    setLoading(true)
    fetch(`${API}/api/quotes`)
      .then(r => r.json())
      .then(data => { setAllQuotes(data.quotes); setLoading(false) })
      .catch(() => setLoading(false))
  }

  function addQuote() {
    if (!newText.trim() || !newAuthor.trim()) {
      setMsg({ text: 'Please fill both fields!', type: 'error' })
      return
    }
    fetch(`${API}/api/quotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: newText, author: newAuthor }),
    })
      .then(r => r.json())
      .then(data => {
        setMsg({ text: `✅ Quote by ${newAuthor} added successfully!`, type: 'success' })
        setNewText('')
        setNewAuthor('')
        fetchAll()
      })
      .catch(() => setMsg({ text: '❌ Failed to add quote', type: 'error' }))
  }

  return (
    <div className="container">

      {/* Header */}
      <div className="card">
        <h1>🚀 My First Full-Stack App</h1>
        <p className="subtitle">React (Frontend) + Node.js (Backend) — No Database</p>
        <StatusBar ok={serverOk} info={serverInfo} />
      </div>

      {/* Quotes section */}
      <div className="card">
        <h2>💬 Motivational Quotes</h2>

        {/* Tab buttons */}
        <div className="tabs">
          {['random', 'all', 'add'].map(t => (
            <button
              key={t}
              className={`tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'random' ? 'Random Quote' : t === 'all' ? 'All Quotes' : 'Add Quote'}
            </button>
          ))}
        </div>

        {/* Tab: Random */}
        {tab === 'random' && (
          <div>
            {loading
              ? <div className="loading">Loading...</div>
              : <QuoteBox quote={randomQuote} />
            }
            <button className="btn btn-blue" onClick={fetchRandom} disabled={loading}>
              {loading ? 'Loading...' : '🔀 Get New Quote'}
            </button>
          </div>
        )}

        {/* Tab: All Quotes */}
        {tab === 'all' && (
          <div>
            <QuoteList quotes={allQuotes} loading={loading} />
            <button className="btn btn-blue" style={{ marginTop: 12 }} onClick={fetchAll} disabled={loading}>
              🔄 Refresh
            </button>
          </div>
        )}

        {/* Tab: Add Quote */}
        {tab === 'add' && (
          <div>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 8 }}>
              Add your own motivational quote!
            </p>
            <div className="form-row">
              <input
                placeholder="Your quote text here..."
                value={newText}
                onChange={e => setNewText(e.target.value)}
              />
            </div>
            <div className="form-row">
              <input
                placeholder="Author name"
                value={newAuthor}
                onChange={e => setNewAuthor(e.target.value)}
              />
              <button className="btn btn-green" onClick={addQuote}>+ Add Quote</button>
            </div>
            {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}
          </div>
        )}
      </div>

      {/* Info card */}
      <div className="info-card">
        <div className="info-grid">
          <div className="info-box">
            <div className="info-box-title" style={{ color: '#38bdf8' }}>
              Frontend (React + Vite)
            </div>
            <div className="info-box-desc">
              Proper React app • Runs on port 3000 • npm run dev • Builds to dist/ folder for hosting
            </div>
          </div>
          <div className="info-box">
            <div className="info-box-title" style={{ color: '#4ade80' }}>
              Backend (Node.js)
            </div>
            <div className="info-box-desc">
              Express.js • Runs on port 4000 • npm start • Stores quotes in memory • Returns JSON
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

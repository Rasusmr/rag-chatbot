import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Hi! Upload a PDF on the home page and I will answer questions about it.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedDoc, setSelectedDoc] = useState('')
  const [documents, setDocuments] = useState([])
  const bottomRef = useRef(null)

  useEffect(() => {
    axios.get('http://localhost:8000/documents')
      .then(res => {
        setDocuments(res.data.documents)
        const saved = localStorage.getItem('selected_doc')
        if (saved) setSelectedDoc(saved)
      })
      .catch(console.error)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim()) return
    if (!selectedDoc) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Please select a document first!'
      }])
      return
    }

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post('http://localhost:8000/chat', {
        question: input,
        document: selectedDoc
      })

      setMessages(prev => [...prev,
        {
          role: 'assistant',
          content: res.data.answer,
          sources: res.data.sources
        }
      ])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Error getting answer. Make sure backend is running.'
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 65px)' }}>

      {/* Document selector */}
      <div style={{ padding: '16px 24px', background: '#111827', borderBottom: '1px solid #1f2937' }}>
        <select value={selectedDoc} onChange={e => setSelectedDoc(e.target.value)}
          style={{ maxWidth: '400px', margin: 0 }}>
          <option value="">-- Select a document --</option>
          {documents.map((doc, i) => (
            <option key={i} value={doc}>{doc}</option>
          ))}
        </select>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex',
            justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
          }}>
            <div style={{
              maxWidth: '70%',
              padding: '14px 18px',
              borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: msg.role === 'user'
                ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                : '#1f2937',
              color: '#e2e8f0',
              fontSize: '14px',
              lineHeight: '1.6'
            }}>
              {msg.content}

              {/* Sources */}
              {msg.sources && msg.sources.length > 0 && (
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #374151' }}>
                  <p style={{ color: '#6366f1', fontSize: '12px', marginBottom: '8px' }}>
                    📌 Source chunks used:
                  </p>
                  {msg.sources.map((src, j) => (
                    <p key={j} style={{
                      color: '#94a3b8', fontSize: '12px',
                      background: '#111827', padding: '8px',
                      borderRadius: '6px', marginBottom: '4px'
                    }}>
                      {src.substring(0, 150)}...
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{
              padding: '14px 18px', background: '#1f2937',
              borderRadius: '18px 18px 18px 4px', color: '#94a3b8'
            }}>
              🤔 Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '16px 24px', background: '#111827',
        borderTop: '1px solid #1f2937',
        display: 'flex', gap: '12px', alignItems: 'center'
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask anything about your document..."
          style={{ margin: 0, flex: 1 }}
          disabled={loading}
        />
        <button className="btn-primary"
          onClick={sendMessage}
          disabled={loading}
          style={{ padding: '12px 24px', whiteSpace: 'nowrap' }}>
          {loading ? '⏳' : 'Send ➤'}
        </button>
      </div>

    </div>
  )
}
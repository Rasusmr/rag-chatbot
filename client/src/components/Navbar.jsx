import { useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()

  return (
    <nav style={{
      background: '#111827',
      padding: '16px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid #1f2937'
    }}>
      <h2 style={{
        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        cursor: 'pointer'
      }} onClick={() => navigate('/')}>
        🧠 RAG Chatbot
      </h2>
      <div style={{ display: 'flex', gap: '12px' }}>
        <button className="btn-secondary" onClick={() => navigate('/')}>
          Upload
        </button>
        <button className="btn-primary" onClick={() => navigate('/chat')}>
          Chat
        </button>
      </div>
    </nav>
  )
}
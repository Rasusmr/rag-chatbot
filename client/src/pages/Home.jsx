import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Home() {
  const navigate = useNavigate()
  const [uploading, setUploading] = useState(false)
  const [documents, setDocuments] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = () => {
    axios.get('http://localhost:8000/documents')
      .then(res => setDocuments(res.data.documents))
      .catch(console.error)
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    setMessage('')
    setError('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post('http://localhost:8000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setMessage(`✅ ${res.data.filename} uploaded — ${res.data.chunks} chunks created`)
      fetchDocuments()
    } catch (err) {
      setError('❌ Upload failed. Make sure it is a valid PDF.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="container" style={{ marginTop: '40px' }}>

      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <h1 style={{ fontSize: '48px', marginBottom: '16px' }}>
          🧠 RAG Chatbot
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '18px', maxWidth: '500px', margin: '0 auto' }}>
          Upload any PDF and chat with it using AI.
          Powered by Gemini + ChromaDB vector search.
        </p>
      </div>

      {/* Upload Card */}
      <div className="card" style={{ textAlign: 'center' }}>
        <h3 style={{ marginBottom: '8px' }}>📄 Upload PDF Document</h3>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>
          Your document will be chunked, embedded, and stored in ChromaDB
        </p>

        <label style={{
          display: 'inline-block',
          padding: '16px 32px',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: '12px',
          cursor: 'pointer',
          fontSize: '16px',
          fontWeight: '600'
        }}>
          {uploading ? '⏳ Processing...' : '📁 Choose PDF File'}
          <input type="file" accept=".pdf" onChange={handleUpload}
            style={{ display: 'none' }} disabled={uploading} />
        </label>

        {message && (
          <p style={{ color: '#22c55e', marginTop: '16px', fontSize: '14px' }}>{message}</p>
        )}
        {error && (
          <p style={{ color: '#ef4444', marginTop: '16px', fontSize: '14px' }}>{error}</p>
        )}
      </div>

      {/* Pipeline explanation */}
      <div className="card">
        <h3 style={{ marginBottom: '20px' }}>⚙️ How It Works</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          {[
            { icon: '📄', title: 'Upload PDF', desc: 'PyMuPDF extracts raw text from your document' },
            { icon: '✂️', title: 'Chunking', desc: 'Text split into 500 word overlapping chunks' },
            { icon: '🧮', title: 'Embeddings', desc: 'sentence-transformers converts chunks to vectors' },
            { icon: '💾', title: 'ChromaDB', desc: 'Vectors stored in local vector database' },
          ].map((step, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '16px', background: '#1f2937', borderRadius: '12px' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>{step.icon}</div>
              <h4 style={{ marginBottom: '8px', color: '#6366f1' }}>{step.title}</h4>
              <p style={{ color: '#94a3b8', fontSize: '13px' }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Uploaded documents */}
      {documents.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>📚 Uploaded Documents</h3>
          {documents.map((doc, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px', background: '#1f2937', borderRadius: '8px', marginBottom: '8px'
            }}>
              <span style={{ fontSize: '14px' }}>📄 {doc}</span>
              <button className="btn-primary" style={{ padding: '8px 16px' }}
                onClick={() => {
                  localStorage.setItem('selected_doc', doc)
                  navigate('/chat')
                }}>
                Chat with this
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}
"use client"
import { useState } from "react"
export default function Page() {
  const [prompt, setPrompt] = useState("")
  const [answer, setAnswer] = useState("")
  const [loading, setLoading] = useState(false)
  async function askAI() {
    if (!prompt.trim()) return
    setLoading(true)
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ prompt })
      })
      const j = await r.json()
      setAnswer(j.answer || j.error || "No response")
    } catch(e) {
      setAnswer("Error: " + e.message)
    }
    setLoading(false)
  }
  async function summarizeMetrics(metrics) {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ 
        prompt: `Summarize these ML metrics in plain English: ${JSON.stringify(metrics)}. Give 2 insights and 1 next step.` 
      })
    })
    const j = await r.json()
    setAnswer(j.answer)
  }
  return (
    <div style={{maxWidth: 700, margin: "40px auto", padding: 20}}>
      <h1>BipdeepAI — AI Brain</h1>
      <div style={{display: "flex", gap: 10, marginTop: 20}}>
        <input
          value={prompt}
          onChange={e=>setPrompt(e.target.value)}
          placeholder="Ask BipdeepAI anything about your data..."
          style={{flex: 1, padding: 12, borderRadius: 8, border: "1px solid #ccc"}}
          onKeyDown={e=> e.key === 'Enter' && askAI()}
        />
        <button
          onClick={askAI}
          disabled={loading}
          style={{padding: "12px 20px", borderRadius: 8, background: "#000", color: "#fff", cursor: "pointer"}}
        >
          {loading ? "..." : "Ask"}
        </button>
      </div>
      {answer && (
        <div style={{marginTop: 20, padding: 16, background: "#f6f6f6", borderRadius: 8, whiteSpace: "pre-wrap"}}>
          {answer}
        </div>
      )}
        <button onClick={()=>summarizeMetrics({accuracy: 0.96, f1: 0.95})} style={{marginTop:12}}>
          ✨ Explain Last Training
        </button>
    </div>
  )
}

"use client"
import { useState } from "react"
const [prompt, setPrompt] = useState("")
const [answer, setAnswer] = useState("")
async function askAI() {
  const r = await fetch("/api/chat", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ prompt })
  })
  const j = await r.json()
  setAnswer(j.answer)
}
return (
  <>
    <input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ask BipdeepAI..." />
    <button onClick={askAI}>Ask</button>
    <p>{answer}</p>
  </>
)

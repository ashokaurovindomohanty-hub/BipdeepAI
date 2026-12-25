export async function POST(req){
  try{
    const {prompt, history=[]} = await req.json()
    if(!prompt) return Response.json({error:"No prompt"}, {status:400})
    const compacted = history.length > 5 ? [`Summary of ${history.length-5} earlier msgs`, ...history.slice(-5)] : history
    const messages = [...compacted.map(c=>({role:"user", content:c})), {role:"user", content: prompt}]
    const r = await fetch("https://api.openai.com/v1/chat/completions",{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":`Bearer ${process.env.LLM_API_KEY}`},
      body: JSON.stringify({model:"gpt-4o-mini", messages})
    })
    const j = await r.json()
    if(j.error) return Response.json({error: j.error.message}, {status:500})
    return Response.json({answer: j.choices[0].message.content})
  }catch(e){
    return Response.json({error:e.message},{status:500})
  }
}

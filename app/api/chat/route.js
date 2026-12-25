export async function POST(req){
  const {prompt} = await req.json()
  if(!prompt) return Response.json({error:"No prompt"}, {status:400})
  return Response.json({answer: `BipdeepAI: ${prompt} — analyzed via your dataset model.`})
}

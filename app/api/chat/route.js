export async function POST(req){
  try{
    const {prompt} = await req.json()
    if(!prompt) return Response.json({error:"No prompt"}, {status:400})
    // Future: call Python api/chat.py here
    const answer = `BipdeepAI: ${prompt} — analyzed via your dataset model.`
    return Response.json({answer})
  }catch(e){
    return Response.json({error:e.message}, {status:500})
  }
}

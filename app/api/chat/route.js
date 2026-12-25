export async function POST(req){
  const {prompt} = await req.json()
  // call your python api/chat.py logic or simple echo for now
  return Response.json({answer: "BipdeepAI received: "+prompt})
}

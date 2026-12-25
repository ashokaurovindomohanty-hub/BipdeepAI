export async function POST(req){
  try{
    const body = await req.json()
    // forward to Python logic if needed, for now mock success
    return Response.json({
      accuracy: 0.95,
      f1: 0.94,
      message: "Mock analyze - Python api/analyze.py bypassed for Next.js",
      received: body
    })
  }catch(e){
    return Response.json({error:e.message}, {status:500})
  }
}

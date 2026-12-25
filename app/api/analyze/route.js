export async function POST(req){
  try{
    const body = await req.json()
    return Response.json({
      accuracy: 0.95,
      f1: 0.94,
      metrics: [{label:"accuracy", value:0.95},{label:"f1", value:0.94}],
      confusion: [[1,0],[0,1]],
      feature_importance: [{feature:"sepal_length", importance:0.5}],
      received: body
    })
  }catch(e){
    return Response.json({error:e.message},{status:500})
  }
}

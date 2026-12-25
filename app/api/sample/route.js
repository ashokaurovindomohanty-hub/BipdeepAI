import { promises as fs } from "fs"
export async function GET(){
  try{
    const csv = await fs.readFile("src/iris.csv","utf8").catch(()=> "")
    return Response.json({csv})
  }catch(e){ return Response.json({error:e.message},{status:500}) }
}

import fs from 'fs'
const abi=JSON.parse(fs.readFileSync('build/contracts_TripleReceiptBridge_sol_TripleReceiptBridge.abi','utf8'))
abi.filter(x=>x.type=='function').forEach(f=>console.log(f.name, JSON.stringify(f.inputs.map(i=>i.type))))

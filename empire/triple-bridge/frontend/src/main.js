import { ethers } from "ethers";
import abi from "./abi.json";
const ADDR="0xd7278b29D1858BB4047e39d05B3AE0d1FbFE9E7B";
const RPC="https://ethereum-sepolia-rpc.publicnode.com";
document.body.innerHTML=`<style>
*{box-sizing:border-box}body{margin:0;background:#0a0f1e;color:#e6edff;font-family:Inter,system-ui}
.wrap{max-width:900px;margin:40px auto;padding:24px}
.card{background:rgba(255,255,255,0.06);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:24px}
h1{margin:0 0 8px;font-size:28px} .sub{opacity:0.7;margin-bottom:20px}
.timeline{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin:20px 0}
.point{padding:16px;border-radius:16px;background:linear-gradient(180deg,rgba(99,102,241,0.18),rgba(99,102,241,0.06));border:1px solid rgba(99,102,241,0.3);text-align:center}
.point b{display:block;font-size:18px} .point span{opacity:0.8;font-size:13px}
.row{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}
input,button{padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.15);background:#0f172a;color:white;outline:none}
button{background:#6366f1;border:none;cursor:pointer;font-weight:600}
a{color:#93c5fd} .log{margin-top:16px;padding:12px;background:#0f172a;border-radius:12px;font-family:monospace;font-size:13px;white-space:pre-wrap;min-height:60px}
.badge{display:inline-block;padding:4px 10px;border-radius:999px;background:#10b981;color:white;font-size:12px;margin-left:8px}
</style>
<div class="wrap"><div class="card">
<h1>TripleReceiptBridge <span class="badge">Sepolia LIVE</span></h1>
<div class="sub">Contract <a target="_blank" href="https://sepolia.etherscan.io/address/${ADDR}">${ADDR}</a> — A → B → C verified flow</div>
<div class="timeline">
<div class="point"><b>Point A</b><span>Create Receipt</span><div id="sA">● pending</div></div>
<div class="point"><b>Point B</b><span>Attest</span><div id="sB">● pending</div></div>
<div class="point"><b>Point C</b><span>Mint & Verify</span><div id="sC">● pending</div></div>
</div>
<div class="row">
<input id="id" placeholder="receipt id e.g. test-id-2" style="flex:1"/>
<input id="amt" placeholder="amount e.g. 100" style="width:140px"/>
<button id="btnA">Create A</button><button id="btnB">Attest B</button><button id="btnC">Mint C</button><button id="btnV">Verify</button>
</div>
<div class="log" id="log">Ready.</div>
</div></div>`;
const log=(m)=>{document.getElementById('log').textContent+="\n"+m;};
const provider=new ethers.JsonRpcProvider(RPC);
const getContract=async()=>{
 if(!window.ethereum){ log("Install MetaMask"); return null; }
 const p=new ethers.BrowserProvider(window.ethereum); await p.send("eth_requestAccounts",[]);
 const s=await p.getSigner(); return new ethers.Contract(ADDR, abi, s);
};
const idBytes=(s)=>ethers.id(s);
document.getElementById('btnA').onclick=async()=>{
 try{ const c=await getContract(); if(!c) return; const id=idBytes(document.getElementById('id').value||"test-id-2"); const amt=document.getElementById('amt').value||100;
 log("Creating A..."); const tx=await c.createReceiptA(id,amt); log("TX A: "+tx.hash); await tx.wait(); log("A confirmed"); document.getElementById('sA').textContent="● done ✓"; }catch(e){log("ERR A: "+e.message.slice(0,300))}
};
document.getElementById('btnB').onclick=async()=>{
 try{ const c=await getContract(); if(!c) return; const id=idBytes(document.getElementById('id').value||"test-id-1");
 log("Attesting B..."); const tx=await c.attestReceiptB(id); log("TX B: "+tx.hash); await tx.wait(); log("B confirmed"); document.getElementById('sB').textContent="● done ✓"; }catch(e){log("ERR B: "+e.message.slice(0,300))}
};
document.getElementById('btnC').onclick=async()=>{
 try{ const c=await getContract(); if(!c) return; const id=idBytes(document.getElementById('id').value||"test-id-1");
 log("Minting C..."); const tx=await c.mintReceiptC(id); log("TX C: "+tx.hash); await tx.wait(); log("C confirmed"); document.getElementById('sC').textContent="● done ✓"; }catch(e){log("ERR C: "+e.message.slice(0,300))}
};
document.getElementById('btnV').onclick=async()=>{
 try{ const id=idBytes(document.getElementById('id').value||"test-id-1"); const c=new ethers.Contract(ADDR, abi, provider);
 const v=await c.verify(id); log("Verify: "+v); }catch(e){log("ERR V: "+e.message.slice(0,300))}
};

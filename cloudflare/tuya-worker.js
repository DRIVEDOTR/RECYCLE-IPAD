// RECYCLE IPAD V0.5 - Cloudflare Worker prototype.
// All real credentials belong in Cloudflare Secrets, never in this repository.
const ORIGIN = "https://drivedotr.github.io";
const enc = new TextEncoder();
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2,"0")).join("");
const hash = async s => hex(await crypto.subtle.digest("SHA-256",enc.encode(s)));
function result(body, status=200) {
  return new Response(JSON.stringify(body),{status,headers:{
    "Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",
    "Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":"Authorization, Content-Type","Vary":"Origin",
    "X-Content-Type-Options":"nosniff"
  }});
}
async function auth(req,env) {
  const given=req.headers.get("Authorization")||"";
  if(!/^[a-f0-9]{64}$/i.test(env.HUB_TOKEN||"") || given.length!==71 || !given.startsWith("Bearer "))return false;
  const a=await hash(given.slice(7)), b=await hash(env.HUB_TOKEN);
  let diff=0; for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
async function tuya(env,method,path,token="",body=""){
  const host=env.TUYA_REGION==="west"?"https://openapi-weaz.tuyaeu.com":env.TUYA_REGION==="central"?"https://openapi.tuyaeu.com":null;
  if(!host || !env.TUYA_CLIENT_ID || !env.TUYA_CLIENT_SECRET)throw Error("Configuration Tuya incomplète");
  const t=String(Date.now()),nonce=crypto.randomUUID().replace(/-/g,"");
  const str=env.TUYA_CLIENT_ID+token+t+nonce+method+"\n"+await hash(body)+"\n\n"+path;
  const k=await crypto.subtle.importKey("raw",enc.encode(env.TUYA_CLIENT_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sign=hex(await crypto.subtle.sign("HMAC",k,enc.encode(str))).toUpperCase();
  const headers={client_id:env.TUYA_CLIENT_ID,t,nonce,sign,sign_method:"HMAC-SHA256","Content-Type":"application/json"};
  if(token)headers.access_token=token;
  const response=await fetch(host+path,{method,headers,body:method==="POST"?body:undefined,redirect:"error",cache:"no-store"});
  if(!response.ok)throw Error("Tuya HTTP "+response.status);
  const j=await response.json();
  if(j.success!==true)throw Error("Tuya API code "+String(j.code||"inconnu").replace(/[^a-zA-Z0-9_-]/g,"").slice(0,40));
  return j.result;
}
const idOK=s=>typeof s==="string"&&/^[a-zA-Z0-9_-]{1,80}$/.test(s);
function approved(env){
  if(!env.HUB_DEVICES)return [];
  const rows=JSON.parse(env.HUB_DEVICES);
  if(!Array.isArray(rows)||rows.length>40)throw Error("Liste autorisée invalide");
  const seen=new Set();
  for(const d of rows){
    if(!d||!idOK(d.id)||!["light","plug","cover"].includes(d.kind)||!idOK(d.code)||seen.has(d.id))throw Error("Liste autorisée invalide");
    // A cover is only enabled after the owner has confirmed its open/stop/close codes.
    if(d.kind==="cover"&&d.code!=="control")throw Error("Code volet non validé");
    if(d.kind!=="cover"&&!/^(switch|switch_led|switch_[1-9][0-9]*)$/.test(d.code))throw Error("Code interrupteur non validé");
    seen.add(d.id);
  }
  return rows;
}
async function devices(env,token){
  if(!idOK(env.TUYA_UID))throw Error("UID Tuya manquant");
  const items=await tuya(env,"GET","/v1.0/users/"+env.TUYA_UID+"/devices",token);
  if(!Array.isArray(items))throw Error("Format de réponse Tuya non reconnu");
  return items.filter(d=>d&&idOK(d.id));
}
function safeDevices(items,allowed){
  return items.slice(0,100).map(d=>{
    const a=allowed.find(x=>x.id===d.id);
    // Do not return local_key, IP, tokens, UUID, or other private fields.
    const states=Array.isArray(d.status)?d.status:[];
    const state=a?states.find(x=>x.code===a.code):null;
    return {id:d.id,name:String(d.name||"Appareil").slice(0,120),category:String(d.category||"").slice(0,40),online:d.online===true,
      codes:states.map(x=>String(x.code||"").slice(0,80)).slice(0,50),
      kind:a?a.kind:null, state:state&&typeof state.value==="boolean"?state.value:null};
  });
}
export default {async fetch(req,env){
  const u=new URL(req.url);
  if(req.headers.get("Origin")!==ORIGIN)return result({ok:false,error:"Origine refusée"},403);
  if(req.method==="OPTIONS")return result({ok:true});
  if(u.pathname==="/ping"&&req.method==="GET")return result({ok:true,version:"0.5"});
  if(!((u.pathname==="/devices"&&req.method==="GET")||(u.pathname==="/command"&&req.method==="POST")))return result({ok:false,error:"Route inconnue"},404);
  if(!await auth(req,env))return result({ok:false,error:"Accès refusé"},401);
  try{
    const allowed=approved(env);
    let command=null;
    if(u.pathname==="/command"){
      if(Number(req.headers.get("Content-Length")||0)>1024)return result({ok:false,error:"Requête trop grande"},413);
      const raw=await req.text(); if(raw.length>1024)return result({ok:false,error:"Requête trop grande"},413);
      const q=JSON.parse(raw);
      const a=allowed.find(d=>d.id===q.id);
      if(!a)return result({ok:false,error:"Appareil non autorisé"},403);
      const choices=a.kind==="cover"?{open:"open",stop:"stop",close:"close"}:{on:true,off:false};
      if(!Object.prototype.hasOwnProperty.call(choices,q.action))return result({ok:false,error:"Commande non autorisée"},403);
      command={a,value:choices[q.action]};
    }
    const tokenInfo=await tuya(env,"GET","/v1.0/token?grant_type=1");
    if(!tokenInfo||!tokenInfo.access_token)throw Error("Jeton Tuya absent");
    const token=tokenInfo.access_token;
    const items=await devices(env,token);
    if(!command)return result({ok:true,devices:safeDevices(items,allowed)});
    const d=items.find(d=>d.id===command.a.id);
    if(!d||d.online!==true)return result({ok:false,error:"Appareil hors ligne ou absent"},409);
    const functions=await tuya(env,"GET","/v1.0/devices/"+d.id+"/functions",token);
    const f=functions&&Array.isArray(functions.functions)&&functions.functions.find(x=>x.code===command.a.code);
    if(!f)return result({ok:false,error:"Fonction non exposée par Tuya"},409);
    const type=String(f.type||"").toLowerCase();
    if(command.a.kind==="cover"){
      let range=[];try{range=JSON.parse(f.values).range;}catch(_){}
      if(type!=="enum"||!Array.isArray(range)||!range.includes(command.value))return result({ok:false,error:"Commande de volet non confirmée"},409);
    }else if(type!=="boolean")return result({ok:false,error:"Fonction non booléenne"},409);
    const sent=await tuya(env,"POST","/v1.0/devices/"+d.id+"/commands",token,JSON.stringify({commands:[{code:command.a.code,value:command.value}]}));
    if(sent!==true)throw Error("Commande non confirmée par Tuya");
    return result({ok:true,message:"Commande acceptée par Tuya. Vérifier l’état réel."});
  }catch(e){return result({ok:false,error:String(e.message||"Erreur de passerelle").slice(0,150)},502);}
}};

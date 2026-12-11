// Deployed as /.netlify/functions/submit; requires APPS_SCRIPT_URL Netlify environment variable.
exports.handler=async (event)=>{
const headers={'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'};
const reply=(code,obj)=>({statusCode:code,headers,body:JSON.stringify(obj)});
const url=(process.env.APPS_SCRIPT_URL||'').trim();
if(event.httpMethod==='GET')return reply(200,{ok:true,service:'ALT Mathematics & Reasoning Submission',configured:!!url});
if(event.httpMethod!=='POST')return reply(405,{ok:false,error:'Method not allowed'});
if(!url||!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url))return reply(503,{ok:false,error:'Netlify APPS_SCRIPT_URL is missing or invalid. It must end in /exec.'});
let data;try{data=JSON.parse(event.body||'{}')}catch{return reply(400,{ok:false,error:'Invalid JSON'})}
if(!data||!['MATH','REASON_QUANT','REASON_PATTERNS'].includes(data.section)||!data.fullName||!data.studentId||!data.sessionId||!data.submissionId||!data.answers||typeof data.answers!=='object')return reply(400,{ok:false,error:'Incomplete submission'});
try{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),18000);let r;try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data),redirect:'follow',signal:controller.signal})}finally{clearTimeout(timer)}const raw=await r.text();let parsed;try{parsed=JSON.parse(raw)}catch{parsed=null}if(!r.ok||!parsed?.ok)return reply(502,{ok:false,error:'Google Apps Script did not confirm receipt. Check Web app deployment permissions and Apps Script execution logs.'});return reply(200,{ok:true,submissionId:data.submissionId})}catch(e){return reply(502,{ok:false,error:'Could not connect to Google Apps Script: '+String(e.message||e).slice(0,140)})}
};

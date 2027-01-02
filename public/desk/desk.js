
(function(){
"use strict";
/* ---------- constants ---------- */
const PLANS=[["ESS","Essential"],["EXE","Executive"],["PRE","Premier"],["PRP","Premier Plus"]];
const PCOL={ESS:"var(--p1)",EXE:"var(--p2)",PRE:"var(--p3)",PRP:"var(--p4)"};
const PNAME=Object.fromEntries(PLANS);
const CATS=[["P","P"],["D1","P+1D"],["D2","P+2D"],["D3","P+3D"],["D4","P+4D"],["D5","P+5D"]];
const STAT={draft:"Draft",submitted:"With Actuarial Head",escalated:"With CAO",approved:"Approved",rejected:"Rejected",returned:"Returned"};
const REASONS=[["loss_ratio","Loss ratio"],["morbidity","Morbidity statistics"],["cost_stats","Cost statistics"],["attendance","Attendance statistics"],["consumption","Consumption statistics"],["claim_sev","Claim severity"],["claim_freq","Claim frequency"],["claim_trend","Claim trend"],["demographics","Membership demographics"],["benefit","Benefit design changes"],["relationship","Client relationship"],["market","Market dynamics"],["competitor","Competitor analysis"],["retention","Retention risk"],["growth","Growth / cross-sell"],["network","Provider network & utilisation"],["broker","Broker negotiation"],["regulatory","Regulatory / pricing guidance"],["other","Other"]];
const RNAME=Object.fromEntries(REASONS);
const HINTS={loss_ratio:"e.g. 12-month incurred claims over earned premium, by plan, and the trend against last year",morbidity:"e.g. top diagnoses, chronic-condition prevalence, admissions per 1,000 members, age-sex adjusted risk",cost_stats:"e.g. cost per member per month, average cost per claim or visit, cost inflation against last year",attendance:"e.g. outpatient visits per member per year, share of members who attended, repeat attendance, no-show or late-claim patterns",consumption:"e.g. utilisation by benefit (outpatient, inpatient, pharmacy, dental, optical), usage against limits",claim_sev:"e.g. average and largest claims, number of claims above the large-claim threshold",claim_freq:"e.g. claims per 1,000 members per year, change from last year",claim_trend:"e.g. quarter-by-quarter incurred trend and the projected next-year trend",demographics:"e.g. average age, share of dependants, gender mix, membership growth or churn",benefit:"e.g. changes to limits, co-pay, waiting periods or covered services at this renewal",network:"e.g. provider mix, hospital concentration, out-of-network use"};
const RGROUPS=[["Experience and statistics",["loss_ratio","morbidity","cost_stats","attendance","consumption","claim_sev","claim_freq","claim_trend"]],["Membership and benefits",["demographics","benefit","network"]],["Commercial and market",["relationship","retention","growth","broker","market","competitor","regulatory","other"]]];
const ROLE={officer:"Actuarial Officer",head:"Actuarial Head",cao:"Chief Actuarial Officer",admin:"System Administrator"};
const isAdmin=()=>(window.__nmiUser||{}).role==="admin";
const DEF={headMax:10,cap:30,lrT:75,logo:"",sb:{project:"gncepzwzhahddnufwidz",on:false,auto:true}};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const AVC=["var(--brand)","#1D68BF","#B26A00","#5B3FD0","#B4437A","#0F8F8A"];
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const sum=(a,k)=>a.reduce((t,x)=>t+(x[k]||0),0);
const ghs=n=>"GHS "+Math.round(n).toLocaleString("en-GH");
const cmp=n=>{const a=Math.abs(n),s=n<0?"-":"";return s+(a>=1e6?(a/1e6).toFixed(2)+"M":a>=1e3?(a/1e3).toFixed(a>=1e5?0:1)+"K":Math.round(a))};
const ghc=n=>"GHS "+cmp(n);
const pc=(n,d)=>(isFinite(n)?n:0).toFixed(d==null?1:d)+"%";
const D=i=>{const p=i.split("-").map(Number);return Date.UTC(p[0],p[1]-1,p[2])};
const iso=ms=>new Date(ms).toISOString().slice(0,10);
const fd=i=>{if(!i)return"—";const p=String(i).slice(0,10).split("-").map(Number);return p[2]+" "+MON[p[1]-1]+" "+p[0]};
const addYear=i=>{const p=i.split("-").map(Number);return iso(Date.UTC(p[0]+1,p[1]-1,p[2]))};
const endOf=i=>iso(D(addYear(i))-864e5);
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const daysTo=start=>Math.round((D(start)-D(today()))/864e5);
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")&&!isNaN(D(s));
const ago=t=>{const m=Math.round((Date.now()-new Date(t))/6e4);if(m<1)return"just now";if(m<60)return m+" min ago";const h=Math.round(m/60);if(h<24)return h+" h ago";const d=Math.round(h/24);return d<31?d+" d ago":fd(String(t).slice(0,10))};
const inits=n=>(n||"?").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const slug=s=>String(s).trim().replace(/[^A-Za-z0-9_\-]/g,"-").slice(0,80);
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const nlab=(n,w)=>n+" "+w+(n===1?"":"s");

/* ---------- icons ---------- */
const IC={pipe:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 17h.01"/>',inbox:'<path d="M3 13l2.5-8h13L21 13v6H3z"/><path d="M3 13h5l1.5 3h5L16 13h5"/>',dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',corp:'<rect x="4" y="3" width="10" height="18" rx="1.5"/><path d="M14 9h6v12h-6M8 7h2M8 11h2M8 15h2"/>',
 ind:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',appr:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 act:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',team:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2.4.6 4 2.2 4 5.2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>'};
const ic=n=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>';

/* ---------- state ---------- */
try{const t=localStorage.getItem("nmi-theme");if(t)document.documentElement.setAttribute("data-theme",t);if(localStorage.getItem("nmi-rail"))document.body.classList.add("rail")}catch(e){}
const S={rn:new Map(),rnAll:new Map(),acc:null,reqs:new Map(),dc:new Map(),of:new Map(),cfg:null,L:{rn:0,dc:0,of:0,cfg:0,acc:0},err:"",last:0,
  me:{id:null,name:"",canEdit:false,write:null},view:"dash",
  f:{seg:"all",plan:"",st:"",of:"",win:"",band:"",lrb:"",rf:"",q:"",flag:""},sort:{corp:{k:"start",d:1},ind:{k:"start",d:1}},
  open:null,draft:null,scen:0,ai:"",aiBusy:false,pt:"ESS",profAsked:false};
let db=null,assetsApi=null,dlApi=null,sampleApi=null,rafId=0;
const cfg=()=>Object.assign({},DEF,S.cfg||{});
const nameOf=id=>{const o=S.of.get(id);return o?o.name:(id&&id===S.me.id&&S.me.name?S.me.name:"Unknown officer")};
const prof=()=>S.of.get(S.me.id)||null;
const roleOf=t=>/Administrator/.test(t)?"admin":/Chief/.test(t)?"cao":/Head/.test(t)?"head":"officer";
function applyVis(){S.rn=S.rnAll}
const canWrite=()=>S.me.write!==false&&!!S.me.id;
const canDecide=()=>{const p=prof();return !!(S.me.canEdit&&p&&(p.role==="head"||p.role==="cao"))};
const tp=h=>' data-tip="'+esc(h)+'"';
const avatar=(id,cls)=>'<span class="av '+(cls||"")+'" style="--c:'+AVC[hash(id)%AVC.length]+'"'+tp(nameOf(id)+(S.of.get(id)?" · "+(S.of.get(id).title||ROLE[S.of.get(id).role]||""):""))+'>'+esc(inits(nameOf(id)))+'</span>';

/* ---------- domain model ---------- */
function planCalc(pl){let hh=0,mem=0,p=0,cp=0,miss=0;CATS.forEach(([c],i)=>{const v=((pl||{}).cat||{})[c]||{};const n=num(v.n),r=num(v.r),cc=num(v.c);hh+=n;mem+=n*(1+i);p+=n*r;cp+=n*cc;if(n&&!cc)miss++});return{hh,mem,p,cp,miss}}
const LRV=v=>(v===undefined||v===null||v==="")?null:num(v);
function sumOf(r,pf){
  let ps=[];
  if(r.kind==="corp"){PLANS.forEach(([k])=>{const pl=(r.plans||{})[k];if(!pl)return;const c=planCalc(pl);if(c.p>0||c.hh>0){const d=num(pl.disc);ps.push({k,hh:c.hh,mem:c.mem,p:c.p,cp:c.cp,miss:c.miss,disc:d,lr:LRV(pl.lr),newp:c.p*(1-d/100),dv:c.p*d/100})}})}
  else{const p=num(r.prem),d=num(r.disc);ps=[{k:r.plan||"ESS",hh:1,mem:1,p,cp:0,miss:1,disc:d,lr:LRV(r.lr),newp:p*(1-d/100),dv:p*d/100}]}
  const use=pf?ps.filter(x=>x.k===pf):ps,cur=sum(use,"p"),newp=sum(use,"newp"),dv=cur-newp;
  const lw=use.filter(x=>x.lr!=null&&x.p>0),lp=sum(lw,"p"),lr=lp?lw.reduce((t,x)=>t+x.lr*x.p,0)/lp:null;
  const exp=sum(use,"cp"),expOK=use.length>0&&use.every(x=>!x.miss&&x.cp>0);
  return{ps,use,cur,newp,dv,lr,exp,adj:expOK&&exp?(cur/exp-1)*100:null,net:expOK&&exp?(newp/exp-1)*100:null,disc:cur?dv/cur*100:0,top:Math.max(0,...use.map(x=>x.disc)),mem:sum(use,"mem"),hh:sum(use,"hh")};
}
function eff(r){const d=S.dc.get(r.id);if(d&&d.forRev===r.rev)return d.state;return r.status==="submitted"?"submitted":"draft"}
function enrich(r,pf){const s=sumOf(r,pf||""),st=eff(r),d=S.dc.get(r.id);return{r,s,st,days:daysTo(r.start),dec:d&&d.forRev===r.rev?d:null}}
const allRows=pf=>{pf=pf||"";const c=S._rc;if(c&&c.rn===S.rnAll&&c.dc===S.dc&&c.pf===pf&&Date.now()-c.t<3e5)return c.rows;const rows=[...S.rn.values()].map(r=>enrich(r,pf));S._rc={rn:S.rnAll,dc:S.dc,pf,t:Date.now(),rows};return rows};
const pend=x=>x.st==="submitted"||x.st==="escalated";
const act=rows=>rows.filter(x=>x.s.cur>0&&x.st!=="rejected");
const thin=x=>{const r=x.r;return !(r.rf||[]).length||((r.rt||"")+Object.values(r.rn||{}).join("")).trim().length<30};
function passes(x,f){
  const r=x.r,C=cfg();
  if(f.seg!=="all"&&r.kind!==f.seg)return false;
  if(f.plan&&!x.s.use.length)return false;
  if(f.st&&x.st!==f.st)return false;
  if(f.of&&r.by!==f.of)return false;
  if(f.rf&&!(r.rf||[]).includes(f.rf))return false;
  if(f.win==="past"&&x.days>0)return false;
  if(f.win==="n30"&&!(x.days>0&&x.days<=30))return false;
  if(f.win==="n90"&&!(x.days>0&&x.days<=90))return false;
  if(f.win==="later"&&!(x.days>90))return false;
  if(f.lrb){const l=x.s.lr;if(f.lrb==="na"){if(l!=null)return false}else{if(l==null)return false;if(f.lrb==="lt60"&&!(l<60))return false;if(f.lrb==="60"&&!(l>=60&&l<75))return false;if(f.lrb==="75"&&!(l>=75&&l<90))return false;if(f.lrb==="90"&&!(l>=90))return false}}
  if(f.band){const d=x.s.disc;if(f.band==="0"&&d!==0)return false;if(f.band==="lt5"&&!(d>0&&d<=5))return false;if(f.band==="5"&&!(d>5&&d<=10))return false;if(f.band==="10"&&!(d>10&&d<=15))return false;if(f.band==="15"&&!(d>15))return false}
  if(f.q){const q=f.q.toLowerCase();if(!((r.name||"").toLowerCase().includes(q)||(r.ref||"").toLowerCase().includes(q)||nameOf(r.by).toLowerCase().includes(q)||nameOf(r.updatedBy).toLowerCase().includes(q)))return false}
  if(f.flag==="lrhigh"&&!(x.s.lr!=null&&x.s.lr>C.lrT&&x.s.disc>0&&x.st!=="approved"))return false;
  if(f.flag==="over"&&!(x.s.top>C.headMax))return false;
  if(f.flag==="asg"&&!(!(S.of.get(r.by)&&S.of.get(r.by).role==="officer")&&x.st!=="approved"&&x.st!=="rejected"))return false;
  if(f.flag==="abv"&&!x.s.use.some(u=>{const g=guideMax(u.lr,C.lrT);return g!=null&&u.disc>g}))return false;
  if(f.flag==="req"&&!(r.rq!=null&&x.st!=="approved"&&x.st!=="rejected"))return false;
  if(f.flag==="due30"&&!(x.days>0&&x.days<=30&&x.st!=="approved"))return false;
  if(f.flag==="thin"&&!(x.st!=="approved"&&x.st!=="draft"&&thin(x)))return false;
  return true;
}
const view=extra=>{const f=Object.assign({},S.f,extra||{});return allRows(f.plan).filter(x=>passes(x,f))};
const submittedAt=r=>{const l=[...(r.log||[])].reverse().find(e=>e.act==="Submitted for approval");return l?l.at:r.updatedAt};

/* ---------- tooltip & toast ---------- */
let toastT;function toast(t){let e=$(".toast");if(e)e.remove();e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);clearTimeout(toastT);toastT=setTimeout(()=>e.remove(),2600)}
const tipEl=$("#tip");
document.addEventListener("mouseover",e=>{const t=e.target.closest("[data-tip]");if(!t||!t.getAttribute("data-tip")){tipEl.classList.remove("on");return}tipEl.innerHTML=t.getAttribute("data-tip");tipEl.classList.add("on");posTip(e)});
document.addEventListener("mousemove",e=>{if(tipEl.classList.contains("on"))posTip(e)});
function posTip(e){const w=tipEl.offsetWidth,h=tipEl.offsetHeight;let x=e.clientX+14,y=e.clientY+14;if(x+w>innerWidth-8)x=e.clientX-w-14;if(y+h>innerHeight-8)y=e.clientY-h-14;tipEl.style.left=Math.max(6,x)+"px";tipEl.style.top=Math.max(6,y)+"px"}

/* ---------- sidebar ---------- */
function brandHTML(){
  const logo=cfg().logo;
  if(logo)return '<img class="lg" src="/_blob/'+esc(logo)+'" alt="Nationwide Medical Insurance"><img class="logo-mark" src="/_blob/'+esc(logo)+'" alt="" style="object-fit:cover;object-position:left">';
  return '<img class="lg" src="/brand/logo.png" alt="Nationwide Medical Insurance"><img class="logo-mark" src="/brand/mark.png" alt="">';
}
const NAV=[["Analyse",[["dash","Overview","dash"],["time","Timeline","time"]]],["Renewals",[["corp","Corporate","corp"],["pipe","Pipeline","pipe"]]],["Workflow",[["appr","Approvals","appr"],["inbox","Inbox","inbox"],["act","Activity","act"]]],["Organisation",[["team","Team & settings","team"],["audit","Audit log","act"]]],["Support",[["help","Help & guide","help"]]]];
const SV=[["due30","Due in 30 days",{flag:"due30"}],["over","Needs CAO approval",{flag:"over"}],["lrhigh","Loss ratio above target",{flag:"lrhigh"}],["thin","Thin rationale",{flag:"thin"}],["mine","My renewals",{of:"@me"}],["ret","Returned to me",{st:"returned",of:"@me"}],["req","Client requests open",{flag:"req"}],["abv","Above discount guide",{flag:"abv"}],["asg","Awaiting an officer",{flag:"asg"}]];
const SVBASE={seg:"corp",plan:"",st:"",of:"",win:"",band:"",lrb:"",rf:"",q:"",flag:""};
const svF=o=>Object.assign({},SVBASE,o,o.of==="@me"?{of:S.me.id}:{});
const navFor=()=>NAV.map(g=>[g[0],g[1].filter(n=>n[0]!=="audit"||["admin","head","cao"].includes((window.__nmiUser||{}).role))]);
function sideHTML(){
  const rows=allRows("").filter(x=>x.r.kind==="corp"),pe=rows.filter(pend).length,p=prof();
  const cnt=o=>rows.filter(x=>passes(x,svF(o))).length;
  const up=rows.filter(x=>x.st!=="approved"&&x.st!=="rejected"&&x.days>=0).sort((a,b)=>a.days-b.days).slice(0,3);
  const dark=document.documentElement.dataset.theme==="dark"||(!document.documentElement.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches);
  return '<div class="brand">'+brandHTML()+'</div>'+
   '<button class="sbtn find" data-a="pal" aria-label="Search or jump to">'+'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="lbl">Search or jump to</span><kbd>Ctrl K</kbd></button>'+
   navFor().map(g=>'<div class="ng">'+g[0]+'</div>'+g[1].map(n=>'<button class="nav" data-a="nav" data-v="'+n[0]+'"'+(S.view===n[0]?' aria-current="page"':'')+' title="'+n[1]+'">'+ic(n[2])+'<span class="grow">'+n[1]+'</span>'+(n[0]==="inbox"&&mailUnread()?'<span class="badge">'+mailUnread()+'</span>':'')+(n[0]==="appr"&&pe?'<span class="badge">'+pe+'</span>':'')+'</button>').join("")).join("")
   .replace('<div class="ng">Workflow</div>','<div class="ng vwx">Smart views</div>'+SV.map(v=>{const c=cnt(v[2]);return'<button class="vw vwx" data-a="sv" data-v="'+v[0]+'" data-k="'+v[0]+'" aria-current="'+(S.view==="corp"&&S.sv===v[0])+'"><i class="vd"></i><span class="grow">'+v[1]+'</span><span class="vc'+(c?'':' z')+'">'+c+'</span></button>'}).join("")+'<div class="ng">Workflow</div>')+
   '<div class="sgrow"></div>'+
   (up.length?'<div class="upnx"><div class="ng" style="padding-top:6px">Next renewals</div><div style="display:grid;gap:5px">'+up.map(x=>'<button class="upn" data-open="'+esc(x.r.id)+'"><span class="t"><b>'+esc(x.r.name)+'</b><small>'+fd(x.r.start)+' · '+esc(STAT[x.st])+'</small></span><span class="dch'+(x.days<=30?' soon':'')+'">'+(x.days===0?'today':x.days+' d')+'</span></button>').join("")+'</div></div>':'')+
   '<button class="sbtn fill" data-a="new" data-v="corp" style="margin-top:8px"'+(canWrite()?'':' disabled')+' title="New corporate renewal">'+ic("plus")+' <span class="lbl">New corporate renewal</span></button>'+
   '<button class="meb" data-a="profile" title="Your profile"><span class="av">'+esc(inits(p?p.name:S.me.name||"?"))+'</span><span class="lbl"><b>'+esc(p?p.name:"Set up your profile")+'</b><small>'+esc(p?(p.title||ROLE[p.role]):"Add your name and role")+'</small></span></button>'+
   '<div class="sfoot"><button data-a="theme" title="Switch light and dark" aria-label="Switch light and dark theme">'+(dark?'☀':'☾')+'<span class="lbl">'+(dark?'Light':'Dark')+'</span></button><button data-a="rail" title="Collapse or expand the sidebar" aria-label="Collapse or expand the sidebar">'+(document.body.classList.contains("rail")?'»':'«')+'<span class="lbl">Collapse</span></button></div>';
}

/* ---------- charts ---------- */
const sv=(w,h)=>'<svg class="ch" viewBox="0 0 '+w+' '+h+'" role="img">';
const topR=(x,y,w,h,r)=>{r=Math.min(r,w/2,h);return h<=0?"":"M"+x+" "+(y+h)+"V"+(y+r)+"Q"+x+" "+y+" "+(x+r)+" "+y+"H"+(x+w-r)+"Q"+(x+w)+" "+y+" "+(x+w)+" "+(y+r)+"V"+(y+h)+"Z"};
function ticks(max,n){const raw=max/n||1;const p=Math.pow(10,Math.floor(Math.log10(raw)));const f=raw/p;const st=(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;const o=[];for(let v=0;;v+=st){o.push(+v.toFixed(6));if(v>=max-1e-9||o.length>12)break}return o}
function monthAgg(rows){const m={};rows.forEach(x=>{const k=x.r.start.slice(0,7),a=m[k]||(m[k]={n:0,cur:0,newp:0,dv:0,dva:0,dvo:0});a.n++;a.cur+=x.s.cur;a.newp+=x.s.newp;a.dv+=x.s.dv;if(x.st==="approved")a.dva+=x.s.dv;else a.dvo+=x.s.dv});return m}
function fillMonths(keys){if(!keys.length)return[];keys=[...keys].sort();const out=[];let[y,m]=keys[0].split("-").map(Number);const last=keys[keys.length-1];while((y+"-"+String(m).padStart(2,"0"))<=last&&out.length<30){out.push(y+"-"+String(m).padStart(2,"0"));m++;if(m>12){m=1;y++}}return out}
const mlab=(k,i)=>{const mo=Number(k.slice(5))-1;return{m:MON[mo],y:(mo===0||i===0)?k.slice(0,4):""}};
function chartMonthly(rows){
  const m=monthAgg(act(rows)),keys=fillMonths(Object.keys(m));if(!keys.length)return'<div class="empty">No renewals in this view.</div>';
  const W=460,H=250,L=48,R=8,T=26,B=36,iw=W-L-R,ih=H-T-B,mx=Math.max(...keys.map(k=>m[k]?m[k].dv:0),1),tk=ticks(mx*1.12,4),ym=tk[tk.length-1],y=v=>T+ih-v/ym*ih,tm=today().slice(0,7);let s=sv(W,H);
  tk.forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text class="t tn" x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${cmp(v)}</text>`});
  const gap=iw/keys.length,bw=Math.min(26,gap-8);
  keys.forEach((k,i)=>{const a=m[k]||{n:0,cur:0,newp:0,dv:0,dva:0,dvo:0},cx=L+gap*i+gap/2,la=mlab(k,i),ha=y(0)-y(a.dva),ho=y(0)-y(a.dvo);
    s+=`<g${tp('<b>'+la.m+' '+k.slice(0,4)+'</b><br>'+nlab(a.n,'renewal')+'<br>Awarded (approved) '+ghs(a.dva)+'<br>Open (not yet approved) '+ghs(a.dvo)+'<br>Average rate '+pc(a.cur?a.dv/a.cur*100:0))}>`+
    (ha>0?`<rect x="${cx-bw/2}" y="${y(a.dva)}" width="${bw}" height="${ha}" fill="var(--brand)" ${ho>0?'':'rx="3"'}/>`:'')+(ho>0?`<path d="${topR(cx-bw/2,y(a.dva)-ho-(ha>0?2:0),bw,ho,3)}" fill="var(--soft2)"/>`:'')+
    `<rect x="${cx-gap/2}" y="${T}" width="${gap}" height="${ih+B-8}" fill="transparent"/></g><text class="t${k===tm?' b':''}" x="${cx}" y="${H-20}" text-anchor="middle">${la.m}</text>${la.y?`<text class="t tn" x="${cx}" y="${H-7}" text-anchor="middle">${la.y}</text>`:''}`;
    if(k===tm)s+=`<line x1="${cx}" x2="${cx}" y1="${T}" y2="${y(0)}" stroke="var(--ink3)" stroke-dasharray="3 3"/><text class="t b" x="${cx}" y="${T-8}" text-anchor="middle">Today</text>`});
  return s+`<line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--axis)"/></svg><div class="leg"><span><i style="background:var(--brand)"></i>Awarded (approved)</span><span><i style="background:var(--soft2)"></i>Open, awaiting approval</span></div>`;
}
function lineChart(pts,yfmt,opts){
  opts=opts||{};if(!pts.length)return'<div class="empty">Not enough data in this view.</div>';
  const W=460,H=250,L=48,R=34,T=22,B=36,iw=W-L-R,ih=H-T-B,mx=Math.max(...pts.map(p=>p.v),opts.min||0.0001),tk=ticks(mx*1.15,4),ym=tk[tk.length-1],y=v=>T+ih-v/ym*ih,x=i=>L+(pts.length===1?iw/2:i*iw/(pts.length-1));let s=sv(W,H);
  tk.forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text class="t tn" x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${yfmt(v)}</text>`});
  let line="",area="";pts.forEach((p,i)=>{line+=(i?"L":"M")+x(i)+" "+y(p.v)});area=line+`L${x(pts.length-1)} ${y(0)}L${x(0)} ${y(0)}Z`;
  s+=`<path d="${area}" fill="var(--brand)" opacity=".12"/><path d="${line}" fill="none" stroke="var(--brand)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
  const step=Math.ceil(pts.length/8);
  pts.forEach((p,i)=>{const last=i===pts.length-1;s+=`<g${tp(p.tip)}><circle cx="${x(i)}" cy="${y(p.v)}" r="${last?5:3.5}" fill="${last?'var(--brand)':'var(--surface)'}" stroke="var(--brand)" stroke-width="2"/><circle cx="${x(i)}" cy="${y(p.v)}" r="12" fill="transparent"/></g>`;
    if(i%step===0||last){const la=mlab(p.k,i);s+=`<text class="t" x="${x(i)}" y="${H-20}" text-anchor="middle">${la.m}</text>${la.y?`<text class="t tn" x="${x(i)}" y="${H-7}" text-anchor="middle">${la.y}</text>`:''}`}});
  const lp=pts[pts.length-1];s+=`<text class="t b tn" x="${x(pts.length-1)}" y="${y(lp.v)-10}" text-anchor="end">${yfmt(lp.v)}</text><line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--axis)"/>`;
  return s+'</svg>';
}
function chartRate(rows){
  const m=monthAgg(act(rows)),keys=Object.keys(m).sort();
  return lineChart(keys.map(k=>{const a=m[k];return{k,v:a.cur?a.dv/a.cur*100:0,tip:'<b>'+MON[Number(k.slice(5))-1]+' '+k.slice(0,4)+'</b><br>Average rate '+pc(a.cur?a.dv/a.cur*100:0)+'<br>'+nlab(a.n,'renewal')+'<br>Premium '+ghs(a.cur)}}),v=>v.toFixed(v%1?1:0)+"%",{min:5});
}
function chartCum(rows){
  const ap=act(rows).filter(x=>x.st==="approved"&&x.dec),m={};ap.forEach(x=>{const k=String(x.dec.at).slice(0,7);const a=m[k]||(m[k]={dv:0,n:0});a.dv+=x.s.dv;a.n++});
  const ks=Object.keys(m);if(!ks.length)return'<div class="empty">No approved discounts yet in this view.</div>';
  const keys=fillMonths(ks.concat([today().slice(0,7)]));let c=0,n=0;
  return lineChart(keys.map(k=>{const a=m[k];c+=a?a.dv:0;n+=a?a.n:0;return{k,v:c,tip:'<b>'+MON[Number(k.slice(5))-1]+' '+k.slice(0,4)+'</b><br>Awarded this month '+ghs(a?a.dv:0)+' ('+(a?a.n:0)+')<br>Cumulative '+ghs(c)+' ('+n+')'}}),v=>cmp(v));
}
function hbar(items,fmt){
  if(!items.length)return'<div class="empty">Nothing to show for this view.</div>';
  const W=460,rowH=28,L=150,R=58,T=4,H=T+items.length*rowH+4,mx=Math.max(...items.map(i=>i.v),0.0001);let s=sv(W,H);
  items.forEach((it,i)=>{const y=T+i*rowH,bw=Math.max(it.v>0?3:0,(W-L-R)*it.v/mx);
    s+=`<g${tp(it.tip||'')}><rect x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent"/><text class="t" x="0" y="${y+17.5}">${esc(it.label)}</text><rect x="${L}" y="${y+5}" width="${bw}" height="${rowH-10}" rx="4" fill="${it.color||'var(--brand)'}"/><text class="t b tn" x="${L+bw+6}" y="${y+17.5}">${fmt(it.v)}</text></g>`});
  return s+'</svg>';
}
function chartPlans(rows){
  const A=act(rows),o={};PLANS.forEach(([k])=>o[k]={p:0,dv:0,n:0,m:0});A.forEach(x=>x.s.use.forEach(u=>{const a=o[u.k];a.p+=u.p;a.dv+=u.dv;a.n++;a.m+=u.mem}));
  return hbar(PLANS.map(([k,n])=>{const a=o[k];return{label:k+" · "+n,v:a.p?a.dv/a.p*100:0,color:PCOL[k],tip:'<b>'+n+'</b><br>Average rate '+pc(a.p?a.dv/a.p*100:0)+'<br>Discount value '+ghs(a.dv)+'<br>Premium '+ghs(a.p)+'<br>'+a.m.toLocaleString()+' members'}}),v=>pc(v))+'<div class="leg"><span>Premium-weighted average discount per plan</span></div>';
}
function chartLRPlan(rows){
  const A=act(rows),o={};PLANS.forEach(([k])=>o[k]={p:0,c:0,n:0});A.forEach(x=>x.s.use.forEach(u=>{if(u.lr==null||!(u.p>0))return;const a=o[u.k];a.p+=u.p;a.c+=u.p*u.lr;a.n++}));
  const T=cfg().lrT;
  return hbar(PLANS.map(([k,n])=>{const a=o[k],v=a.p?a.c/a.p:0;return{label:k+" · "+n,v,color:PCOL[k],tip:'<b>'+n+'</b><br>Loss ratio '+(a.p?pc(v):'not reported')+'<br>'+nlab(a.n,'scheme or policy')+' reporting<br>'+(a.p?(v>T?'Above':'Within')+' the '+pc(T,0)+' target':'')}}),v=>v?pc(v):'–')+'<div class="leg"><span>Premium-weighted loss ratio per plan. Target '+pc(T,0)+'.</span></div>';
}
function chartScatter(rows){
  const T=cfg().lrT,pts=[];act(rows).forEach(x=>x.s.use.forEach(u=>{if(u.lr!=null&&u.p>0)pts.push({n:x.r.name,k:u.k,lr:u.lr,d:u.disc,p:u.p,st:x.st})}));
  if(!pts.length)return'<div class="empty">No loss ratios reported in this view.</div>';
  const W=460,H=280,L=40,R=14,T0=24,B=46,iw=W-L-R,ih=H-T0-B,lo=Math.max(0,Math.floor((Math.min(...pts.map(p=>p.lr),T)-5)/10)*10),hi=Math.ceil((Math.max(...pts.map(p=>p.lr),T)+5)/10)*10,tk=ticks(Math.max(...pts.map(p=>p.d),1)*1.15,4),ym=tk[tk.length-1],x=v=>L+(v-lo)/(hi-lo)*iw,y=v=>T0+ih-v/ym*ih,pmx=Math.max(...pts.map(p=>p.p));
  let s=sv(W,H);
  tk.forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text class="t tn" x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${v}%</text>`});
  const stp=(hi-lo)>70?20:10;for(let v=Math.ceil(lo/stp)*stp;v<=hi;v+=stp)s+=`<text class="t tn" x="${x(v)}" y="${H-28}" text-anchor="middle">${v}%</text>`;
  s+=`<line x1="${x(T)}" x2="${x(T)}" y1="${T0}" y2="${y(0)}" stroke="var(--ink3)" stroke-dasharray="3 3"/><text class="t b" x="${Math.min(x(T)+5,W-R-60)}" y="${T0-8}">Target ${pc(T,0)}</text>`;
  const n=pts.length;let r=null;
  if(n>=5){const mx=pts.reduce((a,p)=>a+p.lr,0)/n,my=pts.reduce((a,p)=>a+p.d,0)/n,sxy=pts.reduce((a,p)=>a+(p.lr-mx)*(p.d-my),0),sxx=pts.reduce((a,p)=>a+(p.lr-mx)**2,0),syy=pts.reduce((a,p)=>a+(p.d-my)**2,0);
    if(sxx>0&&syy>0){r=sxy/Math.sqrt(sxx*syy);const b=sxy/sxx,a0=my-b*mx,y1=Math.max(0,Math.min(ym,a0+b*lo)),y2=Math.max(0,Math.min(ym,a0+b*hi));s+=`<line x1="${x(lo)}" y1="${y(a0+b*lo)>y(0)?y(0):y(a0+b*lo)}" x2="${x(hi)}" y2="${y(a0+b*hi)>y(0)?y(0):y(a0+b*hi)}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="5 4" opacity=".7"/>`}}
  pts.sort((a,b)=>b.p-a.p).forEach(p=>{const rad=4+6*Math.sqrt(p.p/pmx);s+=`<g${tp('<b>'+esc(p.n)+'</b><br>'+PNAME[p.k]+'<br>Loss ratio '+pc(p.lr)+'<br>Discount '+pc(p.d)+'<br>Premium '+ghs(p.p))}><circle cx="${x(p.lr)}" cy="${y(p.d)}" r="${rad}" fill="${PCOL[p.k]}" stroke="var(--surface)" stroke-width="2" opacity=".92"/><circle cx="${x(p.lr)}" cy="${y(p.d)}" r="${rad+5}" fill="transparent"/></g>`});
  s+=`<line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--axis)"/><text class="t" x="${L+iw/2}" y="${H-8}" text-anchor="middle">Plan loss ratio</text><text class="t" x="${L}" y="${T0-8}" text-anchor="start" style="display:none"></text>`;
  return s+'</svg><div class="leg">'+PLANS.map(([k])=>'<span><i style="background:'+PCOL[k]+'"></i>'+k+'</span>').join("")+'<span>Each dot is a plan on a renewal, sized by premium. Vertical axis: discount rate.'+(r!=null?' Correlation '+(r>=0?'+':'')+r.toFixed(2)+'.':'')+'</span></div>';
}
function chartReasons(rows){
  const A=act(rows).filter(x=>x.st!=="draft"),c={};A.forEach(x=>(x.r.rf||[]).forEach(k=>{const a=c[k]||(c[k]={n:0,pts:0,val:0});const p=num((x.r.rc||{})[k]);a.n++;a.pts+=p;a.val+=x.s.cur*p/100}));
  const items=Object.keys(c).filter(k=>c[k].val>0).sort((a,b)=>c[b].val-c[a].val).slice(0,9).map(k=>({label:RNAME[k]||k,v:c[k].val,tip:'<b>'+esc(RNAME[k]||k)+'</b><br>Cited on '+nlab(c[k].n,'renewal')+'<br>Average share '+pc(c[k].pts/c[k].n)+' pts<br>Discount value '+ghs(c[k].val)}));
  return hbar(items,v=>cmp(v))+'<div class="leg"><span>Each renewal\'s discount split across the factors it cites. Hover for the average share.</span></div>';
}
function chartFamily(rows){
  const A=act(rows).filter(x=>x.r.kind==="corp"),agg={};CATS.forEach(([c])=>agg[c]={});
  A.forEach(x=>{const pl=x.r.plans||{};PLANS.forEach(([k])=>{if(!pl[k])return;if(x.s.use.length&&!x.s.use.find(u=>u.k===k))return;CATS.forEach(([c])=>{const n=num(((pl[k].cat||{})[c]||{}).n);if(n)agg[c][k]=(agg[c][k]||0)+n})})});
  const tot=CATS.map(([c])=>sum(PLANS.map(([k])=>({v:agg[c][k]||0})),"v")),mx=Math.max(...tot,0);
  if(!mx)return'<div class="empty">No corporate schemes in this view.</div>';
  const W=460,rowH=30,L=52,R=60,T=4,H=T+CATS.length*rowH+4;let s=sv(W,H);
  CATS.forEach(([c,l],i)=>{const y=T+i*rowH;let xx=L;const hh=tot[i],members=hh*(1+i);
    s+=`<g${tp('<b>'+l+'</b><br>'+hh.toLocaleString()+' households<br>'+members.toLocaleString()+' members'+PLANS.map(([k])=>agg[c][k]?'<br>'+k+': '+agg[c][k].toLocaleString():'').join(''))}><rect x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent"/><text class="t b" x="0" y="${y+18.5}">${l}</text>`;
    PLANS.forEach(([k])=>{const v=agg[c][k]||0;if(!v)return;const w=(W-L-R)*v/mx;s+=`<rect x="${xx}" y="${y+5}" width="${Math.max(w-2,1)}" height="${rowH-10}" rx="3" fill="${PCOL[k]}"/>`;xx+=w});
    s+=`<text class="t b tn" x="${xx+4}" y="${y+18.5}">${hh.toLocaleString()}</text></g>`});
  return s+'</svg><div class="leg">'+PLANS.map(([k])=>'<span><i style="background:'+PCOL[k]+'"></i>'+k+'</span>').join("")+'<span>Households by principal + dependants</span></div>';
}
function chartHist(rows){
  const B=[["0%",v=>v===0],["0.5–5%",v=>v>0&&v<=5],["5.5–10%",v=>v>5&&v<=10],["10.5–15%",v=>v>10&&v<=15],["15.5–20%",v=>v>15&&v<=20],["Over 20%",v=>v>20]],A=act(rows);
  const cnt=B.map(b=>A.filter(x=>b[1](x.s.disc)).length),mx=Math.max(...cnt,1),W=460,H=230,L=30,R=8,T=16,Bm=34,iw=W-L-R,ih=H-T-Bm,tk=ticks(mx*1.15,4),ym=tk[tk.length-1],y=v=>T+ih-v/ym*ih;let s=sv(W,H);
  tk.forEach(v=>{s+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text class="t tn" x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${v}</text>`});
  const gap=iw/B.length,bw=Math.min(40,gap-12);
  B.forEach((b,i)=>{const cx=L+gap*i+gap/2;s+=`<g${tp('<b>'+b[0]+'</b><br>'+nlab(cnt[i],'renewal'))}><path d="${topR(cx-bw/2,y(cnt[i]),bw,y(0)-y(cnt[i]),4)}" fill="${i>=4?'var(--p4)':'var(--brand)'}"/><rect x="${cx-gap/2}" y="${T}" width="${gap}" height="${ih+20}" fill="transparent"/></g>${cnt[i]?`<text class="t b tn" x="${cx}" y="${y(cnt[i])-5}" text-anchor="middle">${cnt[i]}</text>`:''}<text class="t" x="${cx}" y="${H-14}" text-anchor="middle">${b[0]}</text>`});
  return s+`<line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--axis)"/></svg>`;
}
function chartPipe(rows){
  const keys=["draft","submitted","escalated","approved","rejected","returned"],tot=rows.length||1;
  const a=keys.map(k=>({k,n:rows.filter(x=>x.st===k).length,p:sum(rows.filter(x=>x.st===k).map(x=>x.s),"dv")}));
  let s='<div style="display:flex;height:22px;border-radius:7px;overflow:hidden;gap:2px;margin:14px 0 12px">';
  a.forEach(z=>{if(z.n)s+='<div'+tp('<b>'+STAT[z.k]+'</b><br>'+nlab(z.n,'renewal')+'<br>Discount value '+ghs(z.p))+' style="flex:'+z.n+';background:var(--st-'+z.k+')"></div>'});
  s+='</div><div style="display:flex;flex-direction:column;gap:7px">';
  a.forEach(z=>{s+='<div class="row sp" style="font-size:13px"><span class="pill" style="--c:var(--st-'+z.k+')">'+STAT[z.k]+'</span><span><b>'+z.n+'</b> · '+ghc(z.p)+' discount · '+Math.round(z.n/tot*100)+'%</span></div>'});
  return s+'</div>';
}

/* ---------- insights ---------- */
function insights(rows){
  const C=cfg(),A=act(rows),o=[];if(!A.length)return[];
  const cur=sum(A.map(x=>x.s),"cur"),dv=sum(A.map(x=>x.s),"dv");
  const m=monthAgg(A),ks=Object.keys(m).sort();
  if(ks.length>=4){const r=k=>{let c=0,d=0;k.forEach(z=>{c+=m[z].cur;d+=m[z].dv});return c?d/c*100:0},n=Math.min(3,Math.floor(ks.length/2)),late=r(ks.slice(-n)),early=r(ks.slice(-2*n,-n)),df=late-early;
    if(Math.abs(df)>=0.5)o.push({sev:df>0?(df>=1.5?"warn":"info"):"good",ttl:"Average discount is "+(df>0?"rising":"falling"),txt:"The latest "+n+" renewal months average "+pc(late)+" against "+pc(early)+" in the "+n+" before ("+(df>0?"+":"")+df.toFixed(1)+" pts). "+(df>0?"Check that rationale keeps pace.":"Pricing discipline is holding.")})}
  {const B=A.filter(x=>x.s.adj!=null),be=sum(B.map(x=>x.s),"exp");
   if(B.length&&be){const br=sum(B.map(x=>x.s),"cur"),bn=sum(B.map(x=>x.s),"newp"),ad=(br/be-1)*100,nt=(bn/be-1)*100;
    o.push({sev:nt>ad?"info":(nt>8?"warn":"info"),ttl:Math.abs(nt)<0.05?"After discounts, clients pay about the same as now":"Clients pay "+(nt>=0?"+":"")+nt.toFixed(1)+"% on current after discounts",txt:"Renewal premiums are "+(ad>=0?"+":"")+ad.toFixed(1)+"% on current premium across "+nlab(B.length,"renewal")+". Discounts give back "+pc(br?(br-bn)/br*100:0)+" of the renewal premium, leaving a net change of "+(nt>=0?"+":"")+nt.toFixed(1)+"%."})}}
  const hl=A.filter(x=>x.s.lr!=null&&x.s.lr>C.lrT&&x.s.disc>0&&x.st!=="approved"&&x.st!=="draft");
  if(hl.length)o.push({sev:"warn",ttl:nlab(hl.length,"open discount")+" on a loss ratio above "+pc(C.lrT,0),txt:"Premium-weighted loss ratio over target while a discount is proposed: "+hl.slice(0,2).map(x=>x.r.name+" ("+pc(x.s.lr,0)+" loss ratio, "+pc(x.s.disc)+" discount)").join("; ")+". Confirm the rationale goes beyond loss ratio.",flag:"lrhigh"});
  const sp=[];A.forEach(x=>x.s.use.forEach(u=>{if(u.lr!=null&&u.p>0)sp.push(u)}));
  if(sp.length>=6){const n=sp.length,mx=sum(sp,"lr")/n,my=sum(sp,"disc")/n,sxy=sp.reduce((a,p)=>a+(p.lr-mx)*(p.disc-my),0),sxx=sp.reduce((a,p)=>a+(p.lr-mx)**2,0),syy=sp.reduce((a,p)=>a+(p.disc-my)**2,0);
    if(sxx>0&&syy>0){const r=sxy/Math.sqrt(sxx*syy);o.push(r<-0.4?{sev:"good",ttl:"Discounts follow experience",txt:"Across "+n+" plan renewals, higher loss ratios go with smaller discounts (correlation "+r.toFixed(2)+"). Pricing is behaving coherently."}:{sev:"warn",ttl:"Discounts are only weakly tied to loss ratio",txt:"Correlation between plan loss ratio and discount is "+(r>=0?"+":"")+r.toFixed(2)+" across "+n+" plan renewals. Other factors are driving rates; check the rationale on outliers."})}}
  const cao=A.filter(x=>x.s.top>C.headMax&&x.st!=="approved");
  if(cao.length)o.push({sev:"info",ttl:nlab(cao.length,"open renewal")+" above Actuarial Head authority",txt:"Plan rates over "+C.headMax+"% need the Chief Actuarial Officer. Premium affected: "+ghs(sum(cao.map(x=>x.s),"cur"))+".",flag:"over"});
  const due=A.filter(x=>x.days>0&&x.days<=30&&x.st!=="approved");
  if(due.length){due.sort((a,b)=>a.days-b.days);o.push({sev:"crit",ttl:nlab(due.length,"renewal")+" due within 30 days "+(due.length===1?"is":"are")+" not approved",txt:"Renewal premium at stake: "+ghs(sum(due.map(x=>x.s),"cur"))+". Next: "+due[0].r.name+" in "+due[0].days+" day"+(due[0].days===1?"":"s")+".",flag:"due30"})}
  else o.push({sev:"good",ttl:"Nothing urgent due in 30 days",txt:"Every renewal inside the next 30 days has an approved discount."});
  const nr=A.filter(x=>x.st!=="approved"&&x.st!=="draft"&&thin(x));
  if(nr.length)o.push({sev:"warn",ttl:nlab(nr.length,"submitted renewal")+" with a thin rationale",txt:"No factor selected or under 30 characters of explanation. Approvers can't judge these.",flag:"thin"});
  const old=A.filter(pend).map(x=>({x,d:Math.round((Date.now()-new Date(submittedAt(x.r)))/864e5)})).sort((a,b)=>b.d-a.d)[0];
  if(old&&old.d>=5)o.push({sev:old.d>=10?"warn":"info",ttl:"Oldest pending decision: "+old.d+" days",txt:old.x.r.name+" has waited "+old.d+" days with "+(old.x.st==="escalated"?"the CAO":"the Actuarial Head")+"."});
  const rc={};A.filter(x=>x.st!=="draft").forEach(x=>(x.r.rf||[]).forEach(k=>{const a=rc[k]||(rc[k]={n:0,c:0,d:0});a.n++;a.c+=x.s.cur;a.d+=x.s.dv}));
  const tr=Object.keys(rc).sort((a,b)=>rc[b].n-rc[a].n)[0];
  if(tr)o.push({sev:"info",ttl:(RNAME[tr]||tr)+" is the most cited factor",txt:"Used on "+nlab(rc[tr].n,"renewal")+" with an average discount of "+pc(rc[tr].c?rc[tr].d/rc[tr].c*100:0)+". Overall average is "+pc(cur?dv/cur*100:0)+"."});
  const av={};let at=0;A.filter(x=>x.st!=="draft").forEach(x=>Object.keys(x.r.rc||{}).forEach(k=>{const v=x.s.cur*num(x.r.rc[k])/100;av[k]=(av[k]||0)+v;at+=v}));
  const tk=Object.keys(av).sort((a,b)=>av[b]-av[a])[0],nf=A.filter(x=>(x.r.rf||[]).length&&x.st!=="draft").map(x=>x.r.rf.length);
  if(tk&&at>0)o.push({sev:"info",ttl:(RNAME[tk]||tk)+" drives "+pc(av[tk]/at*100,0)+" of discount value",txt:ghs(av[tk])+" of the "+ghs(at)+" that officers have split by factor. Renewals cite "+(nf.length?(nf.reduce((a,b)=>a+b,0)/nf.length).toFixed(1):"0")+" factors on average."});
  const pl={};A.forEach(x=>x.s.use.forEach(u=>{const a=pl[u.k]||(pl[u.k]={p:0,d:0});a.p+=u.p;a.d+=u.dv}));
  const pk=Object.keys(pl).filter(k=>pl[k].p>0).sort((a,b)=>pl[b].d/pl[b].p-pl[a].d/pl[a].p)[0];
  if(pk&&Object.keys(pl).length>1)o.push({sev:"info",ttl:PNAME[pk]+" carries the deepest discount",txt:"Average "+pc(pl[pk].d/pl[pk].p*100)+" on "+ghs(pl[pk].p)+" of premium, against "+pc(cur?dv/cur*100:0)+" across all plans."});
  const top=[...A].sort((a,b)=>b.s.dv-a.s.dv).slice(0,3),sh=dv?sum(top.map(x=>x.s),"dv")/dv*100:0;
  if(A.length>=6&&sh>35)o.push({sev:"info",ttl:"Top 3 discounts are "+pc(sh,0)+" of all discount value",txt:top.map(x=>x.r.name).join(", ")+". Each of these moves the total."});
  const co=A.filter(x=>x.r.kind==="corp"),hh=sum(co.map(x=>x.s),"hh"),mem=sum(co.map(x=>x.s),"mem");
  if(hh){let ponly=0;co.forEach(x=>x.s.use.forEach(u=>{const p=(x.r.plans||{})[u.k];ponly+=num((((p||{}).cat||{}).P||{}).n)}));o.push({sev:"info",ttl:"Average household size is "+(mem/hh).toFixed(2)+" members",txt:pc(ponly/hh*100,0)+" of corporate households are principal-only. Larger families raise premium per household."})}
  const byO={};A.filter(x=>x.st!=="draft").forEach(x=>{const a=byO[x.r.by]||(byO[x.r.by]={c:0,d:0});a.c+=x.s.cur;a.d+=x.s.dv});
  const tc=sum(Object.values(byO),"c"),td=sum(Object.values(byO),"d"),pw=tc?td/tc*100:0;
  Object.keys(byO).forEach(k=>{const a=byO[k];if(a.c>tc*.12){const w=a.d/a.c*100;if(Math.abs(w-pw)>3)o.push({sev:"info",ttl:nameOf(k)+" "+(w>pw?"discounts more generously":"discounts more tightly")+" than the team",txt:"Premium-weighted "+pc(w)+" against "+pc(pw)+" for all submitted renewals.",of:k})}});
  const big=[...A].sort((a,b)=>b.s.dv-a.s.dv)[0];
  if(big&&big.s.dv>0)o.push({sev:"info",ttl:"Largest discount: "+big.r.name,txt:ghs(big.s.dv)+" off "+ghs(big.s.cur)+" ("+pc(big.s.disc)+"), prepared by "+nameOf(big.r.by)+"."});
  const rank={crit:0,warn:1,info:2,good:3};
  return o.sort((a,b)=>rank[a.sev]-rank[b.sev]).slice(0,9);
}
const ICO={crit:["!","var(--crit)"],warn:["▲","var(--warn)"],info:["i","var(--info)"],good:["✓","var(--good)"]};
function insHTML(list){
  if(!list.length)return'<div class="card empty">Insights appear once renewals are in view.</div>';
  return'<div class="grid3">'+list.map(i=>'<div class="card ins"><div class="top"><span class="ico" style="--c:'+ICO[i.sev][1]+'">'+ICO[i.sev][0]+'</span><div><h4>'+esc(i.ttl)+'</h4><p>'+esc(i.txt)+'</p></div></div>'+(i.flag?'<button class="link" data-a="flag" data-v="'+i.flag+'">Show these renewals →</button>':i.of?'<button class="link" data-a="offilter" data-v="'+esc(i.of)+'">Filter to this officer →</button>':'')+'</div>').join("")+'</div>';
}

/* ---------- shared pieces ---------- */
const lrCell=l=>{const T=cfg().lrT;return l==null?'<span style="color:var(--ink3)">–</span>':'<b class="'+(l>T?'dn':l>T-10?'wr':'')+'"'+tp('Target '+pc(T,0)+'. Above target means claims are eating the premium.')+'>'+pc(l)+'</b>'};
const pill=st=>'<span class="pill" style="--c:var(--st-'+st+')">'+STAT[st]+'</span>';
const planChip=u=>'<span class="pc"'+tp('<b>'+PNAME[u.k]+'</b><br>'+u.mem.toLocaleString()+' members · '+u.hh.toLocaleString()+' households<br>Premium '+ghs(u.p)+(u.lr!=null?'<br>Loss ratio '+pc(u.lr):'')+'<br>Discount '+pc(u.disc)+' = '+ghs(u.dv))+'><i style="background:'+PCOL[u.k]+'"></i>'+u.k+' '+pc(u.disc,u.disc%1?1:0)+'</span>';
const dueTxt=(d,st)=>d<=0?'<span style="color:var(--ink3)">Started '+(-d)+' d ago</span>':(st!=="approved"&&d<=30)?'<b class="dn">in '+d+' d</b>':d<=90?'<b class="wr">in '+d+' d</b>':'in '+d+' d';
function ownerCell(r){const lu=r.updatedBy&&r.updatedBy!==r.by?'<small>edited by '+esc(nameOf(r.updatedBy))+'</small>':'<small>'+esc((S.of.get(r.by)||{}).title||"")+'</small>';return'<div class="own">'+avatar(r.by)+'<span><b>'+esc(nameOf(r.by))+'</b>'+lu+'</span></div>'}
function peopleHTML(r,x,isN){
  const ct=[...new Set([...(r.contrib||[]),r.by].filter(Boolean))],d=x&&x.dec;
  return'<div class="team"><div class="p">'+avatar(r.by,"lg")+'<span><small>Officer in charge</small><b>'+esc(nameOf(r.by))+'</b></span></div>'+
   (isN?'':'<div class="p"><span><small>Worked on by</small><span class="stack">'+ct.map(id=>avatar(id,"sm")).join("")+'</span> <b style="font-size:12.5px">'+ct.map(nameOf).map(esc).join(", ")+'</b></span></div>'+
   (r.updatedBy?'<div class="p"><span><small>Last edit</small><b>'+esc(nameOf(r.updatedBy))+'</b> <span style="color:var(--ink3);font-size:12px">'+ago(r.updatedAt)+'</span></span></div>':'')+
   '<div class="p">'+(d?avatar(d.by,"lg")+'<span><small>'+({approved:"Approved by",rejected:"Rejected by",returned:"Returned by",escalated:"Escalated by"}[d.state])+'</small><b>'+esc(nameOf(d.by))+'</b> <span style="color:var(--ink3);font-size:12px">'+esc(ROLE[d.role]||"")+'</span></span>':'<span><small>Decision by</small><b style="color:var(--ink3)">Awaiting '+(x&&x.st==="escalated"?"CAO":"Actuarial Head")+'</b></span>')+'</div>')+'</div>';
}

/* ---------- views ---------- */
function filtersHTML(){
  const ofs=[...S.of.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name)),f=S.f;
  const o=(v,l,c)=>'<option value="'+v+'"'+(c===v?' selected':'')+'>'+l+'</option>';
  return'<div class="fbar">'+
  '<label>Plan<select data-f="plan">'+o("","All plans",f.plan)+PLANS.map(p=>o(p[0],p[1],f.plan)).join("")+'</select></label>'+
  '<label>Status<select data-f="st">'+o("","All statuses",f.st)+Object.keys(STAT).map(k=>o(k,STAT[k],f.st)).join("")+'</select></label>'+
  '<label>Officer<select data-f="of">'+o("","All officers",f.of)+ofs.map(a=>o(a[0],a[1].name,f.of)).join("")+'</select></label>'+
  '<label>Renewal<select data-f="win">'+o("","Any time",f.win)+o("past","Already started",f.win)+o("n30","Next 30 days",f.win)+o("n90","Next 90 days",f.win)+o("later","Beyond 90 days",f.win)+'</select></label>'+
  '<label>Discount<select data-f="band">'+o("","Any rate",f.band)+o("0","No discount",f.band)+o("lt5","Up to 5%",f.band)+o("5","5.5% to 10%",f.band)+o("10","10.5% to 15%",f.band)+o("15","Over 15%",f.band)+'</select></label>'+
  '<label>Loss ratio<select data-f="lrb">'+o("","Any loss ratio",f.lrb)+o("lt60","Under 60%",f.lrb)+o("60","60% to 75%",f.lrb)+o("75","75% to 90%",f.lrb)+o("90","90% and over",f.lrb)+o("na","Not reported",f.lrb)+'</select></label>'+
  '<label>Rationale<select data-f="rf">'+o("","Any factor",f.rf)+REASONS.map(r=>o(r[0],r[1],f.rf)).join("")+'</select></label>'+
  (f.flag?'<span class="chipf">'+({over:"Above Head authority",due30:"Due in 30 days, unapproved",thin:"Thin rationale",lrhigh:"Discount on loss ratio above target",abv:"Discount above the guide",asg:"Awaiting an officer"}[f.flag])+' <button data-a="flag" data-v="" aria-label="Clear">×</button></span>':'')+
  '<button class="btn sm" data-a="reset">Reset</button><button class="btn sm" data-a="svsave">Save view</button>'+svList().map((v,i)=>'<span class="chipf"><button class="link" data-a="svapply" data-v="'+i+'">'+esc(v.n)+'</button> <button data-a="svdel" data-v="'+i+'" aria-label="Delete saved view">×</button></span>').join("")+'</div>';
}
function kpiHTML(rows){
  const A=act(rows),cur=sum(A.map(x=>x.s),"cur"),nw=sum(A.map(x=>x.s),"newp"),dv=cur-nw,mem=sum(A.map(x=>x.s),"mem");
  const aw=A.filter(x=>x.st==="approved"),P=A.filter(pend),d30=A.filter(x=>x.days>0&&x.days<=30),d30u=d30.filter(x=>x.st!=="approved");
  const lw=A.filter(x=>x.s.lr!=null),lp=sum(lw.map(x=>x.s.use.filter(u=>u.lr!=null).reduce((a,u)=>({p:a.p+u.p,c:a.c+u.p*u.lr}),{p:0,c:0})),"p"),lc=sum(lw.map(x=>x.s.use.filter(u=>u.lr!=null).reduce((a,u)=>({p:a.p+u.p,c:a.c+u.p*u.lr}),{p:0,c:0})),"c"),alr=lp?lc/lp:null,hi=lw.filter(x=>x.s.lr>cfg().lrT).length;
  const k=(l,v,s,cls)=>'<div class="kpi'+(cls||'')+'"><span class="l">'+l+'</span><span class="v">'+v+'</span><span class="s">'+s+'</span></div>';
  return'<div class="kpis">'+
   k("New premium after discounts",ghc(nw),'from '+ghc(cur)+' renewal premium · '+nlab(A.length,"renewal")+' · '+mem.toLocaleString()+' members'," hero")+
   k("Total discount",ghc(dv),pc(cur?dv/cur*100:0)+' of renewal premium')+
   k("Average discount rate",pc(cur?dv/cur*100:0),'Premium-weighted · '+(A.length?'highest '+pc(Math.max(...A.map(x=>x.s.top))):'–'))+
   k("Average loss ratio",alr==null?'–':pc(alr),alr==null?'No loss ratios reported':'Premium-weighted · target '+pc(cfg().lrT,0)+' · '+hi+' of '+lw.length+' above')+
   k("Awarded to date",ghc(sum(aw.map(x=>x.s),"dv")),nlab(aw.length,"approved discount")+' · '+pc(dv?sum(aw.map(x=>x.s),"dv")/dv*100:0,0)+' of total')+
   k("Awaiting approval",P.length,ghc(sum(P.map(x=>x.s),"dv"))+' discount value'+(P.filter(x=>x.st==="escalated").length?' · '+P.filter(x=>x.st==="escalated").length+' with CAO':''))+
   k("Due in 30 days",d30.length,d30u.length?'<span class="dn">'+d30u.length+' not yet approved</span>':'All approved')+
  '</div>';
}
function scenarioHTML(rows){
  const A=act(rows),P=A.filter(x=>x.st!=="approved"&&x.days>-30),d=S.scen,cur=sum(A.map(x=>x.s),"cur");
  let nw=0;A.forEach(x=>{const open=P.includes(x);nw+=x.s.cur*(1-Math.max(0,x.s.disc+(open?d:0))/100)});
  const base=sum(A.map(x=>x.s),"newp"),shift=nw-base;
  return'<div class="card"><div class="row sp"><div><h3>What-if: move every open discount</h3><p class="sub">Shift all draft and pending rates by the same number of points.</p></div><b style="font-size:20px">'+(d>0?"+":"")+d+' pts</b></div>'+
   '<input id="scen" type="range" min="-5" max="5" step="0.5" value="'+d+'" style="margin:12px 0 8px" aria-label="Shift open discounts">'+
   '<div class="kv"><div><small>Premium after discounts</small><b>'+ghc(nw)+'</b></div><div><small>Change vs now</small><b class="'+(shift<0?'dn':'up')+'">'+(shift?ghc(shift):'–')+'</b></div><div><small>Average rate</small><b>'+pc(cur?(cur-nw)/cur*100:0)+'</b></div><div><small>Open renewals moved</small><b>'+P.length+'</b></div></div></div>';
}
function officerTable(rows){
  const m={};rows.forEach(x=>{const a=m[x.r.by]||(m[x.r.by]={n:0,c:0,dv:0,ap:0,pe:0,bad:0});a.n++;a.c+=x.s.cur;a.dv+=x.s.dv;if(x.st==="approved")a.ap++;if(pend(x))a.pe++;if(x.st==="rejected"||x.st==="returned")a.bad++});
  const ks=Object.keys(m).sort((a,b)=>m[b].dv-m[a].dv);if(!ks.length)return'<div class="empty">No officer activity in this view.</div>';
  return'<div class="tw" style="box-shadow:none;border:0"><table style="min-width:620px"><thead><tr><th>Officer</th><th class="n">Renewals</th><th class="n">Avg discount</th><th class="n">Discount value</th><th class="n">Approved</th><th class="n">Pending</th><th class="n">Returned / rejected</th></tr></thead><tbody>'+
   ks.map(k=>{const a=m[k];return'<tr data-a="offilter" data-v="'+esc(k)+'"><td><div class="own">'+avatar(k)+'<span><b>'+esc(nameOf(k))+'</b><small>'+esc((S.of.get(k)||{}).title||"")+'</small></span></div></td><td class="n">'+a.n+'</td><td class="n">'+pc(a.c?a.dv/a.c*100:0)+'</td><td class="n">'+ghc(a.dv)+'</td><td class="n">'+a.ap+'</td><td class="n">'+a.pe+'</td><td class="n">'+a.bad+'</td></tr>'}).join("")+'</tbody></table></div>';
}
function greetHTML(){const p=prof(),h=new Date().getHours(),g=h<12?"Good morning":h<17?"Good afternoon":"Good evening",n=notes().slice(0,3),first=((p&&p.name)||S.me.name||"").split(" ")[0];
  return'<div class="greet"><div><h2>'+g+(first?", "+esc(first):"")+'</h2><p>'+(n.length?"Here is what needs you today.":"You are all caught up. Nothing is waiting on you.")+'</p></div>'+(n.length?'<div class="gchips">'+n.map(i=>'<button class="gchip" data-open="'+esc(i.id)+'"><i class="dot '+i.k+'"></i><span><b>'+esc(i.t)+'</b><small>'+esc(i.s)+'</small></span></button>').join("")+'</div>':'')+'</div>'}
function dashHTML(){
  const rows=view();const tat=act(rows).filter(x=>x.dec&&x.st==="approved").map(x=>(new Date(x.dec.at)-new Date(submittedAt(x.r)))/864e5).filter(v=>v>=0&&v<60);if(!S.rn.size)return emptyHTML();
  return'<div class="ttl"><div><h1>Discount overview</h1><p>Every renewal discount awarded or proposed, with plan loss ratios, tracked over time. The page updates as officers save.</p></div><div class="row"><button class="btn" data-a="csv">Export CSV</button></div></div>'+greetHTML()+'<div id="fslot"></div>'+
   kpiHTML(rows)+
   '<div class="row sp" style="margin-bottom:-6px"><h3 style="font-size:15px;font-weight:800">Insights</h3>'+(sampleApi?'<button class="btn sm" data-a="ai"'+(S.aiBusy?' disabled':'')+'>'+(S.aiBusy?'Thinking…':'Ask Claude for commentary')+'</button>':'')+'</div>'+insHTML(insights(rows))+
   (S.ai?'<div class="card"><h3>Claude\'s commentary</h3><div class="ai" id="aiout"></div><p class="sub" style="margin-top:8px">Generated from the figures currently in view. Check it before it goes in a paper.</p></div>':'')+
   '<div class="grid2"><div class="card"><h3>Discount value by renewal month</h3><p class="sub">Total discount on policies starting each month</p>'+chartMonthly(rows)+'</div><div class="card"><h3>Average discount rate over time</h3><p class="sub">Premium-weighted, by renewal month</p>'+chartRate(rows)+'</div></div>'+
   '<div class="grid2"><div class="card"><h3>Cumulative discount awarded</h3><p class="sub">Approved discounts, by month of approval</p>'+chartCum(rows)+'</div><div class="card"><h3>Discount by plan</h3><p class="sub">ESS to PRP, lightest to darkest</p>'+chartPlans(rows)+'</div></div>'+
   '<div class="grid2"><div class="card"><h3>Loss ratio by plan</h3><p class="sub">Experience on the expiring policies</p>'+chartLRPlan(rows)+'</div><div class="card"><h3>Discount against loss ratio</h3><p class="sub">Do discounts follow experience?</p>'+chartScatter(rows)+'</div></div>'+
   '<div class="grid2"><div class="card"><h3>Where the discount comes from</h3><p class="sub">Discount value attributed to each rationale factor</p>'+chartReasons(rows)+'</div><div class="card"><h3>Membership structure</h3><p class="sub">Corporate households by principal and dependants, stacked by plan</p>'+chartFamily(rows)+'</div></div>'+
   '<div class="grid2"><div class="card"><h3>Discount distribution</h3><p class="sub">Renewals in each rate band</p>'+chartHist(rows)+'</div><div class="card"><h3>Approval pipeline</h3><p class="sub">Where renewals sit today'+(tat.length?' · average '+(tat.reduce((x,y)=>x+y,0)/tat.length).toFixed(1)+' days from submission to approval':'')+'</p>'+chartPipe(rows)+'</div></div>'+
   '<div class="grid2"><div class="card"><h3>From current premium to new premium</h3><p class="sub">What the renewal rate increase and the discounts do to the premium book</p>'+chartWaterfall(rows)+'</div><div class="card"><h3>Discount by sector and plan</h3><p class="sub">Where discounts are concentrated</p>'+chartHeat(rows)+'</div></div>'+'<div class="card"><h3>Loss ratio by plan and cover type</h3><p class="sub">Experience from P to P+5D beside each plan loss ratio, since the rationale differs with membership size</p>'+chartLRCat(rows)+'</div>'+
   scenarioHTML(rows)+
   '<div class="card"><h3>Officer activity</h3><p class="sub">Select an officer to filter everything to their work</p>'+officerTable(rows)+'</div>';
}
function emptyHTML(){
  if(!S.L.rn)return'<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  return'<div class="card empty"><h3>No renewals yet</h3><p>Corporate renewals will appear here with their discounts, rationale and approval status.</p><p style="margin-top:14px" class="row"><button class="btn pri" data-a="new" data-v="corp">New corporate renewal</button></p></div>';
}
function sortRows(rows,kind){
  const s=S.sort[kind],g={start:x=>x.r.start,name:x=>(x.r.name||"").toLowerCase(),cur:x=>x.s.cur,exp:x=>x.s.exp||0,disc:x=>x.s.disc,newp:x=>x.s.newp,st:x=>x.st,of:x=>nameOf(x.r.by),plan:x=>x.r.plan||"",mem:x=>x.s.mem,lr:x=>x.s.lr==null?-1:x.s.lr}[s.k]||(x=>x.r.start);
  return rows.sort((a,b)=>{const A=g(a),B=g(b);return(A<B?-1:A>B?1:0)*s.d});
}
const th=(kind,k,l,n)=>'<th'+(n?' class="n"':'')+'><button data-a="sort" data-kind="'+kind+'" data-v="'+k+'">'+l+(S.sort[kind].k===k?(S.sort[kind].d>0?' ▲':' ▼'):'')+'</button></th>';
const PG=50;
function pageRows(rows,kind){const key=JSON.stringify([S.f,S.sort[kind]]);if(S.pgKey!==key){S.pgKey=key;S.pg=0}const n=Math.max(1,Math.ceil(rows.length/PG));S.pg=Math.min(S.pg||0,n-1);return rows.slice(S.pg*PG,S.pg*PG+PG)}
function pagerHTML(total){const n=Math.ceil(total/PG);if(n<=1)return'';const p=S.pg||0;return'<div class="row sp" style="margin:10px 0"><span class="sub">Page '+(p+1)+' of '+n+' · rows '+(p*PG+1)+' to '+Math.min(total,p*PG+PG)+'</span><span class="row"><button class="btn sm" data-a="pg" data-v="-1"'+(p===0?' disabled':'')+'>Previous</button><button class="btn sm" data-a="pg" data-v="1"'+(p>=n-1?' disabled':'')+'>Next</button></span></div>'}
function listHTML(kind){
  const rows=sortRows(view({seg:kind}),kind),isC=kind==="corp";
  const head=isC?'<h1>Corporate renewals</h1><p>Plan by plan, with principal and dependant structure from P to P+5D.</p>':'<h1>Individual renewals</h1><p>Member policies with old premium, discount and new premium.</p>';
  let t;
  if(!rows.length)t='<div class="card empty"><h3>'+(S.rn.size?'Nothing matches these filters':'No renewals yet')+'</h3><p>'+(S.rn.size?'Loosen a filter or clear the search.':'Create the first renewal to start tracking.')+'</p></div>';
  else t='<div class="tw"><table class="big"><thead><tr>'+(isC?'<th style="width:30px"><input type="checkbox" data-a="bsall" aria-label="Select this page"></th>':"")+th(kind,"name",isC?"Company":"Member")+th(kind,"start","Renewal period")+(isC?'<th>Plans · discount</th>'+th(kind,"mem","Members",1):th(kind,"plan","Plan"))+th(kind,"lr","Loss ratio",1)+(isC?th(kind,"exp","Current premium",1):"")+th(kind,"cur",isC?"Renewal premium":"Old premium",1)+th(kind,"disc","Discount",1)+th(kind,"newp","New premium",1)+th(kind,"st","Status")+th(kind,"of","Officer")+'<th>Starts</th></tr></thead><tbody>'+
   pageRows(rows,kind).map(x=>{const r=x.r;return'<tr data-open="'+esc(r.id)+'"'+(S.bulk.has(r.id)?' class="sel"':'')+'>'+(isC?'<td><input type="checkbox" data-a="bsel" data-v="'+esc(r.id)+'"'+(S.bulk.has(r.id)?' checked':'')+' aria-label="Select '+esc(r.name)+'"></td>':'')+'<td><div class="nm">'+esc(r.name)+'</div><div class="mono">'+esc(r.ref)+'</div></td><td style="white-space:nowrap">'+fd(r.start)+'<br><span style="color:var(--ink3)">to '+fd(endOf(r.start))+'</span></td>'+
    (isC?'<td>'+x.s.use.map(planChip).join("")+'</td><td class="n">'+x.s.mem.toLocaleString()+'</td>':'<td>'+(x.s.use[0]?planChip(x.s.use[0]):'')+'</td>')+'<td class="n">'+lrCell(x.s.lr)+'</td>'+(isC?'<td class="n">'+(x.s.adj==null?'–':ghs(x.s.exp))+'</td>':'')+'<td class="n">'+ghs(x.s.cur)+(x.s.adj==null?'':'<br><span style="font-size:11px">'+(x.s.adj>=0?'+':'')+x.s.adj.toFixed(1)+'% on current</span>')+'</td><td class="n"><b>'+pc(x.s.disc)+'</b>'+(x.s.top>cfg().headMax?'<br><span class="wr" style="font-size:11px"'+tp('Highest plan rate '+pc(x.s.top)+' is above the Actuarial Head authority of '+cfg().headMax+'%')+'>needs CAO</span>':'')+'</td><td class="n"><b>'+ghs(x.s.newp)+'</b></td><td>'+pill(x.st)+'</td><td>'+ownerCell(r)+'</td><td>'+dueTxt(x.days,x.st)+'</td></tr>'}).join("")+'</tbody></table></div>';
  return'<div class="ttl"><div>'+head+'</div><div class="row"><button class="btn" data-a="csv" data-v="'+kind+'">Export CSV</button><button class="btn pri" data-a="new" data-v="'+kind+'"'+(canWrite()?'':' disabled')+'>+ New '+(isC?'corporate':'individual')+' renewal</button></div></div><div id="fslot"></div>'+(isC?bulkBar():'')+t+pagerHTML(rows.length)+'<p class="sub">'+rows.length+' of '+[...S.rn.values()].filter(r=>r.kind===kind).length+' renewals shown. Click a row to open it.</p>';
}
function timeHTML(){
  let rows=view().filter(x=>x.st!=="rejected").sort((a,b)=>a.r.start<b.r.start?-1:a.r.start>b.r.start?1:0);const t=today();
  if(!S.rn.size)return emptyHTML();
  const allN=rows.length;let capped=false;if(!S.tlAll&&allN>200){const cut=iso(D(t)-90*864e5);rows=rows.filter(x=>x.r.start>=cut).slice(0,200);capped=true}
  let h='<div class="ttl"><div><h1>Renewal timeline</h1><p>Policies in the order they start. See who is working on each discount and where it stands.</p></div></div><div id="fslot"></div>'+(capped?'<div class="banner">Showing 200 renewals from 90 days ago onward. <button class="link" data-a="tlall">Show all '+allN+'</button></div>':'');
  if(!rows.length)return h+'<div class="card empty"><h3>Nothing matches these filters</h3></div>';
  let cm="",marked=false;
  rows.forEach(x=>{const r=x.r,mk=r.start.slice(0,7);
    if(!marked&&r.start>=t){marked=true;h+='<div class="today">Today · '+fd(t)+'</div>'}
    if(mk!==cm){cm=mk;const g=rows.filter(y=>y.r.start.slice(0,7)===mk),gc=sum(g.map(y=>y.s),"cur");h+='<div class="tmh"><h3>'+MON[Number(mk.slice(5))-1]+' '+mk.slice(0,4)+'</h3><span>'+nlab(g.length,"renewal")+' · '+ghc(sum(g.map(y=>y.s),"dv"))+' discount · '+pc(gc?sum(g.map(y=>y.s),"dv")/gc*100:0)+' average</span></div>'}
    const d=r.start.split("-");
    h+='<div class="tli" data-open="'+esc(r.id)+'"><div class="d">'+Number(d[2])+' '+MON[Number(d[1])-1]+'<small>'+(x.days>0?'in '+x.days+' d':x.days===0?'today':Math.abs(x.days)+' d ago')+'</small></div><div class="rail"><i style="--c:var(--st-'+x.st+')"></i></div><div class="bd"><div style="min-width:0"><div class="nm">'+esc(r.name)+'</div><div class="mono">'+esc(r.ref)+' · '+(r.kind==="corp"?x.s.use.map(u=>u.k).join(" "):PNAME[r.plan])+' · '+x.s.mem.toLocaleString()+' member'+(x.s.mem===1?'':'s')+'</div></div><div class="row" style="gap:18px"><span><b>'+pc(x.s.disc)+'</b> <span style="color:var(--ink3)">'+ghc(x.s.dv)+' off</span></span>'+pill(x.st)+ownerCell(r)+'</div></div></div>'});
  return h;
}
function apprHTML(){
  const C=cfg(),p=prof(),cd=canDecide();
  const rows=allRows("").filter(pend).sort((a,b)=>a.days-b.days),done=allRows("").filter(x=>["approved","rejected","returned"].includes(x.st)&&x.dec).sort((a,b)=>String(b.dec.at).localeCompare(a.dec.at)).slice(0,8);
  const card=x=>{const r=x.r,s=x.s,needs=s.top>C.headMax,isCao=p&&p.role==="cao",can=cd&&(x.st==="escalated"?isCao:true);
   return'<div class="card"><div class="acard"><div style="min-width:0"><div class="row sp" style="margin-bottom:8px"><div><div class="nm" style="font-size:16px">'+esc(r.name)+'</div><div class="mono">'+esc(r.ref)+' · '+(r.kind==="corp"?'Corporate':'Individual')+' · starts '+fd(r.start)+'</div></div>'+pill(x.st)+'</div>'+
   '<div class="kv"><div><small>Renewal premium</small><b>'+ghc(s.cur)+'</b></div><div><small>Discount</small><b>'+pc(s.disc)+'</b></div><div><small>Discount value</small><b>'+ghc(s.dv)+'</b></div><div><small>New premium</small><b>'+ghc(s.newp)+'</b></div><div><small>Starts</small><b>'+(x.days>0?'in '+x.days+' d':'passed')+'</b></div></div>'+
   '<div style="margin-top:10px">'+((r.rf||[]).length?(r.rf||[]).map(k=>'<span class="rch">'+esc(RNAME[k]||k)+'</span>').join(""):'<span class="rch" style="background:color-mix(in srgb,var(--crit) 12%,transparent);color:var(--crit)">No rationale selected</span>')+'</div>'+
   '<p style="margin-top:6px;font-size:13px;color:var(--ink2)">'+esc(((r.rt||Object.values(r.rn||{})[0])||"").slice(0,240))+'</p>'+
   '<div class="row" style="margin-top:10px"><span class="own">'+avatar(r.by)+'<span><b>'+esc(nameOf(r.by))+'</b><small>prepared · '+ago(submittedAt(r))+'</small></span></span><span class="pill" style="--c:'+(needs?'var(--st-escalated)':'var(--st-approved)')+'">'+(needs?'Plan rate '+pc(s.top)+': needs CAO':'Within Head authority')+'</span><button class="link" data-open="'+esc(r.id)+'">Open full file →</button></div></div>'+
   '<div class="fld">Decision note'+(can?'<textarea id="n-'+esc(r.id)+'" placeholder="Why you decided this (required to return, reject or seek CAO advice)"></textarea><div class="row">'+
     ((isCao||!needs)?'<button class="btn pri sm" data-a="qd" data-v="approved" data-id="'+esc(r.id)+'">Approve</button>':'')+
     (!isCao&&x.st==="submitted"?'<button class="btn '+(needs?'pri ':'')+'sm" data-a="qd" data-v="escalated" data-id="'+esc(r.id)+'">Seek CAO advice</button>':'')+
     '<button class="btn sm" data-a="qd" data-v="returned" data-id="'+esc(r.id)+'">Return</button><button class="btn sm dng" data-a="qd" data-v="rejected" data-id="'+esc(r.id)+'">Reject</button></div><div class="msg" id="m-'+esc(r.id)+'"></div>':
     '<p style="text-transform:none;letter-spacing:0;font-weight:600;font-size:13px;color:var(--ink2)">'+(x.st==="escalated"?'Waiting for the Chief Actuarial Officer.':'Waiting for the Actuarial Head or the CAO. Approvers need Editor access and a head or CAO profile.')+'</p>')+'</div></div></div>'};
  const sec=(t,l,sub)=>l.length?'<h3 style="font-size:15px;font-weight:800;margin-top:4px">'+t+' <span style="color:var(--ink3);font-weight:600">· '+l.length+'</span></h3><p class="sub" style="margin-top:-12px">'+sub+'</p><div style="display:flex;flex-direction:column;gap:12px">'+l.map(card).join("")+'</div>':"";
  return'<div class="ttl"><div><h1>Approvals</h1><p>The Actuarial Head approves plan rates up to '+C.headMax+'%, or seeks the CAO\'s advice at any size. Rates above '+C.headMax+'% need the Chief Actuarial Officer.</p></div></div>'+
   (rows.length?sec("With the Actuarial Head",rows.filter(x=>x.st==="submitted"),"Submitted by officers, waiting for a first decision")+sec("With the Chief Actuarial Officer",rows.filter(x=>x.st==="escalated"),"Escalated for advice or approval"):'<div class="card empty"><h3>Queue is clear</h3><p>No renewals are waiting for a decision.</p></div>')+
   '<div class="card"><h3>Recent decisions</h3><div class="tl" style="margin-top:10px">'+(done.length?done.map(x=>'<div>'+avatar(x.dec.by)+'<span><b>'+esc(nameOf(x.dec.by))+'</b> '+({approved:"approved",rejected:"rejected",returned:"returned"}[x.dec.state])+' <a href="#" data-open="'+esc(x.r.id)+'" style="color:var(--brand);font-weight:700">'+esc(x.r.name)+'</a> at '+pc(x.s.disc)+'<br><small>'+ago(x.dec.at)+(x.dec.note?' · '+esc(x.dec.note):'')+'</small></span></div>').join(""):'<p class="sub">No decisions recorded yet.</p>')+'</div></div>';
}
function activityHTML(){
  const ev=[];S.rn.forEach(r=>(r.log||[]).forEach(l=>ev.push({...l,r})));ev.sort((a,b)=>String(b.at).localeCompare(a.at));
  const o=S.f.of,list=ev.filter(e=>!o||e.by===o).slice(0,150);
  return'<div class="ttl"><div><h1>Activity</h1><p>Who changed which discount, and when. Every save, submission and decision is logged on the renewal.</p></div><label class="fld" style="min-width:200px">Officer<select data-f="of"><option value="">Everyone</option>'+[...S.of.entries()].map(a=>'<option value="'+esc(a[0])+'"'+(o===a[0]?' selected':'')+'>'+esc(a[1].name)+'</option>').join("")+'</select></label></div>'+
  '<div class="card"><div class="tl">'+(list.length?list.map(e=>'<div>'+avatar(e.by)+'<span><b>'+esc(nameOf(e.by))+'</b> '+esc((e.act||"").toLowerCase())+' · <a href="#" data-open="'+esc(e.r.id)+'" style="color:var(--brand);font-weight:700">'+esc(e.r.name)+'</a>'+(e.d?'<br><span style="color:var(--ink2)">'+esc(e.d)+'</span>':'')+'<br><small>'+ago(e.at)+'</small></span></div>').join(""):'<p class="sub">Nothing logged yet.</p>')+'</div></div>';
}
function auditSummary(e){const o=e.old_row||{},n=e.new_row||{},d=[];
  if(e.table_name==="renewals"){if(e.action==="INSERT")d.push("Created renewal for "+(n.company||""));else if(e.action==="DELETE")d.push("Deleted renewal for "+(o.company||""));else{if(o.status!==n.status)d.push("Status "+o.status+" to "+n.status);if(o.discount_pct!==n.discount_pct)d.push("Discount "+(o.discount_pct==null?"–":o.discount_pct+"%")+" to "+(n.discount_pct==null?"–":n.discount_pct+"%"));if(o.prepared_by!==n.prepared_by)d.push("Reassigned to "+nameOf(n.prepared_by));if(!d.length)d.push("Edited renewal")}}
  else if(e.table_name==="decisions"){d.push((e.action==="DELETE"?"Removed decision ":"Decision: ")+((n.outcome||o.outcome)||""))}
  else{if(e.action==="INSERT")d.push("Added "+(n.name||"")+" as "+(ROLE[n.role]||n.role));else if(e.action==="DELETE")d.push("Removed "+(o.name||""));else{if(o.role!==n.role)d.push((n.name||"")+": role "+(ROLE[o.role]||o.role)+" to "+(ROLE[n.role]||n.role));if(o.active!==n.active)d.push((n.name||"")+(n.active===false?" deactivated":" reactivated"));if(o.auth_uid!==n.auth_uid&&n.auth_uid)d.push((n.name||"")+" signed in for the first time");if(!d.length)d.push("Profile updated: "+(n.name||""))}}
  return d.join("; ")}
function auditHTML(){
  const ok=["admin","head","cao"].includes((window.__nmiUser||{}).role);
  const head='<div class="ttl"><div><h1>Audit log</h1><p>Every addition, change and deletion, with who did it. The latest 200 entries.</p></div><div class="row"><button class="btn" data-a="auditrefresh">Refresh</button></div></div>';
  if(!ok)return head+'<div class="card empty"><h3>Not available</h3><p>The audit log is for the administrator, Actuarial Heads and the CAO.</p></div>';
  if(!S.audit||!S.auditAt||Date.now()-S.auditAt>20000){if(!S.auditBusy){S.auditBusy=true;Promise.resolve(window.__nmi.sb.from("audit_log").select("at,actor_officer,table_name,row_id,action,old_row,new_row").order("at",{ascending:false}).limit(200)).then(r=>{S.auditBusy=false;S.audit=r.data||[];S.auditErr=r.error?r.error.message:"";S.auditAt=Date.now();if(S.view==="audit")render()}).catch(()=>{S.auditBusy=false;S.auditErr="Could not load the audit log.";S.auditAt=Date.now();if(S.view==="audit")render()})}}
  if(!S.audit)return head+'<div class="skel"></div>';
  if(S.auditErr)return head+'<div class="card empty"><h3>Could not load</h3><p>'+esc(S.auditErr)+'</p></div>';
  if(!S.audit.length)return head+'<div class="card empty"><h3>Nothing recorded yet</h3></div>';
  return head+'<div class="tw"><table><thead><tr><th>When</th><th>Who</th><th>Record</th><th>What happened</th></tr></thead><tbody>'+S.audit.map(e=>'<tr style="cursor:default"><td style="white-space:nowrap">'+ago(e.at)+'<br><span class="mono">'+esc(String(e.at).slice(0,16).replace("T"," "))+'</span></td><td>'+(e.actor_officer?'<div class="own">'+avatar(e.actor_officer,"sm")+'<b>'+esc(nameOf(e.actor_officer))+'</b></div>':'<span class="mono">system</span>')+'</td><td><span class="mono">'+esc(e.table_name)+' · '+esc(e.row_id||"")+'</span></td><td>'+esc(auditSummary(e))+'</td></tr>').join("")+'</tbody></table></div>'}
function teamHTML(){
  const C=cfg(),rows=allRows(""),m={};S.of.forEach((o,id)=>m[id]={o,n:0,dv:0,ap:0,pe:0,dec:0,last:""});
  rows.forEach(x=>{const a=m[x.r.by];if(!a)return;a.n++;a.dv+=x.s.dv;if(x.st==="approved")a.ap++;if(pend(x))a.pe++;if(x.r.updatedAt>a.last)a.last=x.r.updatedAt});
  S.dc.forEach(d=>{if(m[d.by]){m[d.by].dec++;if(d.at>m[d.by].last)m[d.by].last=d.at}});
  const ed=S.me.canEdit,hasSample=[...S.rn.values()].some(r=>r.sample)||[...S.of.values()].some(o=>o.sample);
  const pcard=id=>{const a=m[id],o=a.o;const ctl=(isAdmin()&&id!==S.me.id)?'<div class="row" style="margin-top:8px"><select data-a="noop" onchange="this.nextElementSibling.dataset.role=this.value;this.nextElementSibling.click()" aria-label="Change role"><option value="">Change role…</option>'+['officer','head','cao','admin'].filter(x=>x!==o.role).map(x=>'<option value="'+x+'">'+ROLE[x]+'</option>').join('')+'</select><button hidden data-a="setrole" data-id="'+esc(id)+'"></button><button class="btn sm" data-a="setactive" data-id="'+esc(id)+'" data-v="'+(o.active===false?1:0)+'">'+(o.active===false?'Activate':'Deactivate')+'</button><button class="btn sm dng" data-a="rmofficer" data-id="'+esc(id)+'">Remove</button></div>':'';return'<div class="card pcard"><div class="row" style="flex-wrap:nowrap">'+avatar(id,"lg")+'<div><b style="font-size:15px">'+esc(o.name)+(id===S.me.id?' (you)':'')+'</b><div class="sub" style="margin:0">'+esc(o.title||ROLE[o.role])+(o.sample?' · sample':'')+(o.active===false?' · <b style="color:var(--crit)">Inactive</b>':'')+'</div></div></div><div class="kv"><div><small>'+(o.role==="officer"?'Prepared':'Decisions')+'</small><b>'+(o.role==="officer"?a.n:a.dec)+'</b></div><div><small>Discount value</small><b>'+ghc(a.dv)+'</b></div><div><small>Pending</small><b>'+a.pe+'</b></div></div><small style="color:var(--ink3)">Last active '+(a.last?ago(a.last):'–')+'</small>'+ctl+'</div>'};
  const tier=(role,t,sub)=>{const ids=Object.keys(m).filter(id=>(m[id].o.role||"officer")===role).sort((a,b)=>m[b].dv-m[a].dv);return'<div class="tier"><h3>'+t+' <span style="text-transform:none;letter-spacing:0;font-weight:600">· '+sub+'</span></h3>'+(ids.length?'<div class="cards">'+ids.map(pcard).join("")+'</div>':'<p class="sub">Nobody has this role yet.</p>')+'</div>'};
  return'<div class="ttl"><div><h1>Team & settings</h1><p>Officers prepare discounts, the Actuarial Head approves them, and the Chief Actuarial Officer has the final say.</p></div></div>'+
  tier("admin","System Administrator","manages users, roles and settings")+tier("cao","Chief Actuarial Officer","final authority, advises on escalations")+'<div class="arrow">▲ reports to</div>'+tier("head","Actuarial Head","approves up to "+C.headMax+"%, escalates for advice")+'<div class="arrow">▲ report to</div>'+tier("officer","Actuarial Officers","prepare and propose discounts")+
  '<div class="grid2"><div class="card"><h3>Approval authority</h3><p class="sub">Plan rates above the Head\'s limit go to the CAO. The target loss ratio drives the flags and the chart reference line.</p>'+(ed?'':'<p class="msg" style="margin-top:8px">Only Editors can change these settings.</p>')+
  '<div class="fg" style="margin:12px 0"><label class="fld">Head authority up to %<input id="s-m" type="number" step="0.5" value="'+C.headMax+'"'+(ed?'':' disabled')+'></label><label class="fld">Maximum discount %<input id="s-c" type="number" step="0.5" value="'+C.cap+'"'+(ed?'':' disabled')+'></label><label class="fld">Target loss ratio %<input id="s-l" type="number" step="1" value="'+C.lrT+'"'+(ed?'':' disabled')+'></label></div>'+
  (ed?'<div class="row"><button class="btn pri" data-a="savecfg">Save settings</button><span class="msg" id="cfgmsg"></span></div>':'')+
  '<h3 style="margin-top:18px">Your profile</h3><p class="sub">Your name is stamped on everything you prepare, edit or decide.</p><div class="row" style="margin-top:8px"><button class="btn" data-a="profile">Edit my profile</button></div></div>'+
  sbCard()+
  '<div class="card"><h3>Branding and data</h3><p class="sub">The Nationwide logo is served from the brand folder of the app. To change it, replace public/brand/logo.png and public/brand/mark.png in the GitHub repo.</p><div class="row" style="margin:12px 0">'+
  (ed&&assetsApi?'<label class="btn">Upload logo<input id="logo" type="file" accept="image/png,image/svg+xml,image/webp,image/jpeg" hidden></label>'+(C.logo?'<button class="btn" data-a="nologo">Remove logo</button>':''):'<span class="sub">Logo files live in the repo under public/brand.</span>')+'</div>'+
  (isAdmin()&&[...S.rn.values()].filter(r=>r.sample).length<16?'<h3 style="margin-top:18px">Sample data</h3><p class="sub">Load 16 sample corporate renewals, decisions and officers to explore the desk. Remove them any time.</p><div class="row" style="margin-top:8px"><button class="btn" data-a="loadsample">Load sample data</button></div>':'')+(hasSample&&isAdmin()?'<h3 style="margin-top:18px">Sample data</h3><p class="sub">Renewals and officers marked sample were added so the dashboard has something to show. Remove them before you go live.</p><div class="row" style="margin-top:8px"><button class="btn dng" data-a="rmsample">Remove sample data</button></div>':'')+'</div></div>';
}

/* ---------- drawer ---------- */
const curRec=()=>S.open==="new"?S.draft:S.rn.get(S.open);
function editable(r){if(!canWrite())return false;if(S.open==="new")return true;const st=eff(r);return st==="draft"||st==="returned"||st==="rejected"||st==="submitted"}
function planPanel(k,pl,dis){
  const cat=(pl||{}).cat||{};
  return'<div class="pt tw" style="box-shadow:none" id="pp-'+k+'"><table><thead><tr><th>Cover</th><th class="n">Principals</th><th class="n">Share</th><th class="n">Members</th><th class="n">Current rate (GHS)</th><th class="n">Renewal rate (GHS)</th><th class="n">Loss ratio %</th><th class="n">Vs plan</th><th class="n">Premium</th></tr></thead><tbody>'+
   CATS.map(([c,l],i)=>{const v=cat[c]||{};return'<tr><td><b>'+l+'</b> <span style="color:var(--ink3)">'+(i?'principal + '+i+' dependant'+(i>1?'s':''):'principal only')+'</span></td><td><input id="n-'+k+'-'+c+'" type="number" min="0" step="1" value="'+(v.n||"")+'"'+dis+'></td><td class="n" id="sh-'+k+'-'+c+'">–</td><td class="n" id="mm-'+k+'-'+c+'">–</td><td><input id="c-'+k+'-'+c+'" type="number" min="0" value="'+(v.c||"")+'"'+dis+'></td><td><input id="r-'+k+'-'+c+'" type="number" min="0" value="'+(v.r||"")+'"'+dis+'></td><td><input id="l-'+k+'-'+c+'" type="number" step="0.1" min="0" max="500" value="'+(v.lr!=null?v.lr:"")+'"'+dis+' aria-label="'+k+' '+l+' loss ratio"></td><td class="n" id="ld-'+k+'-'+c+'">–</td><td class="n" id="sb-'+k+'-'+c+'">–</td></tr>'}).join("")+
   '</tbody><tfoot><tr><td>'+PNAME[k]+' total</td><td class="n" id="th-'+k+'"></td><td class="n"></td><td class="n" id="tm-'+k+'"></td><td></td><td></td><td class="n" id="tl-'+k+'"></td><td class="n" id="tla-'+k+'"></td><td class="n" id="tp-'+k+'"></td></tr></tfoot></table>'+
   '<div class="row" style="padding:12px 12px 14px;border-top:1px solid var(--line)"><label class="fld" style="width:150px">'+k+' loss ratio %<input id="lr-'+k+'" type="number" step="0.1" min="0" max="500" value="'+((pl&&pl.lr!=null)?pl.lr:"")+'"'+dis+'></label><label class="fld" style="width:150px">'+k+' discount %<input id="pd-'+k+'" type="number" step="0.5" min="0" max="40" value="'+((pl&&pl.disc!=null)?pl.disc:"")+'"'+dis+'></label><div class="row" style="flex:1;min-width:200px;gap:20px"><span>Current premium <b id="tc-'+k+'"></b></span><span>Renewal change <b id="ta-'+k+'"></b></span><span>New premium <b id="tn-'+k+'"></b></span><span>Discount value <b id="tv-'+k+'"></b></span></div>'+(dis?'':'<button class="btn sm" data-a="lrcats" data-v="'+k+'">Plan loss ratio from cover types</button><button class="btn sm" data-a="fillr" data-v="'+k+'">Fill rates from principal</button>')+'</div></div>';
}
function drawerHTML(r){
  const isN=S.open==="new",isC=r.kind==="corp",ed=editable(r),x=isN?null:enrich(r,""),st=isN?"draft":eff(r),dis=ed?"":" disabled",d=x&&x.dec;
  const officers=[...S.of.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name));
  const plan=isC?'<div id="prules"></div><div class="ptabs" role="tablist">'+PLANS.map(([k])=>'<button class="ptab" role="tab" data-a="ptab" data-v="'+k+'" aria-selected="'+(S.pt===k)+'" id="tab-'+k+'"><span><i style="background:'+PCOL[k]+'"></i>'+k+'</span><small id="tabs-'+k+'">–</small></button>').join("")+'</div>'+PLANS.map(([k])=>'<div id="pnl-'+k+'"'+(S.pt===k?'':' hidden')+'>'+planPanel(k,(r.plans||{})[k],dis)+'</div>').join("")
    :'<div class="fg"><label class="fld">Plan<select id="plan"'+dis+'>'+PLANS.map(p=>'<option value="'+p[0]+'"'+(r.plan===p[0]?' selected':'')+'>'+p[1]+' ('+p[0]+')</option>').join("")+'</select></label><label class="fld">Old premium (GHS)<input id="prem" type="number" min="0" value="'+(r.prem||"")+'"'+dis+'></label><label class="fld">Discount %<input id="disc" type="number" step="0.5" min="0" max="40" value="'+(r.disc==null?"":r.disc)+'"'+dis+'></label></div>';
  const chipOf=k=>'<button type="button" class="rchip" data-a="rchip" data-v="'+k+'" aria-pressed="'+((r.rf||[]).includes(k))+'"'+dis+'>'+RNAME[k]+'</button>';
  const chips=RGROUPS.map(g=>'<div class="rgrp"><small>'+g[0]+'</small><div>'+g[1].map(chipOf).join("")+'</div></div>').join("");
  const notes=REASONS.map(([k,l])=>'<div class="rn" id="rnw-'+k+'"'+((r.rf||[]).includes(k)?'':' hidden')+'><div class="rnh"><label class="fld">'+l+': what does the evidence show?<textarea id="rn-'+k+'" rows="2" placeholder="'+esc(HINTS[k]||"Numbers, dates, source. Keep it factual.")+'"'+dis+'>'+esc((r.rn||{})[k]||"")+'</textarea></label><label class="fld">Share of the discount (pts)<input id="rc-'+k+'" type="number" step="0.1" min="0" max="40" value="'+(((r.rc||{})[k]!=null&&(r.rc||{})[k]!==0)?r.rc[k]:"")+'"'+dis+'></label></div></div>').join("");
  const lg=(r.log||[]).slice().reverse(),nts=(r.notes||[]).slice().reverse();
  const dec=(!isN&&canDecide()&&(st==="submitted"||st==="escalated"||st==="approved"))?decisionHTML(r,st,x):"";
  return'<div class="dh"><div style="min-width:0"><div class="row" style="gap:8px"><span class="mono">'+(isN?'NEW':esc(r.ref))+'</span>'+pill(st)+(r.sample?'<span class="pill" style="--c:var(--ink3)">Sample</span>':'')+'</div><h2>'+esc(isN?(r.prev?"Renew "+r.name:isC?"New corporate renewal":"New individual renewal"):r.name)+'</h2><p class="sub" id="dsub"></p></div><button class="x" data-a="close" aria-label="Close">×</button></div>'+
  '<div class="db">'+peopleHTML(r,x,isN)+(isN?'':wfCard(r))+
  (!ed&&!isN?'<div class="banner">'+(st==="approved"?'<span><b>Approved.</b> This discount is locked. An approver can reopen it.</span>':st==="escalated"?'<span><b>With the Chief Actuarial Officer.</b> Editing is paused until a decision is made.</span>':'<span><b>Read only.</b> You need Contributor access to edit.</span>')+'</div>':'')+
  (d?'<div class="banner"><span><b>'+esc(nameOf(d.by))+'</b> ('+esc(ROLE[d.role]||"")+') '+({approved:"approved this",rejected:"rejected this",returned:"returned this for rework",escalated:"sought CAO advice"}[d.state])+' · '+ago(d.at)+(d.note?'<br>“'+esc(d.note)+'”':'')+'</span></div>':'')+
  (ed?'<div class="card ready" id="ready"></div>':'')+
  '<div class="card"><h3>Policy</h3><div class="fg" style="margin-top:10px"><label class="fld">'+(isC?'Company name':'Member name')+'<input id="nm" value="'+esc(r.name||"")+'"'+dis+'></label><label class="fld">'+(isC?'Company ID':'Membership no.')+'<input id="ref" value="'+esc(r.ref||"")+'"'+(ed&&isN?'':' disabled')+'></label>'+(isC?'<label class="fld">Sector<input id="sec" value="'+esc(r.sector||"")+'"'+dis+'></label>':'')+'<label class="fld">Renewal period starts<input id="st" type="date" value="'+esc(r.start||"")+'"'+dis+'></label><label class="fld">Officer in charge<select id="own"'+dis+'>'+officers.map(([id,o])=>'<option value="'+esc(id)+'"'+((r.by||S.me.id)===id?' selected':'')+'>'+esc(o.name)+' · '+esc(o.title||ROLE[o.role])+'</option>').join("")+(S.me.id&&!S.of.has(S.me.id)?'<option value="'+esc(S.me.id)+'" selected>Me</option>':'')+'</select></label></div><p class="sub" id="per" style="margin-top:8px"></p></div>'+
  '<div class="card"><h3>Peer benchmark</h3><div id="peer"></div></div><div class="card"><h3>Discount guide</h3><p class="sub">A starting point taken from each plan loss ratio. It updates as you type.</p><div id="gd"></div></div>'+
  '<div class="card"><h3>Client discount request</h3><p class="sub">Record when the client asked for a discount, so the final rate can be compared with what they requested.</p><div class="fg" style="margin-top:10px"><label class="fld">Discount requested (%)<input id="rq" type="number" step="0.5" min="0" max="100" value="'+(r.rq==null?"":r.rq)+'"'+dis+'></label><label class="fld">Requested by<input id="rqb" value="'+esc(r.rqb||"")+'" placeholder="e.g. client HR manager, broker"'+dis+'></label><label class="fld">Date received<input id="rqd" type="date" value="'+esc(r.rqd||"")+'"'+dis+'></label></div><div class="fg" style="margin-top:10px"><label class="fld">Client contact name<input id="cn" value="'+esc(r.cn||"")+'"'+dis+'></label><label class="fld">Client contact email<input id="ce" type="email" value="'+esc(r.ce||"")+'" placeholder="hr@company.com"'+dis+'></label></div><label class="fld" style="margin-top:10px">What the client said<textarea id="rqn" rows="2" placeholder="Their reasons, competing quotes, claims history they cite."'+dis+'>'+esc(r.rqn||"")+'</textarea></label><p class="sub" id="rqc" style="margin-top:8px"></p></div>'+
  '<div class="card"><h3>'+(isC?'Plans, members and premium':'Plan and premium')+'</h3><p class="sub">'+(isC?'Each plan has principals and up to five dependants, written P, P+1D to P+5D. Enter the number of principals in each cover type and the renewal premium per household, the annual premium before any discount.':'Renewal premium before discount.')+'</p>'+plan+'</div>'+
  '<div class="card"><h3>Discount</h3><p class="sub">The discount is taken off the renewal premium. What is left is the new premium the client pays for the policy period.</p><div class="price" style="margin-top:12px"><div>'+(isC?'<div class="row" style="align-items:flex-end"><label class="fld" style="width:150px">Same rate for all plans %<input id="allr" type="number" step="0.5" min="0" max="40"'+dis+'></label>'+(dis?'':'<button class="btn sm" data-a="applyall">Apply to all plans</button>')+'</div>':'')+'<div class="row" style="margin-top:12px" id="flags"></div><p class="sub" id="bench" style="margin-top:10px"></p></div>'+
  '<div><div class="pr"><span>Current premium (existing cover)</span><b id="pv-exp"></b></div><div class="pr"><span>Change at renewal</span><b id="pv-adj"></b></div><div class="pr"><span>Renewal premium</span><b id="pv-cur"></b></div><div class="pr"><span>Discount value</span><b id="pv-dv"></b></div><div class="pr big"><span>New premium</span><b id="pv-new"></b></div><div class="pr"><span>Effective discount</span><b id="pv-eff"></b></div><div class="pr"><span>New premium vs current</span><b id="pv-net"></b></div><div class="pr"><span>'+(isC?'Company loss ratio':'Loss ratio')+'</span><b id="pv-lr"></b></div><div class="pr"><span>Members</span><b id="pv-mem"></b></div></div></div></div>'+
  (isN&&r.prev&&S.rnAll.get(r.prev)?'<div class="card"><h3>Compared with last year</h3><div id="cmp"></div></div>':'')+
  '<div class="card"><h3>Rationale</h3><p class="sub">A discount usually has several causes. Select every factor behind it, back each with evidence, and give each its share of the rate in percentage points. The shares add up to the discount.</p><div class="rchips">'+chips+'</div>'+notes+'<div class="build" id="build"></div>'+'<label class="fld" style="margin-top:12px">Overall comments<textarea id="rt" rows="3" placeholder="How the factors add up to this rate, and what you considered but did not use."'+dis+'>'+esc(r.rt||"")+'</textarea></label></div>'+
  (ed?'<div class="row"><button class="btn" data-a="save">Save draft</button><button class="btn pri" data-a="submit">Submit for approval</button>'+(!isN&&(S.me.canEdit||(r.by===S.me.id&&(st==="draft"||st==="returned")))?'<button class="btn dng" data-a="del">Delete</button>':'')+'<span class="msg" id="fmsg"></span></div>':'')+
  (!isN?mailCard(r.id)+'<div class="card"><h3>Tools</h3><div class="row" style="margin-top:10px">'+(canWrite()?'<button class="btn" data-a="renewnext">Renew for next year</button>':'')+'<button class="btn" data-a="email">Email…</button><button class="btn" data-a="memo">Copy approval memo</button>'+(r.kind==="corp"?'<button class="btn" data-a="report">Renewal report</button>':'')+'<button class="btn" data-a="print">Print or save as PDF</button></div>'+(r.prev&&S.rnAll.get(r.prev)?'<div id="cmp"></div>':'')+'</div>':'')+
  dec+
  (!isN?'<div class="card"><h3>Discussion</h3>'+(canWrite()?'<div class="row" style="margin:10px 0;flex-wrap:nowrap"><input id="nt" placeholder="Add a note for the team" maxlength="600" style="flex:1;min-width:0;background:var(--surface2);border:1px solid var(--line);border-radius:9px;padding:8px 10px"><button class="btn sm" data-a="note">Post</button></div>':'')+'<div class="tl">'+(nts.length?nts.map(n=>'<div>'+avatar(n.by,"sm")+'<span><b>'+esc(nameOf(n.by))+'</b> <small>'+ago(n.at)+'</small><br>'+esc(n.text)+'</span></div>').join(""):'<small>No notes yet.</small>')+'</div></div>'+
   '<div class="card"><h3>History</h3><div class="tl" style="margin-top:10px">'+lg.map(l=>'<div>'+avatar(l.by,"sm")+'<span><b>'+esc(l.act)+'</b> · '+esc(nameOf(l.by))+(l.d?'<br><span style="color:var(--ink2)">'+esc(l.d)+'</span>':'')+'<br><small>'+ago(l.at)+'</small></span></div>').join("")+'</div></div>':'')+'</div>';
}
function decisionHTML(r,st,x){
  const C=cfg(),p=prof(),cao=p.role==="cao",needs=x.s.top>C.headMax;
  if(st==="approved")return'<div class="card"><h3>Approver actions</h3><label class="fld" style="margin-top:8px">Reason for reopening<textarea id="dnote"></textarea></label><div class="row" style="margin-top:8px"><button class="btn" data-a="dec" data-v="returned">Reopen for rework</button></div><div class="msg" id="dmsg"></div></div>';
  if(st==="escalated"&&!cao)return'<div class="card"><h3>Approver actions</h3><p class="sub">This discount is with the Chief Actuarial Officer.</p></div>';
  return'<div class="card"><h3>Approver actions</h3><p class="sub">'+(cao?'You approve plan rates of any size.':'You approve plan rates up to '+C.headMax+'%. Seek the CAO\'s advice on anything you want a second view on.')+'</p><label class="fld" style="margin-top:10px">Decision note<textarea id="dnote" placeholder="Required to return, reject or seek advice"></textarea></label><div class="row" style="margin-top:10px">'+
   ((cao||!needs)?'<button class="btn pri" data-a="dec" data-v="approved">Approve</button>':'')+(!cao?'<button class="btn'+(needs?' pri':'')+'" data-a="dec" data-v="escalated">Seek CAO advice</button>':'')+
   '<button class="btn" data-a="dec" data-v="returned">Return for rework</button><button class="btn dng" data-a="dec" data-v="rejected">Reject</button></div><div class="msg" id="dmsg"></div></div>';
}
function readForm(){
  const r=curRec(),isC=r.kind==="corp",f={kind:r.kind,name:$("#nm").value.trim(),ref:$("#ref").value.trim(),start:$("#st").value,by:$("#own").value,rt:$("#rt").value.trim()};
  f.rq=$("#rq").value===""?null:num($("#rq").value);f.rqb=$("#rqb").value.trim();f.rqd=$("#rqd").value;f.rqn=$("#rqn").value.trim();f.cn=$("#cn").value.trim();f.ce=$("#ce").value.trim().toLowerCase();f.rf=$$(".rchip").filter(b=>b.getAttribute("aria-pressed")==="true").map(b=>b.dataset.v);f.rn={};f.rf.forEach(k=>f.rn[k]=$("#rn-"+k).value.trim());f.rc={};f.rf.forEach(k=>{const v=$("#rc-"+k).value;f.rc[k]=v===""?0:num(v)});
  if(isC){f.sector=$("#sec").value.trim();f.plans={};PLANS.forEach(([k])=>{const cat={};CATS.forEach(([c])=>{const n=num($("#n-"+k+"-"+c).value),rr=num($("#r-"+k+"-"+c).value),cc=num($("#c-"+k+"-"+c).value),le=$("#l-"+k+"-"+c),lv=le&&le.value!==""?num(le.value):null;if(n||rr||cc||lv!=null){cat[c]={n,r:rr,c:cc};if(lv!=null)cat[c].lr=lv}});if(Object.keys(cat).length)f.plans[k]={disc:num($("#pd-"+k).value),lr:$("#lr-"+k).value===""?null:num($("#lr-"+k).value),cat}})}
  else{f.plan=$("#plan").value;f.prem=num($("#prem").value);f.disc=$("#disc").value===""?null:num($("#disc").value)}
  return f;
}
/* ---------- premium rules and renewal report ---------- */
function premIssues(plans){
  const list=[],bad=new Set(),add=(m,ids)=>{list.push(m);ids.forEach(i=>bad.add(i))};
  const val=(k,c,f)=>{const v=((((plans||{})[k]||{}).cat)||{})[c];return v?num(v[f]):0};
  PLANS.forEach(([k])=>{const prev={c:null,r:null};
    CATS.forEach(([c,l])=>{const cu=val(k,c,"c"),rr=val(k,c,"r");
      if(cu&&rr&&rr<cu)add(PNAME[k]+", "+l+": the renewal premium ("+ghs(rr)+") is lower than the current premium ("+ghs(cu)+"). A premium can be maintained or increased, never reduced.",["r-"+k+"-"+c]);
      [["c",cu,"current"],["r",rr,"renewal"]].forEach(([f,v,w])=>{if(!v)return;const p=prev[f];if(p&&v<=p.v)add(PNAME[k]+", "+l+": the "+w+" premium ("+ghs(v)+") must be higher than "+p.l+" ("+ghs(p.v)+").",[f+"-"+k+"-"+c]);prev[f]={v,l}})})});
  CATS.forEach(([c,l])=>{const last={c:null,r:null};
    PLANS.forEach(([k])=>{[["c","current"],["r","renewal"]].forEach(([f,w])=>{const v=val(k,c,f);if(!v)return;const p=last[f];if(p&&v<=p.v)add(l+": the "+w+" premium for "+PNAME[k]+" ("+ghs(v)+") must be higher than "+PNAME[p.k]+" ("+ghs(p.v)+").",[f+"-"+k+"-"+c]);last[f]={v,k}})})});
  return{list,bad:[...bad]};
}
function schedule(r){
  const out=[];
  PLANS.forEach(([k,nm])=>{const pl=(r.plans||{})[k];if(!pl)return;const d=num(pl.disc);
    CATS.forEach(([c,l],i)=>{const v=(pl.cat||{})[c];if(!v)return;const n=num(v.n),cu=num(v.c),rr=num(v.r);if(!n&&!cu&&!rr)return;
      out.push({k,nm,c,l,n,lr:v.lr==null||v.lr===""?null:num(v.lr),plr:pl.lr==null||pl.lr===""?null:num(pl.lr),mem:n*(1+i),cu,rr,ch:cu&&rr?(rr/cu-1)*100:null,d,nw:rr*(1-d/100),tc:n*cu,tr:n*rr,tn:n*rr*(1-d/100)})})});
  return out;
}
const chgTxt=v=>v==null||!isFinite(v)?"–":(v>=0?"+":"")+v.toFixed(1)+"%";
function structText(r,withNew){
  const rows=schedule(r),L=[];
  PLANS.forEach(([k,nm])=>{const pr=rows.filter(z=>z.k===k);if(!pr.length)return;const d=pr[0].d;
    L.push(nm+" ("+k+")"+(withNew?" - discount "+pc(d,d%1?1:0):""));
    pr.forEach(z=>L.push("  "+z.l+": "+(withNew?ghs(z.nw)+" per household (renewal premium "+ghs(z.rr)+(z.d?" less "+pc(z.d,z.d%1?1:0):"")+")":ghs(z.rr)+" per household")+" x "+z.n.toLocaleString()+" = "+ghs(withNew?z.tn:z.tr)))});
  return L.join("\n");
}
function reportHTML(r){
  const x=enrich(r,""),s=x.s,rows=schedule(r),per=fd(r.start)+" to "+fd(endOf(r.start)),pi=premIssues(r.plans),me=prof(),d=x.dec;
  const meta=(l,v)=>'<div><small>'+l+'</small><b>'+v+'</b></div>',kp=(l,v,n)=>'<div class="rp-kpi"><small>'+l+'</small><b>'+v+'</b>'+(n?'<em>'+n+'</em>':'')+'</div>';
  const g=n=>n?Math.round(n).toLocaleString("en-GH"):"–";
  let h='<div class="rp-head"><img src="/brand/logo.png" alt="Nationwide Medical Insurance"><div><h1>Renewal premium report</h1><p>'+esc(r.name)+' · '+esc(r.ref)+'</p></div></div>';
  h+='<div class="rp-meta">'+meta("Company",esc(r.name))+meta("Company ID",esc(r.ref))+meta("Sector",esc(r.sector||"–"))+meta("Current policy ends",fd(iso(D(r.start)-864e5)))+meta("Renewal period",per)+meta("Prepared by",esc(nameOf(r.by)))+meta("Assigned officer",r.asg&&r.asg.to?esc(nameOf(r.asg.to)):"–")+meta("Status",STAT[x.st])+'</div>';
  h+='<div class="rp-kpis">'+kp("Members",s.mem.toLocaleString())+kp("Current premium",s.adj==null?"Not entered":ghs(s.exp))+kp("Renewal premium",ghs(s.cur),s.adj==null?"":chgTxt(s.adj)+" on current")+kp("Discount",pc(s.disc),ghs(s.dv))+kp("New premium",ghs(s.newp),"payable for "+per)+'</div>';
  h+=pi.list.length?'<div class="rp-rule bad"><b>Premium rules not met</b><ul>'+pi.list.slice(0,12).map(m=>'<li>'+esc(m)+'</li>').join("")+'</ul>'+(pi.list.length>12?'<p>and '+(pi.list.length-12)+' more.</p>':'')+'</div>':'<div class="rp-rule ok"><b>Premium rules met.</b> No premium is lower than the current premium, premiums rise from P to P+5D within each plan, and rise from Essential to Executive to Premier to Premier Plus for every cover type.</div>';
  h+='<h2 class="rp-h">Premium by plan and cover type</h2><p class="rp-note">All amounts are in Ghana cedis (GHS). Premiums are per household (one principal and their dependants) for the policy period. The discount is applied to the renewal premium to give the new premium.</p>';
  s.ps.forEach(u=>{const pr=rows.filter(z=>z.k===u.k);
    h+='<section class="rp-plan"><h3><i style="background:'+PCOL[u.k]+'"></i>'+PNAME[u.k]+' ('+u.k+') <span>'+u.mem.toLocaleString()+' members · '+(u.lr==null?'loss ratio not entered':'loss ratio '+pc(u.lr))+' · discount '+pc(u.disc)+'</span></h3><table class="rp-t"><thead><tr><th>Cover type</th><th>Households</th><th>Members</th><th>Loss ratio</th><th>Current premium</th><th>Renewal premium</th><th>Change</th><th>New premium</th><th>Current total</th><th>Renewal total</th><th>New total</th></tr></thead><tbody>'+
     pr.map(z=>'<tr><td><b>'+z.l+'</b></td><td>'+z.n.toLocaleString()+'</td><td>'+z.mem.toLocaleString()+'</td><td>'+(z.lr==null?'–':pc(z.lr))+'</td><td>'+g(z.cu)+'</td><td>'+g(z.rr)+'</td><td>'+chgTxt(z.ch)+'</td><td><b>'+g(z.nw)+'</b></td><td>'+g(z.tc)+'</td><td>'+g(z.tr)+'</td><td><b>'+g(z.tn)+'</b></td></tr>').join("")+
     '</tbody><tfoot><tr><td>Plan total</td><td>'+u.hh.toLocaleString()+'</td><td>'+u.mem.toLocaleString()+'</td><td>'+(u.lr==null?'–':pc(u.lr))+'</td><td></td><td></td><td>'+(u.miss||!u.cp?"–":chgTxt((u.p/u.cp-1)*100))+'</td><td></td><td>'+(u.miss?"–":g(u.cp))+'</td><td>'+g(u.p)+'</td><td>'+g(u.newp)+'</td></tr></tfoot></table></section>'});
  h+='<h2 class="rp-h">Company summary</h2><table class="rp-t"><thead><tr><th>Plan</th><th>Members</th><th>Current total</th><th>Renewal total</th><th>Change</th><th>Discount</th><th>Discount value</th><th>New total</th></tr></thead><tbody>'+
   s.ps.map(u=>'<tr><td><b>'+PNAME[u.k]+' ('+u.k+')</b></td><td>'+u.mem.toLocaleString()+'</td><td>'+(u.miss?"–":g(u.cp))+'</td><td>'+g(u.p)+'</td><td>'+(u.miss||!u.cp?"–":chgTxt((u.p/u.cp-1)*100))+'</td><td>'+pc(u.disc)+'</td><td>'+g(u.dv)+'</td><td><b>'+g(u.newp)+'</b></td></tr>').join("")+
   '</tbody><tfoot><tr><td>Company total</td><td>'+s.mem.toLocaleString()+'</td><td>'+(s.adj==null?"–":g(s.exp))+'</td><td>'+g(s.cur)+'</td><td>'+(s.adj==null?"–":chgTxt(s.adj))+'</td><td>'+pc(s.disc)+'</td><td>'+g(s.dv)+'</td><td>'+g(s.newp)+'</td></tr></tfoot></table>';
  if(r.rq!=null)h+='<p class="rp-note"><b>Client request:</b> '+pc(r.rq)+(r.rqb?' from '+esc(r.rqb):'')+(r.rqd?' on '+fd(r.rqd):'')+'. Granted: '+pc(s.disc)+'.</p>';
  if((r.rf||[]).length)h+='<h2 class="rp-h">Why the discount was granted</h2><ul class="rp-why">'+(r.rf||[]).map(k=>'<li><b>'+esc(RNAME[k])+' ('+((r.rc||{})[k]||0)+' pts):</b> '+esc((r.rn||{})[k]||"")+'</li>').join("")+'</ul>'+(r.rt?'<p class="rp-note"><b>Comments:</b> '+esc(r.rt)+'</p>':'');
  h+='<div class="rp-sign"><div><small>Prepared by</small><b>'+esc(nameOf(r.by))+'</b></div><div><small>'+(d?(({approved:"Approved",rejected:"Rejected",returned:"Returned",escalated:"CAO advice sought"})[d.state]||"Decision")+' by':'Decision')+'</small><b>'+(d?esc(nameOf(d.by))+' ('+esc(ROLE[d.role]||"")+') · '+fd(String(d.at).slice(0,10)):'Pending')+'</b></div><div><small>Generated</small><b>'+fd(today())+(me?' by '+esc(me.name):'')+'</b></div></div>';
  return h;
}
function reportText(r){
  const x=enrich(r,""),s=x.s,per=fd(r.start)+" to "+fd(endOf(r.start)),pi=premIssues(r.plans),L=[];
  L.push("RENEWAL PREMIUM REPORT","Nationwide Medical Insurance","","Company: "+r.name+" ("+r.ref+")","Current policy ends: "+fd(iso(D(r.start)-864e5)),"Renewal period: "+per,"Prepared by: "+nameOf(r.by),"");
  PLANS.forEach(([k,nm])=>{const pr=schedule(r).filter(z=>z.k===k);if(!pr.length)return;const u=s.ps.find(p=>p.k===k);
    L.push(nm.toUpperCase()+" ("+k+") - discount "+pc(pr[0].d)+(u&&u.lr!=null?" - loss ratio "+pc(u.lr):""));
    pr.forEach(z=>L.push("  "+z.l+" | "+z.n.toLocaleString()+" households | loss ratio "+(z.lr==null?"-":pc(z.lr))+" (plan "+(z.plr==null?"-":pc(z.plr))+") | current "+(z.cu?ghs(z.cu):"-")+" | renewal "+ghs(z.rr)+" ("+chgTxt(z.ch)+") | new "+ghs(z.nw)+" | new total "+ghs(z.tn)));
    if(u)L.push("  Plan total: renewal "+ghs(u.p)+" | new "+ghs(u.newp),"")});
  L.push("COMPANY TOTAL","  Current premium: "+(s.adj==null?"not entered":ghs(s.exp)),"  Renewal premium: "+ghs(s.cur)+(s.adj==null?"":" ("+chgTxt(s.adj)+")"),"  Discount: "+pc(s.disc)+" ("+ghs(s.dv)+")","  New premium: "+ghs(s.newp),"",pi.list.length?"PREMIUM RULES NOT MET:\n  "+pi.list.join("\n  "):"Premium rules met.");
  return L.join("\n");
}
const SCHED_H=["Company","Company ID","Renewal start","Renewal end","Plan","Cover type","Households","Members","Loss ratio %","Plan loss ratio %","Current premium per household","Renewal premium per household","Change at renewal %","Discount %","New premium per household","Current total","Renewal total","New total","Status"];
function schedRows(r,st){return schedule(r).map(z=>[r.name,r.ref,r.start,endOf(r.start),z.nm+" ("+z.k+")",z.l,z.n,z.mem,z.lr==null?"":z.lr,z.plr==null?"":z.plr,z.cu||"",z.rr,z.ch==null?"":z.ch.toFixed(1),z.d,Math.round(z.nw*100)/100,Math.round(z.tc),Math.round(z.tr),Math.round(z.tn),st||""])}
function saveSchedule(rows,name){
  const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"',out=[SCHED_H.map(q).join(",")].concat(rows.map(a=>a.map(q).join(",")));
  if(!dlApi)return toast("Download isn't available here.");
  dlApi.save({filename:name+".csv",data:"\ufeff"+out.join("\r\n")}).then(()=>toast("Saved")).catch(e=>{if(e&&e.code!=="declined")toast("Could not save the file")});
}
function scheduleCSV(ids){
  const all=allRows("").filter(x=>x.r.kind==="corp"&&(!ids||ids.has(x.r.id)));
  if(!all.length)return toast("Nothing to export.");
  saveSchedule(all.flatMap(x=>schedRows(x.r,STAT[x.st])),"premium-schedule-"+today());
}
function reportOpen(id){
  id=id||S.open;const r=S.rn.get(id)||S.rnAll.get(id);if(!r||r.kind!=="corp")return;
  let el=$("#rpt");if(!el){el=document.createElement("div");el.id="rpt";document.body.appendChild(el)}
  S.rpt=r.id;
  el.innerHTML='<div class="rp-bar"><b>Renewal report</b><span class="row"><button class="btn pri" data-a="rptprint">Print or save as PDF</button><button class="btn" data-a="rptcsv">Download CSV</button><button class="btn" data-a="rptcopy">Copy as text</button><button class="btn" data-a="rptclose">Close</button></span></div><article class="rp-sheet">'+reportHTML(r)+'</article>';
  el.hidden=false;document.body.classList.add("rpting");
}
function reportClose(){const el=$("#rpt");if(el){el.hidden=true;el.innerHTML=""}document.body.classList.remove("rpting");S.rpt=null}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.rpt)reportClose()});
async function reportCopy(){const r=S.rn.get(S.rpt)||S.rnAll.get(S.rpt);if(!r)return;try{await navigator.clipboard.writeText(reportText(r));toast("Report copied")}catch(e){toast("Copy is blocked here. Use Print or Download CSV.")}}
window.__nmi=Object.assign(window.__nmi||{},{premIssues,structText,reportText,schedule});
function rulesCard(plans){
  const pi=premIssues(plans),has=PLANS.some(([k])=>Object.values((((plans||{})[k]||{}).cat)||{}).some(v=>num(v.r)||num(v.c)));
  const base='Renewal premiums are maintained or increased, never reduced. Within each plan the premium rises from P to P+5D, and for each cover type it rises from Essential to Executive to Premier to Premier Plus.';
  if(!has)return'<div class="prules"><b>Premium rules</b><p>'+base+'</p></div>';
  if(!pi.list.length)return'<div class="prules ok"><b>Premium rules met</b><p>'+base+'</p></div>';
  return'<div class="prules bad"><b>'+pi.list.length+(pi.list.length===1?' premium needs':' premiums need')+' attention</b><ul>'+pi.list.slice(0,6).map(m=>'<li>'+esc(m)+'</li>').join("")+'</ul>'+(pi.list.length>6?'<p>and '+(pi.list.length-6)+' more.</p>':'')+'</div>';
}
/* ---------- pipeline board, waterfall, heatmap, peer benchmark ---------- */
const mny=n=>Math.abs(n)>=1e6?"GHS "+(n/1e6).toFixed(2)+"M":Math.abs(n)>=1e4?"GHS "+(n/1e3).toFixed(0)+"k":ghs(n);
const PIPE=[["draft","Draft"],["submitted","With Actuarial Head"],["escalated","With CAO"],["returned","Returned"],["approved","Approved"],["rejected","Rejected"]];
function pipeCard(x){
  const r=x.r,s=x.s,open=x.st!=="approved"&&x.st!=="rejected",dd=x.days;
  const when=open&&dd!=null?(dd>=0?"Starts in "+dd+(dd===1?" day":" days"):"Started "+(-dd)+(dd===-1?" day":" days")+" ago"):fd(r.start);
  const urgent=open&&dd!=null&&dd>=0&&dd<=14;
  return'<button class="kbcard'+(urgent?' hot':'')+'" data-open="'+esc(r.id)+'"><span class="row sp"><b>'+esc(r.name)+'</b><span class="mono">'+esc(r.ref)+'</span></span>'+
   '<span class="pcm">'+when+(r.sector?' · '+esc(r.sector):'')+'</span>'+
   '<span class="pcv"><strong>'+mny(s.newp)+'</strong><em>'+pc(s.disc)+' off'+(r.rq!=null&&open?' · asked '+pc(r.rq):'')+'</em></span>'+
   '<span class="row pcf">'+s.use.map(planChip).join("")+'</span>'+
   '<span class="pco"><i>'+esc((nameOf(r.by)||"?").split(" ").map(w=>w[0]).join("").slice(0,2))+'</i>'+esc(nameOf(r.by))+(r.asg&&r.asg.to&&r.asg.to!==r.by?' · assigned to '+esc(nameOf(r.asg.to)):'')+'</span></button>';
}
function pipeHTML(){
  const rows=view({seg:"corp"});if(!S.rn.size)return emptyHTML();
  const by={};PIPE.forEach(p=>by[p[0]]=[]);rows.forEach(x=>{(by[x.st]||(by[x.st]=[])).push(x)});
  const openN=rows.filter(x=>x.st!=="approved"&&x.st!=="rejected"),val=openN.reduce((a,x)=>a+x.s.newp,0);
  return'<div class="ttl"><div><h1>Renewal pipeline</h1><p>Every corporate renewal by stage, soonest first. Click a card to open it.</p></div><div class="row"><button class="btn pri" data-a="new" data-v="corp"'+(canWrite()?'':' disabled')+'>+ New corporate renewal</button></div></div>'+
   '<div id="fslot"></div><div class="pipe-sum"><div><small>In progress</small><b>'+openN.length+'</b></div><div><small>New premium in progress</small><b>'+mny(val)+'</b></div><div><small>Starting within 14 days</small><b>'+openN.filter(x=>x.days!=null&&x.days>=0&&x.days<=14).length+'</b></div><div><small>Approved</small><b>'+by.approved.length+'</b></div></div>'+
   '<div class="pipe">'+PIPE.map(([k,l])=>{const c=by[k].sort((a,b)=>(a.days==null?1e9:a.days)-(b.days==null?1e9:b.days)),t=c.reduce((a,x)=>a+x.s.newp,0);
    return'<section class="pcol" style="--c:var(--st-'+k+')"><header><b>'+l+'</b><span class="pcn">'+c.length+'</span></header><small class="pct">'+(c.length?mny(t)+' new premium':'Nothing here')+'</small><div class="pcs">'+c.slice(0,25).map(pipeCard).join("")+(c.length>25?'<p class="sub" style="text-align:center">and '+(c.length-25)+' more. Use Corporate to see all.</p>':'')+'</div></section>'}).join("")+'</div>';
}
function chartWaterfall(rows){
  const ok=rows.filter(x=>x.r.kind==="corp"&&x.st!=="rejected"&&x.s.adj!=null);
  if(!ok.length)return'<p class="sub">Enter the current premium on renewals to see how it moves to the new premium.</p>';
  const cur=ok.reduce((a,x)=>a+x.s.exp,0),ren=ok.reduce((a,x)=>a+x.s.cur,0),dv=ok.reduce((a,x)=>a+x.s.dv,0),nw=ren-dv,inc=ren-cur;
  const steps=[["Current premium",0,cur,"#7FA88E"],["Rate increase",cur,ren,"#0A7A3D"],["Renewal premium",0,ren,"#075C2E"],["Discount",nw,ren,"#B42727"],["New premium",0,nw,"#0A7A3D"]];
  const mx=Math.max(ren,cur)*1.08,W=620,H=250,pl=10,pb=44,pt=26,bw=74,gap=(W-pl*2-bw*5)/4,Y=v=>pt+(H-pt-pb)*(1-v/mx);
  const lab=[mny(cur),"+"+mny(inc),mny(ren),"−"+mny(dv),mny(nw)];
  let g='';steps.forEach((s,i)=>{const x=pl+i*(bw+gap),y1=Y(s[2]),y0=Y(s[1]);
    g+='<rect x="'+x+'" y="'+y1+'" width="'+bw+'" height="'+Math.max(2,y0-y1)+'" rx="5" fill="'+s[3]+'"><title>'+s[0]+': '+lab[i]+'</title></rect><text x="'+(x+bw/2)+'" y="'+(y1-7)+'" text-anchor="middle" font-size="12.5" font-weight="800" fill="currentColor">'+lab[i]+'</text><text x="'+(x+bw/2)+'" y="'+(H-22)+'" text-anchor="middle" font-size="11.5" fill="currentColor">'+s[0]+'</text>';
    if(i<4)g+='<line x1="'+(x+bw)+'" x2="'+(x+bw+gap)+'" y1="'+Y(i===0?cur:i===1?ren:i===2?ren:nw)+'" y2="'+Y(i===0?cur:i===1?ren:i===2?ren:nw)+'" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="3 3"/>'});
  return'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Current premium '+mny(cur)+', rate increase '+mny(inc)+', renewal premium '+mny(ren)+', discount '+mny(dv)+', new premium '+mny(nw)+'" style="width:100%;height:auto;color:var(--ink)">'+g+'</svg><p class="sub">'+ok.length+' renewals with a current premium. The rate increase is '+chgTxt(cur?(ren/cur-1)*100:null)+' and the discount gives back '+pc(ren?dv/ren*100:0)+' of the renewal premium.</p>';
}
function chartHeat(rows){
  const corp=rows.filter(x=>x.r.kind==="corp"&&x.st!=="rejected");if(!corp.length)return'<p class="sub">No renewals in view.</p>';
  const sec=x=>(x.r.sector||"").trim()||"Not stated",secs={};
  corp.forEach(x=>{const k=sec(x);(secs[k]||(secs[k]=[])).push(x)});
  const list=Object.entries(secs).map(([k,v])=>[k,v,v.reduce((a,x)=>a+x.s.cur,0)]).sort((a,b)=>b[2]-a[2]).slice(0,8);
  const cell=(xs,pk)=>{let p=0,d=0,n=0;xs.forEach(x=>x.s.ps.forEach(u=>{if(!pk||u.k===pk){p+=u.p;d+=u.dv;n++}}));return{v:p?d/p*100:null,n}};
  const all=[];list.forEach(([,xs])=>PLANS.forEach(([k])=>{const c=cell(xs,k);if(c.v!=null)all.push(c.v)}));const mx=Math.max(...all,1);
  const cols=PLANS.map(p=>p[0]);
  return'<div class="tw"><table class="hm"><thead><tr><th>Sector</th>'+cols.map(k=>'<th class="n">'+k+'</th>').join("")+'<th class="n">All plans</th><th class="n">Renewals</th></tr></thead><tbody>'+list.map(([k,xs])=>'<tr><td><b>'+esc(k)+'</b></td>'+cols.map(pk=>{const c=cell(xs,pk);return c.v==null?'<td class="n na">–</td>':'<td class="n" style="background:rgba(10,122,61,'+(0.08+0.5*c.v/mx).toFixed(2)+')" title="'+esc(k)+' · '+pk+': '+pc(c.v)+' across '+c.n+' plans">'+pc(c.v)+'</td>'}).join("")+(()=>{const c=cell(xs,"");return'<td class="n" style="background:rgba(10,122,61,'+(0.08+0.5*(c.v||0)/mx).toFixed(2)+')"><b>'+pc(c.v||0)+'</b></td>'})()+'<td class="n">'+xs.length+'</td></tr>').join("")+'</tbody></table></div><p class="sub">Premium-weighted discount rate. Darker means a larger discount. Top '+list.length+' sectors by renewal premium.</p>';
}
function peerHTML(r,s,f){
  const sec=((f&&f.sector)||r.sector||"").trim();
  const all=allRows("").filter(x=>x.r.kind==="corp"&&x.r.id!==r.id&&x.st!=="rejected"&&x.s.cur>0);
  let peers=sec?all.filter(x=>(x.r.sector||"").trim().toLowerCase()===sec.toLowerCase()):[],scope="in "+sec;
  if(peers.length<3){peers=all;scope="across the portfolio"}
  if(peers.length<2)return'<p class="sub">There are not enough other renewals yet to compare against.</p>';
  const d=peers.map(x=>x.s.disc).sort((a,b)=>a-b),avg=d.reduce((a,b)=>a+b,0)/d.length,lo=d[0],hi=d[d.length-1],below=d.filter(v=>v<s.disc-0.05).length;
  const mx=Math.max(hi,s.disc,avg,1)*1.1,L=v=>Math.min(100,Math.max(0,v/mx*100)).toFixed(1);
  const diff=s.disc-avg,tone=Math.abs(diff)<=0.5?"in line with":diff>0?"above":"below",col=Math.abs(diff)<=0.5?"var(--st-approved)":diff>0?"var(--warn)":"var(--st-submitted)";
  const ad=peers.filter(x=>x.s.adj!=null).map(x=>x.s.adj),aa=ad.length?ad.reduce((a,b)=>a+b,0)/ad.length:null;
  return'<p style="margin:0 0 10px">This discount of <b>'+pc(s.disc)+'</b> is <b style="color:'+col+'">'+tone+'</b> the average of <b>'+pc(avg)+'</b> for '+peers.length+' other renewals '+esc(scope)+'. It is higher than '+below+' of them.</p>'+
   '<div class="pr-track" role="img" aria-label="Peer discount range '+pc(lo)+' to '+pc(hi)+', average '+pc(avg)+', this renewal '+pc(s.disc)+'"><i class="pr-range" style="left:'+L(lo)+'%;width:'+Math.max(1,L(hi)-L(lo))+'%"></i><i class="pr-avg" style="left:'+L(avg)+'%"></i><b class="pr-me" style="left:'+L(s.disc)+'%"></b></div>'+
   '<div class="row sp pr-lg"><span>'+pc(lo)+' lowest</span><span>peer average '+pc(avg)+'</span><span>'+pc(hi)+' highest</span></div>'+
   (aa!=null&&s.adj!=null?'<p class="sub" style="margin:8px 0 0">Renewal premium change: <b>'+chgTxt(s.adj)+'</b> on current, against <b>'+chgTxt(aa)+'</b> for peers.</p>':'');
}
window.__nmi=Object.assign(window.__nmi||{},{peerHTML});
/* ---------- loss ratio by cover type ---------- */
function catLR(pl){
  let sw=0,sl=0;CATS.forEach(([c])=>{const v=((pl||{}).cat||{})[c];if(!v||v.lr==null||v.lr==="")return;const w=num(v.n)*(num(v.c)||num(v.r))||num(v.n)||1;sw+=w;sl+=w*num(v.lr)});
  return sw?sl/sw:null;
}
function lrText(r){
  const L=[];PLANS.forEach(([k,nm])=>{const pl=(r.plans||{})[k];if(!pl)return;const bits=[];CATS.forEach(([c,l])=>{const v=(pl.cat||{})[c];if(v&&v.lr!=null&&v.lr!=="")bits.push(l+" "+pc(num(v.lr))+" ("+num(v.n).toLocaleString()+" households)")});
    if(bits.length)L.push("  "+nm+" ("+k+", plan "+(pl.lr==null||pl.lr===""?"not entered":pc(num(pl.lr)))+"): "+bits.join("; "))});
  return L.length?L.join("\n"):"  Not entered.";
}
function chartLRCat(rows){
  const corp=rows.filter(x=>x.r.kind==="corp"&&x.st!=="rejected"),T=cfg().lrT;
  const cell=(k,c)=>{let sw=0,sl=0,hh=0;corp.forEach(x=>{const pl=(x.r.plans||{})[k];if(!pl)return;if(c){const v=(pl.cat||{})[c];if(!v||v.lr==null||v.lr==="")return;const w=num(v.n)*(num(v.c)||num(v.r))||num(v.n)||1;sw+=w;sl+=w*num(v.lr);hh+=num(v.n)}else{if(pl.lr==null||pl.lr==="")return;const cp=planCalc(pl).cp||planCalc(pl).p||1;sw+=cp;sl+=cp*num(pl.lr);hh+=planCalc(pl).hh}});return sw?{v:sl/sw,hh}:null};
  const bg=v=>v<=T?"rgba(10,122,61,"+(0.14+0.3*Math.max(0,1-v/T)).toFixed(2)+")":v<=T+10?"rgba(230,174,85,.5)":"rgba(242,131,131,.55)";
  let any=false;
  const body=PLANS.map(([k])=>'<tr><td><b>'+k+'</b></td>'+CATS.map(([c])=>{const z=cell(k,c);if(z)any=true;return z?'<td class="n" style="background:'+bg(z.v)+'" title="'+k+' '+SNAME0[c]+': '+pc(z.v)+' across '+z.hh.toLocaleString()+' households">'+pc(z.v,0)+'</td>':'<td class="n na">–</td>'}).join("")+(()=>{const z=cell(k,"");return z?'<td class="n" style="background:'+bg(z.v)+'"><b>'+pc(z.v,0)+'</b></td>':'<td class="n na">–</td>'})()+'</tr>').join("");
  if(!any)return'<p class="sub">Enter a loss ratio for each cover type on a renewal to see how experience changes with family size.</p>';
  return'<div class="tw"><table class="hm lrh"><thead><tr><th>Plan</th>'+CATS.map(([c,l])=>'<th class="n">'+l+'</th>').join("")+'<th class="n">Plan</th></tr></thead><tbody>'+body+'</tbody></table></div><p class="sub">Premium-weighted loss ratio. Green is at or under the '+pc(T,0)+' target, amber is up to 10 points over, red is more over. The last column is the plan loss ratio.</p>';
}
const SNAME0=Object.fromEntries(CATS);
window.__nmi=Object.assign(window.__nmi||{},{catLR,lrText});
function recalc(){
  const r=curRec();if(!r||!$("#nm"))return;
  const C=cfg(),f=readForm(),tmp={...r,...f},s=sumOf(tmp,"");
  {const g=$("#gd");if(g)g.innerHTML=guideHTML(s,C)}
  {const pe=$("#peer");if(pe)pe.innerHTML=peerHTML(r,s,f)}
  if(r.kind==="corp"){const pi=premIssues(f.plans),pe=$("#prules");if(pe)pe.innerHTML=rulesCard(f.plans);$$(".pt input.bad").forEach(i=>i.classList.remove("bad"));pi.bad.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.add("bad")})}
  if(r.kind==="corp"){PLANS.forEach(([k])=>{const pl=f.plans[k]||{cat:{}},hh=planCalc(pl).hh,pv=$("#lr-"+k).value,plr=pv===""?null:num(pv);
    CATS.forEach(([c,l])=>{const v=(pl.cat||{})[c]||{},sh=$("#sh-"+k+"-"+c),ld=$("#ld-"+k+"-"+c);if(!sh||!ld)return;sh.textContent=hh&&v.n?(v.n/hh*100).toFixed(0)+"%":"–";
      if(v.lr!=null&&plr!=null){const d=v.lr-plr;ld.textContent=(d>=0?"+":"")+d.toFixed(1)+" pts";ld.style.fontWeight=Math.abs(d)>=10?"800":"500";ld.style.color=Math.abs(d)>=10?"var(--warn)":"";ld.title=(v.n&&v.n<10?"Small membership: this figure moves a lot with one large claim. ":"")+l+" runs "+Math.abs(d).toFixed(1)+" points "+(d>=0?"above":"below")+" the plan loss ratio."}else{ld.textContent="–";ld.style.fontWeight="";ld.style.color="";ld.title=""}});
    const w=catLR(pl),tl=$("#tl-"+k),ta=$("#tla-"+k);if(tl)tl.textContent=w==null?"":pc(w);if(ta)ta.textContent=w==null||plr==null?"":(w-plr>=0?"+":"")+(w-plr).toFixed(1)+" pts"});}
  {const q=$("#rqc");if(q)q.innerHTML=f.rq==null?"No request recorded. Leave it blank if the discount was offered without being asked.":"The client asked for <b>"+pc(f.rq)+"</b>. This renewal grants <b>"+pc(s.disc)+"</b> ("+(s.disc>=f.rq?"it meets the request":pc(f.rq-s.disc)+" below the request")+").";}
  if(r.kind==="corp"){
    PLANS.forEach(([k])=>{const pl=f.plans[k]||{cat:{}},c=planCalc(pl),d=num($("#pd-"+k).value);
      CATS.forEach(([cc],i)=>{const n=num($("#n-"+k+"-"+cc).value),rr=num($("#r-"+k+"-"+cc).value);$("#mm-"+k+"-"+cc).textContent=n?(n*(1+i)).toLocaleString():"–";$("#sb-"+k+"-"+cc).textContent=n&&rr?Math.round(n*rr).toLocaleString():"–"});
      $("#th-"+k).textContent=c.hh?c.hh.toLocaleString():"";$("#tm-"+k).textContent=c.mem?c.mem.toLocaleString():"";$("#tp-"+k).textContent=c.p?Math.round(c.p).toLocaleString():"";
      $("#tn-"+k).textContent=c.p?ghs(c.p*(1-d/100)):"–";$("#tv-"+k).textContent=c.p?ghs(c.p*d/100):"–";
      const sg=(a,b)=>b?((a/b-1)*100>=0?"+":"")+((a/b-1)*100).toFixed(1)+"%":"–";$("#tc-"+k).textContent=c.cp&&!c.miss?ghs(c.cp):"–";$("#ta-"+k).textContent=c.cp&&!c.miss&&c.p?sg(c.p,c.cp):"–";const lv=$("#lr-"+k).value;$("#tabs-"+k).textContent=c.p?c.mem.toLocaleString()+" members · LR "+(lv===""?"–":pc(num(lv),0))+" · "+pc(d,d%1?1:0):"No data"});
  }
  {const sp=v=>(v>=0?"+":"")+v.toFixed(1)+"%";$("#pv-exp").textContent=s.adj==null?"Not entered":ghs(s.exp);$("#pv-adj").textContent=s.adj==null?"–":sp(s.adj);$("#pv-net").textContent=s.net==null?"–":sp(s.net)}
  $("#pv-cur").textContent=ghs(s.cur);$("#pv-dv").textContent=ghs(s.dv);$("#pv-new").textContent=ghs(s.newp);$("#pv-eff").textContent=pc(s.disc);$("#pv-mem").textContent=s.mem.toLocaleString();$("#pv-lr").textContent=s.lr==null?"Not entered":pc(s.lr);
  {const rcs=f.rf.reduce((a,k)=>a+(f.rc[k]||0),0),bd=$("#build"),edt=!$("#nm").disabled,gap=rcs-s.disc;
   if(bd)bd.innerHTML=f.rf.length?'<div class="row sp"><span>Factors add up to <b>'+rcs.toFixed(1)+' pts</b> · effective discount <b>'+pc(s.disc)+'</b></span><span class="row">'+(Math.abs(gap)<=0.5?'<span class="pill" style="--c:var(--st-approved)">Matches</span>':'<span class="pill" style="--c:var(--warn)">'+(gap>0?'Over by ':'Short by ')+Math.abs(gap).toFixed(1)+' pts</span>'+(edt?'<button type="button" class="btn sm" data-a="usesum">Set every plan to '+rcs.toFixed(1)+'%</button>':''))+'</span></div>':'<span class="sub">Pick the factors behind this discount, then give each its share of the rate.</span>'}
  {const c=$("#cmp"),pv=r.prev&&S.rnAll.get(r.prev);
   if(c&&pv){const p=sumOf(pv,""),dd=s.disc-p.disc,pr=p.newp?(s.newp/p.newp-1)*100:0,dl=(s.lr!=null&&p.lr!=null)?s.lr-p.lr:null;
    const cell=(l,v,x)=>'<div><small>'+l+'</small><b>'+v+'</b>'+(x?'<br><small class="'+x[0]+'">'+x[1]+'</small>':'')+'</div>';
    c.innerHTML='<p class="sub" style="margin-top:10px">Against <a href="#" data-open="'+esc(pv.id)+'"><b>'+esc(pv.ref)+'</b></a> ('+fd(pv.start)+' to '+fd(endOf(pv.start))+').</p><div class="cmp">'+
     cell("Discount rate",pc(s.disc),["dd"===""?"":(dd>0.05?"up":dd<-0.05?"dn":""),(dd>=0?"+":"")+dd.toFixed(1)+" pts vs "+pc(p.disc)])+
     cell("Loss ratio",s.lr==null?"–":pc(s.lr),dl==null?null:[dl>0.5?"up":dl<-0.5?"dn":"",(dl>=0?"+":"")+dl.toFixed(1)+" pts vs "+pc(p.lr)])+
     cell("Members",s.mem.toLocaleString(),[ "",(s.mem-p.mem>=0?"+":"")+(s.mem-p.mem).toLocaleString()+" vs "+p.mem.toLocaleString()])+
     cell("New premium",ghs(s.newp),["",(pr>=0?"+":"")+pr.toFixed(1)+"% vs "+ghs(p.newp)])+'</div>'}}
  {const rd=$("#ready");if(rd){const used=s.use,rcs=f.rf.reduce((a,k)=>a+(f.rc[k]||0),0);
   const it=[["Company name, ID and renewal date",!!(f.name&&f.ref&&f.start)],["Principals entered for at least one plan",used.length>0],["Current premium on every cover type",used.length>0&&used.every(u=>!u.miss)],["Renewal premium on every cover type",used.length>0&&used.every(u=>u.p>0)],["Loss ratio on every plan",used.length>0&&used.every(u=>u.lr!=null)],["Premiums follow the rules (never lower than current, rising from P to P+5D and from ESS to PRP)",r.kind!=="corp"||premIssues(f.plans).list.length===0],["Discount above zero",s.disc>0],["At least one rationale factor",f.rf.length>0],["Evidence for each factor (10+ characters)",f.rf.length>0&&f.rf.every(k=>(f.rn[k]||"").length>=10)],["Factor shares add up to the discount",f.rf.length>0&&Math.abs(rcs-s.disc)<=0.5],["Comments for the approver",(f.rt||"").length>=10]];
   const n=it.filter(z=>z[1]).length;
   rd.innerHTML='<div class="row sp"><h3 style="margin:0">Ready to submit</h3><b>'+n+' of '+it.length+'</b></div><div class="bar"><i style="width:'+(n/it.length*100)+'%"></i></div><ul>'+it.map(z=>'<li class="'+(z[1]?'ok':'')+'"><b>'+(z[1]?'✓':'○')+'</b><span>'+z[0]+'</span></li>').join("")+'</ul>'}}
  const fl=[];
  fl.push('<span class="pill" style="--c:'+(s.top>C.headMax?'var(--st-escalated)':'var(--st-approved)')+'">'+(s.top>C.headMax?'Highest plan rate '+pc(s.top)+': needs CAO':'Actuarial Head can approve')+'</span>');
  if(s.lr!=null)fl.push('<span class="pill" style="--c:'+(s.lr>C.lrT?'var(--warn)':'var(--st-approved)')+'">'+(s.lr>C.lrT?'Loss ratio '+pc(s.lr)+' is above the '+pc(C.lrT,0)+' target':'Loss ratio within the '+pc(C.lrT,0)+' target')+'</span>');
  if(s.top>C.cap)fl.push('<span class="pill" style="--c:var(--crit)">Above the '+C.cap+'% maximum</span>');
  $("#flags").innerHTML=fl.join("");
  const pe=act(allRows("")).filter(x=>x.st==="approved"&&x.r.id!==r.id&&x.s.cur>0),pcur=sum(pe.map(x=>x.s),"cur"),pdv=sum(pe.map(x=>x.s),"dv");
  $("#bench").innerHTML=pe.length&&s.cur?'Approved discounts so far average <b>'+pc(pcur?pdv/pcur*100:0)+'</b> across '+pe.length+' renewals. This one is <b>'+pc(s.disc)+'</b>.':'';
  if(validDate(f.start)){const dd=daysTo(f.start);$("#per").innerHTML='Renewal policy period <b>'+fd(f.start)+'</b> to <b>'+fd(endOf(f.start))+'</b> (one year) · '+(dd>0?'starts in '+dd+' days':dd===0?'starts today':'started '+(-dd)+' days ago');$("#dsub").textContent=(r.kind==="corp"?"Corporate":"Individual")+" · "+fd(f.start)+" to "+fd(endOf(f.start))}
  else{$("#per").textContent="Enter the date the renewed policy starts. The period always runs for one year.";$("#dsub").textContent=""}
}
function drawDrawer(force){
  const dr=$("#drawer"),sc=$("#scrim");
  if(!S.open){dr.classList.remove("on");if(!document.body.classList.contains("nav-open"))sc.classList.remove("on");dr.setAttribute("aria-hidden","true");return}
  const r=curRec();if(!r){S.open=null;drawDrawer();return}
  const was=dr.classList.contains("on"),focusIn=was&&dr.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  const sig=S.open+"|"+(r.rev||0)+"|"+eff(r)+"|"+((S.dc.get(r.id)||{}).at)+"|"+(r.notes||[]).length+"|"+(r.log||[]).length+"|"+((prof()||{}).role)+"|"+S.of.size;
  if(!force&&was&&dr.dataset.sig===sig)return;
  if(!force&&focusIn)return;
  dr.innerHTML=drawerHTML(r);dr.dataset.sig=sig;dr.classList.add("on");sc.classList.add("on");dr.setAttribute("aria-hidden","false");recalc();
}

/* ---------- actions ---------- */
const nowISO=()=>new Date().toISOString();
async function logWrite(id,entry){const r=S.rnAll.get(id);const log=[...(r.log||[]),entry].slice(-50);await db.doc("renewals/"+id).update({log,updatedAt:entry.at,updatedBy:entry.by})}
async function save(submit){
  const msg=$("#fmsg"),say=t=>{if(msg)msg.textContent=t},C=cfg();
  if(!db||!canWrite())return say("You don't have permission to save.");
  const f=readForm(),old=S.open==="new"?null:S.rnAll.get(S.open);
  if(!f.name)return say("Enter the "+(f.kind==="corp"?"company":"member")+" name.");
  if(!f.ref)return say("Enter the "+(f.kind==="corp"?"company ID":"membership number")+".");
  if(!validDate(f.start))return say("Enter a valid start date for the renewal period.");
  if(!f.by)return say("Choose the officer in charge.");
  if(f.kind==="corp"){if(!Object.values(f.plans).some(v=>planCalc(v).p>0))return say("Add principals and premium for at least one plan.");
    for(const[k,v] of Object.entries(f.plans)){const c=planCalc(v);if(c.hh>0&&!(c.p>0))return say(PNAME[k]+" has principals but no premium rate.");if(v.disc<0||v.disc>C.cap)return say(k+" discount must be between 0% and "+C.cap+"%.");if(v.lr!=null&&(v.lr<0||v.lr>500))return say(k+" loss ratio must be between 0% and 500%.");for(const[cc,cv] of Object.entries(v.cat)){if(cv.lr!=null&&(cv.lr<0||cv.lr>500))return say(k+" "+CATS.find(z=>z[0]===cc)[1]+" loss ratio must be between 0% and 500%.")}if(submit&&c.miss>0)return say("Enter the current premium per household for every cover type in "+PNAME[k]+" before submitting.");if(submit&&c.hh>0&&v.lr==null)return say("Enter the loss ratio for "+PNAME[k]+" before submitting.")}}
  else{if(!(f.prem>0))return say("Enter the old premium.");if(f.disc==null)return say("Enter a discount rate. Use 0 for none.");if(f.disc<0||f.disc>C.cap)return say("Discount must be between 0% and "+C.cap+"%.")}
  if(submit){
    if(f.kind==="corp"){const pi=premIssues(f.plans);if(pi.list.length)return say("Premium rules: "+pi.list[0]+(pi.list.length>1?" (and "+(pi.list.length-1)+" more)":""))}
    if(!f.rf.length)return say("Select at least one rationale factor.");
    const miss=f.rf.find(k=>(f.rn[k]||"").length<10);if(miss)return say("Add evidence for “"+RNAME[miss]+"” (at least 10 characters).");
    const z=f.rf.find(k=>!(f.rc[k]>0));if(z)return say("Enter how many points “"+RNAME[z]+"” contributes to the discount.");
    const tot=f.rf.reduce((a,k)=>a+f.rc[k],0),se=sumOf({...(old||{}),...f},"").disc;if(Math.abs(tot-se)>0.5)return say("The factors add up to "+tot.toFixed(1)+" pts but the effective discount is "+pc(se)+". Adjust a share, or use “Set every plan to "+tot.toFixed(1)+"%”.")}
  const id=old?old.id:slug(f.ref);if(!id)return say("That ID is not valid.");
  if(!old&&S.rnAll.has(id))return say("A renewal with that ID already exists.");
  const t=nowISO(),me=S.me.id,s=sumOf({...(old||{}),...f},""),detail=pc(s.disc)+" effective · "+ghs(s.newp)+" new premium";
  let doc;const contrib=[...new Set([...(old&&old.contrib||[]),f.by,me])];
  if(!old){doc={...f,...(S.draft&&S.draft.prev?{prev:S.draft.prev}:{}),createdAt:t,createdBy:me,contrib,rev:1,status:submit?"submitted":"draft",updatedAt:t,updatedBy:me,log:[{at:t,by:me,act:"Created renewal",d:f.by!==me?"Assigned to "+nameOf(f.by):""}],notes:[]};if(submit)doc.log.push({at:t,by:me,act:"Submitted for approval",d:detail})}
  else{const entry={at:t,by:me,act:submit?"Submitted for approval":"Edited",d:(old.by!==f.by?"Reassigned to "+nameOf(f.by)+". ":"")+detail};
    doc={...old,...f,contrib,rev:(old.rev||0)+1,status:submit?"submitted":(eff(old)==="submitted"?"submitted":"draft"),updatedAt:t,updatedBy:me};doc.log=[...(old.log||[]),entry].slice(-50)}
  delete doc.id;
  if(f.kind==="ind"){delete doc.plans}else{delete doc.prem;delete doc.disc;delete doc.plan}
  try{say("Saving…");await db.doc("renewals/"+id).set(doc);try{localStorage.removeItem("nmi-draft")}catch(x){}S.open=id;S.draft=null;toast(submit?"Submitted for approval":"Saved");drawDrawer(true);render()}
  catch(e){say("Could not save: "+(e&&e.message||"try again"))}
}
async function decide(state,note,id,msgEl){
  const r=S.rnAll.get(id),p=prof(),say=t=>{if(msgEl)msgEl.textContent=t},C=cfg();
  if(!r||!p||!canDecide())return say("You need Editor access and an Actuarial Head or CAO profile to decide.");
  if(["rejected","returned","escalated"].includes(state)&&note.trim().length<5)return say("Add a short note explaining your decision.");
  const x=enrich(r,"");
  if(state==="approved"&&p.role!=="cao"&&x.s.top>C.headMax)return say("A plan rate here is above your "+C.headMax+"% authority. Seek the CAO's advice.");
  const t=nowISO(),d={state,by:S.me.id,role:p.role,note:note.trim(),at:t,forRev:r.rev,disc:x.s.top};
  const lab={approved:"Approved",rejected:"Rejected",returned:"Returned for rework",escalated:"Escalated to CAO"}[state];
  try{await db.doc("decisions/"+id).set(d);await logWrite(id,{at:t,by:S.me.id,act:lab,d:note.trim()});toast(lab);render();drawDrawer(true)}catch(e){say("Could not save the decision: "+(e&&e.message||"try again"))}
}
function csv(kind,ids){
  let rows=sortRows(view(kind?{seg:kind}:{}),kind||"corp");if(ids)rows=allRows("").filter(x=>ids.has(x.r.id));
  const H=["Segment","ID","Name","Renewal start","Renewal end","Plans (discount)","Members","Loss ratio %","Current premium","Renewal premium","Rate change at renewal %","Discount %","Discount value","New premium","Status","Prepared by","Last edited by","Decision by","Decision date","Rationale factors","Comments"];
  const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';const out=[H.map(q).join(",")];
  rows.forEach(x=>{const r=x.r;out.push([r.kind==="corp"?"Corporate":"Individual",r.ref,r.name,r.start,endOf(r.start),x.s.use.map(u=>u.k+" "+u.disc+"%"+(u.lr!=null?" (LR "+u.lr+"%)":"")).join("; "),x.s.mem,x.s.lr==null?"":x.s.lr.toFixed(1),x.s.adj==null?"":Math.round(x.s.exp),Math.round(x.s.cur),x.s.adj==null?"":x.s.adj.toFixed(1),x.s.disc.toFixed(2),Math.round(x.s.dv),Math.round(x.s.newp),STAT[x.st],nameOf(r.by),nameOf(r.updatedBy),x.dec?nameOf(x.dec.by):"",x.dec?String(x.dec.at).slice(0,10):"",(r.rf||[]).map(k=>RNAME[k]||k).join("; "),[r.rt].concat((r.rf||[]).map(k=>(RNAME[k]||k)+((r.rc||{})[k]!=null?" ("+r.rc[k]+" pts)":"")+": "+((r.rn||{})[k]||""))).join(" | ")].map(q).join(","))});
  if(!dlApi)return toast("Download isn't available here.");
  dlApi.save({filename:"discounts-"+today()+".csv",data:"\ufeff"+out.join("\r\n")}).then(()=>toast("Saved")).catch(e=>{if(e&&e.code!=="declined")toast("Could not save the file")});
}

function renewalOf(r){
  const base=String(r.ref).replace(/-R\d{2}$/,""),start=addYear(r.start),yy=start.slice(2,4),plans={};
  PLANS.forEach(([k])=>{const pl=(r.plans||{})[k];if(!pl)return;const cat={};Object.entries(pl.cat||{}).forEach(([c,v])=>cat[c]={n:v.n,r:0,c:Math.round(num(v.r)*(1-num(pl.disc)/100))});plans[k]={disc:pl.disc,lr:null,cat}});
  return{kind:"corp",ref:base+"-R"+yy,name:r.name,sector:r.sector||"",start,plans,rf:[],rn:{},rc:{},rt:"",by:S.me.id,prev:r.id};
}
function memoText(r){
  const x=enrich(r,""),s=x.s,d=x.dec,C=cfg(),L=[];
  L.push("DISCOUNT APPROVAL MEMO","Nationwide Medical Insurance · Renewal discount desk","");
  L.push("Company: "+r.name+" ("+r.ref+")"+(r.sector?" · "+r.sector:""),"Renewal period: "+fd(r.start)+" to "+fd(endOf(r.start)));
  L.push("Prepared by: "+nameOf(r.by)+" · last edited by "+nameOf(r.updatedBy));
  const w=(r.contrib||[]).filter(i=>i!==r.by).map(nameOf);if(w.length)L.push("Also worked on by: "+w.join(", "));
  if(r.rq!=null)L.push("Client request: "+pc(r.rq)+(r.rqb?" from "+r.rqb:"")+(r.rqd?" on "+fd(r.rqd):"")+(r.rqn?". "+r.rqn:""));
  L.push("Status: "+STAT[x.st]+(d?" · "+nameOf(d.by)+" ("+(ROLE[d.role]||"")+") on "+fd(String(d.at).slice(0,10))+(d.note?' · "'+d.note+'"':""):""),"");
  L.push("PREMIUM",(s.adj==null?"Current premium: not entered":"Current premium (existing cover): "+ghs(s.exp)),"Renewal premium: "+ghs(s.cur)+(s.adj==null?"":" ("+(s.adj>=0?"+":"")+s.adj.toFixed(1)+"% on current)"),"Discount: "+ghs(s.dv)+" ("+pc(s.disc)+" effective)","New premium: "+ghs(s.newp)+(s.net==null?"":" ("+(s.net>=0?"+":"")+s.net.toFixed(1)+"% on current)"),"Members: "+s.mem.toLocaleString()+" in "+nlab(s.hh,"household"),"Company loss ratio: "+(s.lr==null?"not entered":pc(s.lr)+" (target "+pc(C.lrT,0)+")"),"");
  L.push("PLANS");s.ps.forEach(u=>L.push("  "+PNAME[u.k]+" ("+u.k+"): "+u.mem.toLocaleString()+" members · loss ratio "+(u.lr==null?"–":pc(u.lr))+" · discount "+pc(u.disc)+" · "+ghs(u.p)+" to "+ghs(u.newp)));
  L.push("","PREMIUM BY COVER TYPE (per household, after discount)",structText(r,true));
  L.push("","LOSS RATIO BY COVER TYPE",lrText(r));
  L.push("","RATIONALE");(r.rf||[]).forEach(k=>L.push("  "+RNAME[k]+" ("+((r.rc||{})[k]||0)+" pts): "+((r.rn||{})[k]||"")));
  if(r.rt)L.push("","Comments: "+r.rt);
  const pv=r.prev&&S.rnAll.get(r.prev);if(pv){const p=sumOf(pv,"");L.push("","LAST YEAR ("+pv.ref+"): discount "+pc(p.disc)+", loss ratio "+(p.lr==null?"–":pc(p.lr))+", new premium "+ghs(p.newp))}
  L.push("","Generated "+fd(today())+" from the renewal discount desk.");
  return L.join("\n");
}
async function copyMemo(){
  const r=S.rn.get(S.open);if(!r)return;const t=memoText(r);
  try{await navigator.clipboard.writeText(t);toast("Memo copied");return}catch(e){}
  $("#layer").innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card" style="width:min(640px,100%)"><h3 style="font-size:18px">Approval memo</h3><textarea id="memo" rows="16" readonly style="font-family:\'IBM Plex Mono\',monospace;font-size:12px"></textarea><div class="row"><button class="btn pri" data-a="memosave">Save as .txt</button><button class="btn" data-a="closedlg">Close</button></div></div></div>';
  $("#memo").value=t;$("#memo").select();
}
/* ---------- command palette ---------- */
const PAL={i:0,items:[]};
function palItems(q){
  q=q.trim().toLowerCase();const out=[],m=t=>!q||t.toLowerCase().includes(q);
  NAV.forEach(g=>g[1].forEach(n=>{if(m(n[1]))out.push({g:"Go to",t:n[1],k:"Page",run:()=>{S.view=n[0];S.sv="";S.open=null;S.f.flag="";render();drawDrawer(true);window.scrollTo(0,0)}})}));
  if(canWrite()&&m("new corporate renewal"))out.push({g:"Actions",t:"New corporate renewal",k:"Create",run:()=>{const b=document.createElement("button");b.dataset.a="new";b.dataset.v="corp";document.body.appendChild(b);b.click();b.remove()}});
  if(m("new message")||m("email"))out.push({g:"Actions",t:"New message",k:"Email",run:()=>composeOpen()});
  if(m("help and shortcuts"))out.push({g:"Actions",t:"Help and shortcuts",k:"?",run:helpOpen});
  if(m("export csv"))out.push({g:"Actions",t:"Export renewals to CSV",k:"Download",run:()=>csv("")});
  [...S.rn.values()].filter(r=>m(r.name+" "+r.ref+" "+nameOf(r.by))).sort((a,b)=>a.name.localeCompare(b.name)).slice(0,q?8:5).forEach(r=>out.push({g:"Renewals",t:r.name,k:r.ref+" · "+nameOf(r.by),run:()=>{S.open=r.id;S.draft=null;drawDrawer(true)}}));
  [...S.of.entries()].filter(([i,o])=>m(o.name)).slice(0,4).forEach(([i,o])=>out.push({g:"Officers",t:"Renewals by "+o.name,k:ROLE[o.role]||"",run:()=>{S.f.of=i;S.view="corp";render()}}));
  return out.slice(0,16);
}
function palDraw(){
  const ul=$("#pall");let g="";
  ul.innerHTML=PAL.items.length?PAL.items.map((it,i)=>(it.g!==g?(g=it.g,'<li class="grp" style="cursor:default;background:none">'+esc(g)+'</li>'):'')+'<li role="option" data-pi="'+i+'" aria-selected="'+(i===PAL.i)+'"><b>'+esc(it.t)+'</b><small>'+esc(it.k)+'</small></li>').join(""):'<li style="cursor:default">No match. Try a company name, an ID or an officer.</li>';
  const sel=ul.querySelector('[aria-selected="true"]');if(sel)sel.scrollIntoView({block:"nearest"});
}
function palOpen(){
  $("#pal").innerHTML='<div class="pal" data-pal="bg"><div class="box" role="dialog" aria-modal="true" aria-label="Command palette"><input id="palq" placeholder="Search renewals, officers, pages and actions" autocomplete="off" aria-controls="pall"><ul id="pall" role="listbox"></ul><div class="hint"><kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</div></div></div>';
  PAL.i=0;PAL.items=palItems("");palDraw();$("#palq").focus();
}
function palClose(){$("#pal").innerHTML=""}
function palRun(i){const it=PAL.items[i];if(!it)return;palClose();it.run()}
document.addEventListener("keydown",e=>{
  const open=!!$("#palq"),tag=(e.target.tagName||"");
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();open?palClose():palOpen();return}
  if(!open&&e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(tag)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();palOpen();return}
  if(!open)return;
  if(e.key==="Escape"){e.preventDefault();palClose()}
  else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const n=PAL.items.length;if(n){PAL.i=(PAL.i+(e.key==="ArrowDown"?1:-1)+n)%n;palDraw()}}
  else if(e.key==="Enter"){e.preventDefault();palRun(PAL.i)}
});
document.addEventListener("input",e=>{if(e.target.id==="palq"){PAL.items=palItems(e.target.value);PAL.i=0;palDraw()}});
document.addEventListener("click",e=>{
  const li=e.target.closest("#pall [data-pi]");if(li){palRun(+li.dataset.pi);return}
  if(e.target.matches&&e.target.matches('[data-pal="bg"]'))palClose();
});
/* ---------- Supabase sync ---------- */
const SB={m:undefined,busy:false,last:0,msg:"",err:"",kind:"",n:0,soon:0,hash:new Map()};
const sbc=()=>Object.assign({project:"",on:false,auto:true},cfg().sb||{});
const sbLit=v=>v==null||v===""?"null":typeof v==="boolean"?String(v):typeof v==="number"?(isFinite(v)?String(v):"null"):"'"+String(v).replace(/\u0000/g,"").replace(/'/g,"''")+"'";
const sbTs=v=>{const t=Date.parse(v);return isFinite(t)?"'"+new Date(t).toISOString()+"'::timestamptz":"now()"};
function sbJ(o){let t=JSON.stringify(o).replace(/\\u0000/g,"");while(t.includes("$nmi$"))t=t.split("$nmi$").join("");return"$nmi$"+t+"$nmi$::jsonb"}
function sbParse(res){let t=res&&res.payload;if(t&&typeof t==="object"&&typeof t.result==="string")t=t.result;if(typeof t!=="string"){const b=((res&&res.content)||[]).find(x=>x.type==="text");t=b?b.text:""}
  const m=t.match(/<untrusted-data-[^>]*>\s*([\s\S]*?)\s*<\/untrusted-data-/);try{const v=JSON.parse(m?m[1]:t);return Array.isArray(v)?v:[]}catch(e){return[]}}
async function sbSql(q){
  if(SB.m===undefined){try{SB.m=await window.claude.use("mcp")}catch(e){SB.m=null}}
  if(!SB.m)throw{code:"no_mcp"};
  return sbParse(await SB.m.callTool("Supabase","execute_sql",{project_id:sbc().project,query:q},{cache:false}));
}
function sbErrText(e){const c=e&&e.code;
  if(c==="no_mcp"||c==="not_granted"||c==="capability_disabled"||c==="held_export")return["warn","The Supabase connector isn't available in this view. Open the desk from your claude.ai artifacts."];
  if(c==="server_not_connected"||c==="selection_required")return["bad","Supabase isn't connected. Add it in claude.ai Settings, Connectors, then try again."];
  if(c==="needs_reauth")return["bad","Your Supabase sign-in expired. Reconnect it in claude.ai Settings, Connectors."];
  if(c==="approval_required"||c==="consent_required"||c==="not_in_manifest")return["warn","Supabase needs your approval. Press Sync now and choose Allow."];
  if(c==="server_unavailable"||c==="upstream_error")return["warn","Supabase didn't answer. It will retry on the next sync."];
  if(c==="blocked_by_policy")return["bad","Supabase access is switched off for this page."];
  return["bad",(e&&e.message?String(e.message).slice(0,160):"Supabase refused the request.")]}
const RCOLS="id,ref,company,sector,kind,start_date,end_date,status,prepared_by,discount_pct,current_premium,renewal_premium,new_premium,loss_ratio,rev,doc,is_sample,created_at,updated_at";
function sbRenewalSQL(list){
  const rows=list.map(r=>{const x=enrich(r,""),m=x.s,{id,...d}=r;
    return"("+[sbLit(id),sbLit(r.ref),sbLit(r.name),sbLit(r.sector),sbLit(r.kind||"corp"),sbLit(r.start),sbLit(endOf(r.start)),sbLit(x.st),sbLit(r.by),sbLit(+m.disc.toFixed(3)),m.adj==null?"null":sbLit(Math.round(m.exp)),sbLit(Math.round(m.cur)),sbLit(Math.round(m.newp)),m.lr==null?"null":sbLit(+m.lr.toFixed(2)),sbLit(r.rev||1),sbJ(d),sbLit(!!r.sample),sbTs(r.createdAt),sbTs(r.updatedAt||r.createdAt)].join(",")+")"});
  return"insert into public.renewals("+RCOLS+") values "+rows.join(",")+" on conflict (id) do update set "+RCOLS.split(",").filter(c=>c!=="id"&&c!=="created_at").map(c=>c+"=excluded."+c).join(",")+" where excluded.updated_at>=public.renewals.updated_at"}
function sbDecisionSQL(list){
  const rows=list.map(([id,d])=>"("+[sbLit(id),sbLit(d.state),sbLit(d.by),sbLit(d.role),sbLit(d.note),sbLit(d.forRev),sbTs(d.at),sbJ(d),sbTs(d.at)].join(",")+")");
  return"insert into public.decisions(renewal_id,outcome,decided_by,role,note,for_rev,decided_at,doc,updated_at) values "+rows.join(",")+" on conflict (renewal_id) do update set outcome=excluded.outcome,decided_by=excluded.decided_by,role=excluded.role,note=excluded.note,for_rev=excluded.for_rev,decided_at=excluded.decided_at,doc=excluded.doc,updated_at=excluded.updated_at where excluded.updated_at>=public.decisions.updated_at"}
function sbOfficerSQL(list){
  const rows=list.map(([id,o])=>"("+[sbLit(id),sbLit(o.name),sbLit(o.role||"officer"),sbLit(o.title),sbLit(o.email),sbJ(o),sbLit(!!o.sample),"now()"].join(",")+")");
  return"insert into public.officers(id,name,role,title,email,doc,is_sample,updated_at) values "+rows.join(",")+" on conflict (id) do update set name=excluded.name,role=excluded.role,title=excluded.title,email=excluded.email,doc=excluded.doc,is_sample=excluded.is_sample,updated_at=excluded.updated_at"}
async function sbSync(manual){
  const c=sbc();if(!c.project||SB.busy)return;if(!manual&&(!c.on||!canWrite()))return;
  SB.busy=true;SB.err="";sbDraw();
  try{
    let push=0,pull=0;const T=v=>Date.parse(v)||0;
    const rm=new Map((await sbSql("select id,updated_at from public.renewals")).map(x=>[x.id,T(x.updated_at)]));
    const toPush=[],toPull=[];
    S.rnAll.forEach(r=>{const lt=T(r.updatedAt||r.createdAt),rt=rm.get(r.id);if(rt==null||lt>rt+1500)toPush.push(r);else if(rt>lt+1500)toPull.push(r.id)});
    rm.forEach((t,id)=>{if(!S.rnAll.has(id))toPull.push(id)});
    for(let i=0;i<toPush.length;i+=5){await sbSql(sbRenewalSQL(toPush.slice(i,i+5)));push+=Math.min(5,toPush.length-i)}
    for(let i=0;i<toPull.length;i+=6){const ids=toPull.slice(i,i+6);
      for(const x of await sbSql("select id,doc,updated_at from public.renewals where id in ("+ids.map(sbLit).join(",")+")")){
        if(!x.doc||typeof x.doc!=="object")continue;const d={...x.doc,updatedAt:new Date(x.updated_at).toISOString()};delete d.id;
        try{await db.doc("renewals/"+x.id).set(d);pull++}catch(e){}}}
    const dm=new Map((await sbSql("select renewal_id,updated_at from public.decisions")).map(x=>[x.renewal_id,T(x.updated_at)]));
    const dPush=[],dPull=[];
    S.dc.forEach((d,id)=>{const lt=T(d.at),rt=dm.get(id);if(rt==null||lt>rt+1500){if(S.rnAll.has(id))dPush.push([id,d])}else if(rt>lt+1500)dPull.push(id)});
    dm.forEach((t,id)=>{if(!S.dc.has(id))dPull.push(id)});
    for(let i=0;i<dPush.length;i+=8){await sbSql(sbDecisionSQL(dPush.slice(i,i+8)));push+=Math.min(8,dPush.length-i)}
    if(dPull.length&&S.me.canEdit)for(const x of await sbSql("select renewal_id,doc from public.decisions where renewal_id in ("+dPull.map(sbLit).join(",")+")")){if(x.doc&&x.doc.state)try{await db.doc("decisions/"+x.renewal_id).set(x.doc);pull++}catch(e){}}
    const offs=[...S.of.entries()].filter(([id,o])=>SB.hash.get("o:"+id)!==JSON.stringify(o));
    for(let i=0;i<offs.length;i+=10){await sbSql(sbOfficerSQL(offs.slice(i,i+10)));offs.slice(i,i+10).forEach(([id,o])=>SB.hash.set("o:"+id,JSON.stringify(o)))}
    if(S.cfg){const h=JSON.stringify(S.cfg);if(SB.hash.get("cfg")!==h){await sbSql("insert into public.app_settings(id,doc,updated_at) values ('main',"+sbJ(S.cfg)+",now()) on conflict (id) do update set doc=excluded.doc,updated_at=now()");SB.hash.set("cfg",h)}}
    SB.last=Date.now();SB.kind="ok";SB.msg=push||pull?("Sent "+push+" and received "+pull+" record"+(push+pull===1?"":"s")+"."):"Everything is in sync.";
  }catch(e){const t=sbErrText(e);SB.kind=t[0];SB.err=t[1]}
  SB.busy=false;sbDraw();render();
}
function sbSoon(){}
function sbDraw(){const p=$("#sbp"),t=$("#sbt");if(!p)return;p.classList.remove("off","warn","bad");const u=window.__nmiUser||{};t.textContent="Supabase · live"+(u.role?" · "+(ROLE[u.role]||u.role):"")}
function sbCard(){
  const u=window.__nmiUser||{},ed=S.me.canEdit,pr=prof();
  const scope=ed?"You can see every renewal, approve discounts and manage the team.":"You can see and edit only the renewals you prepared or worked on. Approvals and the team list are handled by the Actuarial Head and the CAO.";
  const invite=isAdmin()?'<h3 style="margin-top:18px">Invite a user</h3><p class="sub">They sign in with this exact email and are linked to this profile automatically.</p><div class="fg" style="margin:10px 0"><label class="fld">Full name<input id="iv-n" maxlength="60"></label><label class="fld">Work email<input id="iv-e" type="email" maxlength="120"></label><label class="fld">Role<select id="iv-r"><option value="officer">Actuarial Officer</option><option value="head">Actuarial Head</option><option value="cao">Chief Actuarial Officer</option><option value="admin">System Administrator</option></select></label></div><div class="row"><button class="btn pri" data-a="invite">Add to team</button><span class="msg" id="iv-m"></span></div>':'';
  return'<div class="card"><h3>Account and access</h3><p class="sub">Signed in as <b>'+esc(u.email||"")+'</b>'+(pr?' · '+esc(pr.title||ROLE[pr.role]||""):'')+'. Data is stored in Supabase and protected by row-level security. '+scope+'</p>'+
   '<div class="row" style="margin-top:12px"><button class="btn" data-a="signout">Sign out</button></div>'+invite+'</div>'}

/* ---------- email composer ---------- */
const EMK=[["approve","Ask the Head to approve"],["cao","Seek CAO advice"],["decision","Tell the officer"],["renewal","Renewal premium to client"],["client","New premium to client"]];
function emailDraft(kind,r){
  const x=enrich(r,""),s=x.s,me=prof(),sig="\n\nKind regards,\n"+(me?me.name+(me.title?"\n"+me.title:""):S.me.name||"")+"\nNationwide Medical Insurance";
  const mails=role=>[...S.of.values()].filter(o=>o.role===role&&o.email).map(o=>o.email).join(", "),first=role=>{const o=[...S.of.values()].find(o=>o.role===role);return o?o.name.split(" ")[0]:(role==="cao"?"Chief Actuarial Officer":"Actuarial Head")};
  const per=fd(r.start)+" to "+fd(endOf(r.start)),fac=(r.rf||[]).map(k=>"  - "+RNAME[k]+" ("+((r.rc||{})[k]||0)+" pts): "+((r.rn||{})[k]||"")).join("\n");
  const sum="Company: "+r.name+" ("+r.ref+")\nPolicy period: "+per+"\nMembers: "+s.mem.toLocaleString()+"\nCurrent premium: "+(s.adj==null?"not entered":ghs(s.exp))+"\nRenewal premium: "+ghs(s.cur)+(s.adj==null?"":" ("+(s.adj>=0?"+":"")+s.adj.toFixed(1)+"% on current)")+"\nDiscount: "+pc(s.disc)+" ("+ghs(s.dv)+")\nNew premium: "+ghs(s.newp)+"\nLoss ratio: "+(s.lr==null?"not entered":pc(s.lr));
  if(kind==="approve")return{to:mails("head"),subject:"For approval: "+r.name+" renewal discount of "+pc(s.disc)+" ("+r.ref+")",body:"Dear "+first("head")+",\n\nPlease review the proposed renewal discount below.\n\n"+sum+"\n\nRationale:\n"+(fac||"  (none recorded)")+(r.rt?"\n\nComments: "+r.rt:"")+"\n\nPrepared by "+nameOf(r.by)+". The full workings are in the renewal discount desk."+sig};
  if(kind==="cao")return{to:mails("cao"),subject:"Advice requested: "+r.name+" discount of "+pc(s.disc)+" ("+r.ref+")",body:"Dear "+first("cao")+",\n\nOne plan rate on this renewal is "+pc(s.top)+", above the Actuarial Head's "+pc(cfg().headMax,0)+" authority. I would value your advice before a decision.\n\n"+sum+"\n\nRationale:\n"+(fac||"  (none recorded)")+(r.rt?"\n\nComments: "+r.rt:"")+sig};
  if(kind==="decision"){const d=x.dec,lab=d?{approved:"approved",rejected:"rejected",returned:"returned for rework",escalated:"sent to the CAO for advice"}[d.state]:"not yet decided";
    return{to:(S.of.get(r.by)||{}).email||"",subject:"Discount update: "+r.name+" ("+r.ref+") is "+lab,body:"Dear "+nameOf(r.by).split(" ")[0]+",\n\nThe discount for "+r.name+" has been "+lab+(d?" by "+nameOf(d.by)+".":".")+(d&&d.note?"\n\nNote: "+d.note:"")+"\n\n"+sum+sig}}
  if(kind==="renewal"){const pl="Renewal premium by plan and cover type, per household:\n\n"+structText(r,false);
    return{to:r.ce||"",subject:"Renewal premium for "+per+": "+r.name,body:"Dear "+(r.cn||r.name+" team")+",\n\nYour current policy with Nationwide Medical Insurance ends on "+fd(iso(D(r.start)-864e5))+". We have reviewed the claims experience of your group and set the premium for the next policy period, "+per+".\n\n"+pl+"\n\nTotal renewal premium: "+ghs(s.cur)+"\n\nIf you would like to request a discount, please reply to this email with the rate you are asking for and your reasons. Our actuarial team will review it and come back to you.\n\nThis offer is subject to our standard terms."+sig}}
  return{to:r.ce||"",subject:"Your renewal terms for "+per+": "+r.name,body:"Dear "+r.name+" team,\n\nThank you for your continued partnership with Nationwide Medical Insurance. We are pleased to confirm your renewal terms for the policy period "+per+".\n\nNew premium by plan and cover type, per household, after the discount:\n\n"+structText(r,true)+"\n\nTotal renewal premium: "+ghs(s.cur)+"\nDiscount awarded: "+pc(s.disc)+" ("+ghs(s.dv)+")\nTotal new premium payable for the period: "+ghs(s.newp)+"\n\nThis offer is subject to final confirmation of membership at renewal. Please contact us if you would like to talk through the terms."+sig};
}
function emailOpen(kind){
  if(kind&&!EMK.some(k=>k[0]===kind))kind=undefined;
  const r=S.rn.get(S.open);if(!r)return;const st=eff(r);kind=kind||(st==="approved"||st==="rejected"||st==="returned"?"decision":"approve");S.em={kind,id:r.id};
  const d=emailDraft(kind,r);
  $("#layer").innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card em"><h3 style="font-size:18px">Email about '+esc(r.name)+'</h3><div class="emt">'+EMK.map(k=>'<button data-a="emkind" data-v="'+k[0]+'" aria-pressed="'+(k[0]===kind)+'">'+k[1]+'</button>').join("")+'</div>'+
   '<label class="fld">To<input id="em-to" value="'+esc(d.to)+'" placeholder="name@company.com"></label>'+pickerHTML(r)+'<label class="fld">Subject<input id="em-s" value="'+esc(d.subject)+'"></label><label class="fld">Message<textarea id="em-b">'+esc(d.body)+'</textarea></label>'+
   '<p class="sub">Send now emails it from the server when email is set up. Otherwise use Copy or Open in email app. Add work emails to profiles so the To line fills in.</p><div class="msg" id="em-m"></div>'+
   '<div class="row"><button class="btn pri" data-a="emsend">Send now</button><button class="btn" data-a="emcopy">Copy email</button><a class="btn" id="em-a" target="_blank" rel="noopener" href="#">Open in email app</a><button class="btn" data-a="emlog">Mark as sent</button><button class="btn" data-a="closedlg">Close</button></div></div></div>';
  emUpd();
}
function emUpd(){const a=$("#em-a");if(!a)return;a.href="mailto:"+encodeURIComponent($("#em-to").value.trim()).replace(/%40/g,"@").replace(/%2C/g,",")+"?subject="+encodeURIComponent($("#em-s").value)+"&body="+encodeURIComponent($("#em-b").value).slice(0,1800)}
function emText(){return"To: "+$("#em-to").value.trim()+"\nSubject: "+$("#em-s").value+"\n\n"+$("#em-b").value}
async function emCopy(){const m=$("#em-m");try{await navigator.clipboard.writeText(emText());m.textContent="Copied. Paste it into your email app."}catch(e){const b=$("#em-b");b.focus();b.select();m.textContent="Copy was blocked. The message is selected: press Ctrl+C."}}
async function emLog(){
  const r=S.rn.get(S.em&&S.em.id),m=$("#em-m");if(!r)return;const t=nowISO(),lab=(EMK.find(k=>k[0]===S.em.kind)||[])[1]||"Email",to=$("#em-to").value.trim();
  try{await logWrite(r.id,{at:t,by:S.me.id,act:"Email sent: "+lab,d:to?"To "+to:""});await emFlag(r,S.em.kind);
    try{await window.__nmi.logEmail({renewal_id:r.id,kind:S.em.kind,to_addr:to,subject:$("#em-s").value,body:$("#em-b").value,sent_by:S.me.id})}catch(x){}
    $("#layer").innerHTML="";toast("Email recorded in the history")}catch(e){m.textContent="Could not record it. You may have view-only access."}
}

/* ---------- bulk actions, guide, saved views, undo ---------- */
S.bulk=new Set();
function undoToast(t,fn){let e=$(".toast");if(e)e.remove();e=document.createElement("div");e.className="toast";e.appendChild(document.createTextNode(t+" "));const b=document.createElement("button");b.className="ub";b.type="button";b.textContent="Undo";b.onclick=()=>{e.remove();fn()};e.appendChild(b);document.body.appendChild(e);clearTimeout(toastT);toastT=setTimeout(()=>e.remove(),9000)}
async function undoDel(list){let n=0;for(const [id,snap,dsn] of list){if(!snap)continue;const doc={...snap};delete doc.id;try{await db.doc("renewals/"+id).set(doc);n++;if(dsn)await db.doc("decisions/"+id).set(dsn).catch(()=>{})}catch(e){}}toast(n?("Restored "+n+(n>1?" renewals":" renewal")):"Could not restore");render()}
const bulkIds=()=>[...S.bulk].filter(id=>S.rnAll.has(id));
function bulkBar(){
  const n=bulkIds().length;if(!n)return'';const mgr=canDecide()||isAdmin(),asg=canDecide();
  const ofs=[...S.of.entries()].filter(e=>e[1].active!==false).sort((a,b)=>a[1].name.localeCompare(b[1].name));
  return'<div class="bulk"><b>'+n+' selected</b><button class="btn sm" data-a="bcsv">Export selected</button><button class="btn sm" data-a="bsched">Premium schedule</button>'+(asg?'<select id="bo" aria-label="Assign to">'+ofs.filter(e=>e[1].role==="officer").map(e=>'<option value="'+esc(e[0])+'">'+esc(e[1].name)+'</option>').join("")+'</select><button class="btn sm" data-a="bown">Assign</button>':'')+(mgr?'<button class="btn sm dng" data-a="bdel">Delete</button>':'')+'<button class="btn sm" data-a="bclear">Clear</button></div>'}
const guideMax=(lr,T)=>lr==null?null:lr<=T-15?10:lr<=T-5?6:lr<=T?3:0;
function guideHTML(s,C){
  const T=C.lrT;if(!s.ps.length)return'<p class="sub">Add plan members and premiums to see the guide.</p>';
  return'<div class="tw"><table><thead><tr><th>Plan</th><th>Loss ratio</th><th>Guide up to</th><th>Your rate</th><th>Check</th></tr></thead><tbody>'+s.ps.map(u=>{const g=guideMax(u.lr,T),ok=g==null?null:u.disc<=g;
   return'<tr style="cursor:default"><td><b>'+u.k+'</b></td><td class="n">'+(u.lr==null?'–':u.lr+'%')+'</td><td class="n">'+(g==null?'–':g+'%')+'</td><td class="n">'+pc(u.disc)+'</td><td>'+(g==null?'<span class="pill">Add loss ratio</span>':ok?'<span class="pill ok">Within guide</span>':'<span class="pill wn">Above by '+(u.disc-g).toFixed(1)+' pts</span>')+'</td></tr>'}).join("")+'</tbody></table></div>'+
   '<p class="sub" style="margin-top:8px">Guide with the loss ratio target at '+T+'%: up to 10% when 15 points or more under target, 6% when 5 to 15 points under, 3% when up to target, none above it. A rate over the guide is allowed but needs a stronger rationale.</p>'}
const SVK=()=>"nmi-sviews-"+(S.me.id||"x");
function svList(){try{return JSON.parse(localStorage.getItem(SVK())||"[]")}catch(e){return[]}}
function svStore(l){try{localStorage.setItem(SVK(),JSON.stringify(l.slice(0,12)))}catch(e){toast("Could not save in this browser")}}

/* ---------- help and user guide ---------- */
const GUIDE={"roles": {"officer": {"title": "Actuarial Officer", "intro": "You prepare renewals and build the case for each discount. You see and edit the renewals you prepared or worked on.", "steps": ["Open Corporate and press + New corporate renewal. Enter the company name, ID, sector and the date the new policy period starts. The end date is filled in for you, one year later.", "For each plan the client has (ESS, EXE, PRE, PRP), enter the number of members and the current and renewal premium per household for each cover type, from P to P+5D.", "Enter the loss ratio for each plan. The overall company loss ratio is worked out for you, weighted by premium.", "Set the discount rate for each plan. The discount is taken off the renewal premium to give the new premium the client pays.", "Tick every reason behind the discount, such as loss ratio, morbidity or competitor analysis. For each one, write the evidence and give its share of the discount in percentage points. The shares must add up to the discount.", "Check the Ready to submit list at the top. When every point is ticked, submit the renewal for approval.", "When the Actuarial Head or the CAO assigns a discount request to you, you get an email and a bell notice. Watch the bell and your Inbox. If your Head returns the renewal, read the note, fix it and submit again."]}, "head": {"title": "Actuarial Head", "intro": "You review discounts from your officers and approve them up to your authority limit, which the administrator sets in Team & settings (10% by default). You see every renewal.", "steps": ["Open Approvals. Renewals waiting for you are listed with the discount, the rationale and who worked on them.", "Open a renewal. Read the factors, the evidence and the Discount guide, which compares each plan rate with the plan loss ratio.", "Choose Approve, Return for rework (add a note so the officer knows what to fix), Reject, or Send to the CAO.", "A renewal whose highest plan rate is above your limit must go to the Chief Actuarial Officer. It is marked Needs CAO.", "Use Overview and the smart views to see what is due in 30 days and what is above the discount guide.", "Assign an Actuarial Officer to each discount request: open the renewal and use Assign in the Renewal workflow card. The Awaiting an officer view lists renewals with no officer yet.", "You can assign or delete renewals in bulk from the Corporate list, and Undo brings a delete back for a few seconds."]}, "cao": {"title": "Chief Actuarial Officer", "intro": "Your decision is final. Renewals above the Head's limit arrive with you, and Heads can send you any renewal they want advice on.", "steps": ["Open Approvals and look for renewals marked With CAO.", "Read the rationale, the evidence behind each factor and the client request, if there is one.", "Approve, return or reject, and always add a note. Officers and Heads see your note on the renewal.", "Use Overview to compare discounts with loss ratios across the portfolio, and the Audit log to see who changed what.", "You see every renewal. You can assign an Actuarial Officer to a discount request from the Renewal workflow card, or from the Corporate list for several at once."]}, "admin": {"title": "System Administrator", "intro": "You run the system: who can sign in, what role they have, and the settings. You manage users and data but you do not approve discounts.", "steps": ["The first person to sign in becomes the System Administrator, so sign in first after the system goes live.", "Open Team & settings, then Invite a user. Enter the name, the exact work email and a role. The person creates an account with that same email and is linked automatically.", "Change a role with Change role on the person's card. Deactivate someone to cut off access at once, or remove them from the team.", "Set the Head approval limit and the loss ratio target in Team & settings.", "Use Load sample data to try the desk, and Remove sample data before real work starts.", "Open the Audit log to see every addition, change and deletion, and who did it.", "Set up Email in Vercel so Send now, replies and daily reminders work. The README lists the settings."]}}, "sections": [{"id": "start", "t": "Getting started", "p": ["Open the address your administrator gave you. Choose Create account the first time, using the same email the administrator invited. Confirm your email, then sign in. If you forget your password, use the Email link tab on the sign-in page.", "If you see a page saying you have not been added to the team, the administrator has to invite your email first. If it says your account is inactive, the administrator has to reactivate it.", "The sidebar has Overview, Timeline, Corporate, Approvals, Inbox, Activity, Team & settings, Audit log and this guide. Smart views under it open the Corporate list already filtered."]}, {"id": "flow", "t": "How a renewal flows", "s": ["**Current policy.** A policy lasts one year. While it is active, the premium the client pays is the current premium.", "**Evaluation.** When the policy reaches its expiry date, the loss experience of the corporate group is evaluated and a renewal premium is set for each plan for the next policy period.", "**Renewal premium sent.** The renewal premium is sent to the corporate group. Use Tools, Email, Renewal premium to client.", "**Discount request.** The group asks for a discount at a particular rate. Record the rate, who asked and their reasons in the Client discount request card, or press Record as discount request on the client's email in the Inbox.", "**Assignment.** The Actuarial Head or the Chief Actuarial Officer assigns an Actuarial Officer to work on the request. The officer is emailed and sees it in the bell.", "**Decision.** The officer sets the discount and its reasons and submits it. The Head or the CAO approves, returns or rejects it. An approved discount is applied on the renewal premium.", "**New premium sent.** The new premium, which is the renewal premium minus the discount, is sent to the client for the new policy period. Use Tools, Email, New premium to client."], "p": ["Every renewal shows this as the Renewal workflow card, so you can see which step it is on."]}, {"id": "assign", "t": "Assigning an officer (Heads and the CAO)", "s": ["Open the renewal and find the Renewal workflow card.", "At Officer assigned, choose an Actuarial Officer and press Assign (or Reassign).", "The officer is emailed, gets a bell notice, and can now open and edit the renewal. The Activity page records who assigned whom.", "To assign several renewals at once, tick them on the Corporate list and use Assign in the bar that appears."], "p": ["The Awaiting an officer view in the sidebar lists renewals that have no Actuarial Officer yet. Only Actuarial Heads and the CAO can assign work. The administrator manages users but does not assign work."]}, {"id": "create", "t": "Creating a renewal", "s": ["Go to Corporate and press + New corporate renewal.", "Enter the company name, company ID, sector and the start date of the new policy period. A policy always lasts one year: a start on 1 January ends on 31 December, and a start on 2 March ends on 1 March.", "Add the plans the company has. Each plan has a principal member plus up to five dependants, shown as P, P+1D, P+2D up to P+5D.", "Enter the number of members and the premium per household for each cover type.", "Save. A new renewal starts as a draft. If you close the window by mistake, your unsaved draft comes back."], "p": ["To start next year's renewal from an existing one, open it and use Tools, then Renew for next year. The plans and members carry over, the new premium becomes the current premium, and the renewal premium and rationale start blank."]}, {"id": "premiums", "t": "Current, renewal and new premium", "p": ["Current premium is what the client pays now for the existing cover.", "Renewal premium is the premium decided for the next policy period, from loss ratios, membership statistics and similar factors, before any discount.", "New premium is what the client will pay for the next policy period: the renewal premium minus the discount. The drawer also shows the change at renewal and the new premium against the current premium.", "Every plan has its own premium for every cover type: P, P+1D, P+2D up to P+5D. Enter the current and renewal premium per household for each one.", "Premium rules: a renewal premium is maintained or increased, never reduced. Within a plan the premium rises from P to P+5D, and for each cover type it rises from Essential to Executive to Premier to Premier Plus. The drawer marks any premium that breaks a rule and Submit stays blocked until it is fixed.", "On a corporate renewal, open Tools and press Renewal report. It lists the premium for every cover type under each plan, with totals, and you can print it, save it as a PDF, download it as a CSV or copy it as text. On the Corporate list, tick rows and press Premium schedule for one spreadsheet covering many companies.", "Loss ratio is entered for the plan and for every cover type from P to P+5D. The table shows each cover type's share of households and how far its loss ratio sits from the plan's, because experience and the reasons for a discount change with family size. Small memberships move a lot with one large claim, so read them with care. Plan loss ratio from cover types sets the plan figure from the cover types, weighted by premium. The Overview has a heatmap of loss ratio by plan and cover type, and the renewal report and approval memo show the figures. They are left out of the emails to the client."]}, {"id": "discount", "t": "Setting the discount and the reasons", "s": ["Enter a discount rate for each plan. The overall discount is the value of all plan discounts as a percentage of the renewal premium.", "Under Rationale, tick every factor that supports the discount. There are 19, in three groups: Experience and statistics, Membership and benefits, and Commercial and market.", "For each ticked factor, write the evidence. The grey example text suggests what to cite, for instance top diagnoses and admissions per 1,000 members for morbidity.", "Give each factor its share of the discount in percentage points. The shares must add up to the discount, within 0.5 points. The live check under the factors shows whether they match.", "Use Set every plan to X% if the same rate applies to all plans."], "p": ["Several factors can support one discount. For example 5.6 + 5.7 + 3.7 gives a 15.0% discount."]}, {"id": "lossratio", "t": "Loss ratio and the discount guide", "p": ["Every plan has its own loss ratio, and each company has an overall loss ratio that is the average of its plan loss ratios, weighted by premium. The loss ratio target is set in Team & settings and is 75% by default.", "The Discount guide card on each renewal suggests a ceiling for each plan from its loss ratio. It is 10% when the loss ratio is at least 15 points under the target, 6% when 5 to 15 points under, 3% up to the target, and none above it.", "A rate above the guide is allowed but is flagged, and it needs a stronger rationale. The Above discount guide view in the sidebar lists these renewals."]}, {"id": "approval", "t": "Submitting and approval", "s": ["The Ready to submit list at the top of an editable renewal shows what is still missing, such as a loss ratio on a plan or a current premium for a cover type.", "When it is complete, submit the renewal. It then waits for the Actuarial Head.", "The Head approves up to the approval limit. A higher rate goes to the Chief Actuarial Officer.", "A returned renewal comes back to the officer with a note. Fix it and submit again.", "Once approved, a renewal is locked. Only an approver can reopen it."], "p": ["Every renewal shows who prepared it, who else worked on it, who last edited it and who decided. The Activity page lists recent changes across all renewals."]}, {"id": "requests", "t": "Client discount requests", "p": ["When a client asks for a discount, record the rate they asked for, who asked, the date and their reasons in the Client discount request card. The page then compares the request with what is granted, for example: the client asked for 15.0%, this renewal grants 1.0%.", "The Client requests open view in the sidebar lists requests that are not yet approved."]}, {"id": "email", "t": "Email and the Inbox", "p": ["On a renewal, open Tools, then Email. Choose a template for the Head, the CAO, the officer or the client, check the text, and press Send now. If Send now is not available, use Copy email or Open in email app, then Mark as sent so the history is recorded.", "If your administrator connected a mailbox, press Check for new mail in the Inbox to look for replies at once. The desk also checks every two minutes while it is open. Replies are filed on the renewal's Emails card and in the Inbox. Mail that cannot be matched to a renewal appears under Not linked, where the administrator, Heads and the CAO can link it. Use Log a received email for mail that arrived in a normal mailbox.", "Add your work email to your profile so the To line fills in for others.", "To write to a colleague or a client contact about anything, press New message in the Inbox (or choose New message in the search box). Pick recipients from the list, add any other addresses, and optionally name the renewal it is about. Colleagues who use the desk get it in their Inbox as well as by email, and their replies come back to your Inbox.", "Save the client's contact name and email on the renewal. Their emails to you are then filed on that renewal automatically, even when they start a new message."]}, {"id": "find", "t": "Finding things", "p": ["Press Ctrl K (Cmd K on a Mac) or / to search renewals, officers and pages from anywhere. Press ? for shortcuts.", "The Corporate list has filters for plan, status, officer, renewal date, discount band, loss ratio and rationale factor. Smart views under the sidebar open common filters with live counts.", "Press Save view to keep the current filters under a name. Saved views stay in your browser.", "Timeline shows policies in the order they start. The bell lists what needs your attention."]}, {"id": "bulk", "t": "Bulk actions, undo and exports", "p": ["On the Corporate list, tick rows, or the box in the header for the whole page. A bar appears with Export selected, Reassign, Delete and Clear. Reassign and Delete are for Heads, the CAO and the administrator.", "After a delete, press Undo within about nine seconds to bring the renewals back.", "Export CSV saves the list as a spreadsheet file. On a renewal, Tools has Copy approval memo and Print or save as PDF."]}, {"id": "dash", "t": "The Overview dashboard", "p": ["Overview shows KPIs, charts and insight cards for the discounts awarded, with filters. It updates by itself as people save, so you do not need to refresh.", "The charts include discount by factor, loss ratio by plan, and discount against loss ratio. The insight cards point out things to look at, such as discounts on loss ratios above target.", "From current premium to new premium is a waterfall for the premium book: the current premium, the rate increase at renewal, the renewal premium, the discounts given, and the new premium. Discount by sector and plan is a heatmap of the premium-weighted discount rate, so you can see where discounts are concentrated.", "Pipeline (under Renewals) shows every corporate renewal as a card in a column for its stage: Draft, With Actuarial Head, With CAO, Returned, Approved and Rejected. Cards are sorted by start date, amber cards start within 14 days, and the filters above the board apply. Click a card to open the renewal.", "On every renewal, the Peer benchmark card compares the discount with the average and range for other renewals in the same sector, or the whole portfolio when the sector has fewer than three others, and compares the renewal premium change with theirs. It updates as you type."]}, {"id": "admin", "t": "Team, roles and settings", "p": ["Team & settings lists the people by role: System Administrator, Chief Actuarial Officer, Actuarial Head and Actuarial Officer. The administrator invites people, changes roles, deactivates or removes them. A deactivated person loses access at once, and their name stays on past work.", "The last active administrator cannot be demoted, deactivated or removed.", "Officers see only renewals they prepared or worked on. Heads, the CAO and the administrator see all of them."]}, {"id": "glossary", "t": "Glossary", "p": ["ESS, EXE, PRE, PRP: the plans Essential, Executive, Premier and Premier Plus.", "P and P+nD: a principal member alone, or with 1 to 5 dependants.", "Loss ratio: claims incurred as a share of premium.", "Discount rate: the percentage taken off the renewal premium.", "Effective discount: the discount value across all plans as a share of the total renewal premium.", "Rationale: the reasons and evidence behind a discount, with each reason's share of the rate."]}, {"id": "faq", "t": "Questions and fixes", "p": ["I cannot see a renewal. Officers see only the renewals they prepared or worked on. Ask your Head or the administrator to reassign it to you.", "I cannot approve. Approving needs a Head or CAO role. The administrator cannot approve.", "I cannot submit. Open the Ready to submit list: it names what is missing. The factor shares must also add up to the discount.", "Send now is missing or fails. Email may not be set up yet. Use Copy email, and tell the administrator.", "The page looks stuck or blank. Refresh the page. If it stays blank, tell the administrator.", "I forgot my password. On the sign-in page choose the Email link tab and ask for a sign-in link."]}]};
const gfmt=t=>esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
function helpReport(){const p=prof()||{};return"Renewal desk problem report\nName: "+(p.name||"")+"\nRole: "+((window.__nmiUser||{}).role||"")+"\nPage: "+S.view+(S.open?"\nRenewal: "+S.open:"")+"\nTime: "+new Date().toString()+"\nBrowser: "+navigator.userAgent+"\n\nWhat happened:\n"}
function helpContacts(){
  const act=[...S.of.values()].filter(o=>o.active!==false);
  const by=r=>act.filter(o=>o.role===r&&!o.sample);
  const card=(o,why)=>'<div class="hc"><div class="own">'+avatar([...S.of.entries()].find(e=>e[1]===o)[0],"sm")+'<span><b>'+esc(o.name)+'</b><small>'+esc(ROLE[o.role]||o.role)+'</small></span></div><p>'+why+'</p>'+(o.email?'<button class="btn sm" data-a="msgto" data-v="'+esc(o.email)+'">Message '+esc((o.name||"").split(" ")[0])+'</button>':'<span class="sub">No email on their profile yet</span>')+'</div>';
  let h='';
  by("admin").forEach(o=>h+=card(o,"Sign-in problems, access, roles, settings and anything that looks broken."));
  by("head").slice(0,3).forEach(o=>h+=card(o,"Questions about approvals and how a discount should be justified."));
  by("cao").slice(0,2).forEach(o=>h+=card(o,"Final decisions and advice on large discounts."));
  return h||'<p class="sub">No contacts are listed yet. The administrator can add people under Team & settings.</p>'}
function helpPage(){
  const role=(window.__nmiUser||{}).role||"officer",R=GUIDE.roles[role]||GUIDE.roles.officer,adm=by=>(S.of?[...S.of.values()]:[]).filter(o=>o.role==="admin"&&o.active!==false&&o.email).map(o=>o.email);
  const to=adm().join(",");
  const rep_='mailto:'+to+'?subject='+encodeURIComponent("Renewal desk: problem report")+'&body='+encodeURIComponent(helpReport());
  const sec=GUIDE.sections.map(s=>'<details class="gsec" data-t="'+esc((s.t+" "+(s.p||[]).join(" ")+" "+(s.s||[]).join(" ")).toLowerCase())+'"><summary>'+esc(s.t)+'</summary>'+(s.s?'<ol>'+s.s.map(x=>'<li>'+gfmt(x)+'</li>').join("")+'</ol>':'')+(s.p||[]).map(x=>'<p>'+gfmt(x)+'</p>').join("")+'</details>').join("");
  return'<div class="ttl"><div><h1>Help and user guide</h1><p>Everything you need to use the renewal discount desk, written for your role.</p></div><div class="row"><button class="btn" data-a="tour">Replay the welcome tour</button></div></div>'+
  '<div class="ghelp"><div class="card gq"><h3>Your quick start: '+esc(R.title)+'</h3><p class="sub">'+esc(R.intro)+'</p><ol>'+R.steps.map(x=>'<li>'+gfmt(x)+'</li>').join("")+'</ol></div>'+
  '<div class="card"><h3>Where to get help</h3><p class="sub">Start with the guide below. If you are still stuck, ask a person.</p><div class="hcs">'+helpContacts()+'</div><div class="row" style="margin-top:12px"><a class="btn pri" href="'+rep_+'">Report a problem by email</a><button class="btn" data-a="hcopy">Copy problem details</button></div><p class="sub" style="margin-top:8px">The report fills in your name, role, page and browser so the administrator can find the cause faster.</p></div>'+
  '<div class="card"><h3>Shortcuts</h3><dl class="kbd"><dt>Ctrl K or /</dt><dd>Search renewals, officers, pages and actions</dd><dt>?</dt><dd>Open the quick help</dd><dt>Esc</dt><dd>Close a window</dd></dl></div></div>'+
  '<div class="card" style="margin-top:14px"><div class="row sp"><h3>User guide</h3><input id="hq" class="gsearch" type="search" placeholder="Search the guide" aria-label="Search the guide"></div><div id="gsecs">'+sec+'</div><p class="sub" id="gnone" hidden>Nothing in the guide matches that. Try fewer words, or ask a person above.</p></div>'}
document.addEventListener("input",e=>{if(!e.target||e.target.id!=="hq")return;const q=e.target.value.trim().toLowerCase();let n=0;document.querySelectorAll("#gsecs .gsec").forEach(d=>{const ok=!q||d.dataset.t.includes(q);d.hidden=!ok;if(ok)n++;d.open=!!q&&ok});const z=document.getElementById("gnone");if(z)z.hidden=n>0||!q});

/* ---------- workflow, assignment, messaging ---------- */
const isOfficerId=id=>{const o=S.of.get(id);return !!o&&o.role==="officer"};
function wfCard(r){
  const x=enrich(r,""),s=x.s,st=x.st,mgr=canDecide(),asg=isOfficerId(r.by),d=x.dec;
  const lrOK=s.ps.length>0&&s.ps.every(u=>u.lr!=null),renOK=s.cur>0,end=fd(iso(D(r.start)-864e5));
  const offs=[...S.of.entries()].filter(e=>e[1].role==="officer"&&e[1].active!==false).sort((a,b)=>a[1].name.localeCompare(b[1].name));
  const decided=st==="approved"||st==="rejected";
  const steps=[
   {t:"Current policy",d:"Ends "+end+(s.adj!=null?" · current premium "+ghs(s.exp):" · add the current premium"),done:s.adj!=null},
   {t:"Loss experience evaluated, renewal premium set",d:renOK?"Renewal premium "+ghs(s.cur)+(s.adj==null?"":" ("+(s.adj>=0?"+":"")+s.adj.toFixed(1)+"% on current)")+(lrOK?"":" · loss ratio missing on a plan"):"Enter members and renewal premiums",done:lrOK&&renOK},
   {t:"Renewal premium sent to the client",d:r.sent?"Sent "+ago(r.sent):"Not sent yet",done:!!r.sent,act:canWrite()?'<button class="btn sm" data-a="email" data-v="renewal">Email it</button>':''},
   {t:"Client requested a discount",d:r.rq!=null?pc(r.rq)+" requested"+(r.rqd?" on "+fd(r.rqd):"")+(r.rqb?" by "+esc(r.rqb):""):"No request recorded yet",done:r.rq!=null,act:canWrite()?'<button class="btn sm" data-a="gorq">'+(r.rq!=null?"Edit request":"Record request")+'</button>':''},
   {t:"Officer assigned",d:asg?"Officer in charge: <b>"+esc(nameOf(r.by))+"</b>"+(r.asg&&r.asg.by?" · assigned by "+esc(nameOf(r.asg.by))+" "+ago(r.asg.at):""):"<b>Awaiting an Actuarial Officer.</b> The Actuarial Head or CAO assigns one.",done:asg,
     act:mgr&&!decided?'<span class="asgc"><select id="asg" aria-label="Assign an officer"><option value="">Choose an officer…</option>'+offs.map(e=>'<option value="'+esc(e[0])+'"'+(e[0]===r.by?" selected":"")+'>'+esc(e[1].name)+'</option>').join("")+'</select><button class="btn sm pri" data-a="assign">'+(asg?"Reassign":"Assign")+'</button></span>':''},
   {t:"Discount decided",d:d&&decided?(st==="approved"?"Approved":"Rejected")+" by "+esc(nameOf(d.by))+" "+ago(d.at):"Status: "+STAT[st]+(pend(x)?" · waiting for "+(s.top>cfg().headMax?"the CAO":"the Actuarial Head"):""),done:decided},
   {t:"New premium sent to the client",d:st==="rejected"?"Not applicable":r.sentNew?"Sent "+ago(r.sentNew):st==="approved"?"New premium "+ghs(s.newp)+" is ready to send":"After the discount is approved",done:!!r.sentNew||st==="rejected",act:st==="approved"&&canWrite()?'<button class="btn sm" data-a="email" data-v="client">Email it</button>':''}];
  const cur=steps.findIndex(z=>!z.done);
  return'<div class="card wf"><h3>Renewal workflow</h3><p class="sub">Where this renewal is, from the expiring policy to the new premium the client pays.</p><ol class="wfs">'+steps.map((z,i)=>'<li class="'+(z.done?"done":i===cur?"cur":"")+'"><i>'+(z.done?"✓":i+1)+'</i><div><b>'+z.t+'</b><span>'+z.d+'</span>'+(z.act?'<div class="wa">'+z.act+'</div>':'')+'</div></li>').join("")+'</ol></div>'}
function emFlag(r,kind){const p=kind==="renewal"?{sent:nowISO()}:kind==="client"?{sentNew:nowISO()}:null;if(!p)return Promise.resolve();return db.doc("renewals/"+r.id).update(p).then(()=>{if(S.open===r.id)drawDrawer(true)}).catch(()=>{})}
function emRid(){if(S.em&&S.em.id)return S.em.id;const e=$("#cm-r");if(!e||!e.value.trim())return"";const q=e.value.trim().toLowerCase(),r=[...S.rn.values()].find(x=>x.id.toLowerCase()===q||(x.ref||"").toLowerCase()===q)||[...S.rn.values()].find(x=>(x.name||"").toLowerCase().includes(q));return r?r.id:""}
function pickerHTML(r){
  const me=S.me.id,L=[];if(r&&r.ce)L.push(["Client: "+(r.cn||r.name),r.ce]);
  [...S.of.entries()].filter(([i,o])=>i!==me&&o.active!==false&&o.email).sort((a,b)=>a[1].name.localeCompare(b[1].name)).forEach(([i,o])=>L.push([o.name+" · "+(ROLE[o.role]||o.role),o.email]));
  return L.length?'<div class="pick"><small>Add a recipient</small><div>'+L.map(a=>'<button type="button" class="pk" data-a="emadd" data-v="'+esc(a[1])+'">'+esc(a[0])+'</button>').join("")+'</div></div>':''}
function composeOpen(o){
  o=o||{};S.em={kind:"message",id:""};
  $("#layer").innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card em"><h3 style="font-size:18px">New message</h3><p class="sub">Send an email to a colleague or a client contact. Colleagues who use the desk also get it in their Inbox, and replies come back to your Inbox.</p>'+pickerHTML(null)+
   '<label class="fld">To<input id="em-to" value="'+esc(o.to||"")+'" placeholder="name@company.com, another@company.com"></label><label class="fld">Subject<input id="em-s" value="'+esc(o.subject||"")+'"></label><label class="fld">About a renewal (optional)<input id="cm-r" value="'+esc(o.rid||"")+'" placeholder="Renewal ID or company name"></label><label class="fld">Message<textarea id="em-b" rows="7">'+esc(o.body||"")+'</textarea></label><div class="msg" id="em-m"></div>'+
   '<div class="row"><button class="btn pri" data-a="emsend">Send now</button><button class="btn" data-a="emcopy">Copy email</button><button class="btn" data-a="closedlg">Close</button></div></div></div>';
  const t=$("#em-to"),L=(t.value||"").toLowerCase();$$("#layer .pk").forEach(b=>{if(L.includes(b.dataset.v.toLowerCase()))b.classList.add("on")});
  (o.to?$("#em-s"):t).focus()}
function assignNow(){
  const id=S.open,r=S.rnAll.get(id),o=($("#asg")||{}).value;if(!r)return;
  if(!canDecide())return toast("Only an Actuarial Head or the CAO can assign work.");
  if(!o)return toast("Choose an officer first.");if(o===r.by&&isOfficerId(r.by)&&r.asg&&r.asg.to===o)return toast(nameOf(o)+" is already assigned.");
  const prev=r.by,ent={at:nowISO(),by:S.me.id,act:"Assigned",d:"To "+nameOf(o)+(prev&&prev!==o&&isOfficerId(prev)?" (was "+nameOf(prev)+")":"")};
  const log=[...(r.log||[]),ent].slice(-50);
  db.doc("renewals/"+id).update({by:o,asg:{to:o,by:S.me.id,at:ent.at},contrib:[...new Set([...(r.contrib||[]),o])],log,updatedAt:ent.at,updatedBy:S.me.id}).then(()=>{drawDrawer(true);render();assignMail(r,o)}).catch(()=>toast("Could not assign. You may not have access."))}
async function assignMail(r,o){
  const off=S.of.get(o)||{},nm=(off.name||"").split(" ")[0],me=prof()||{};
  if(!off.email){toast("Assigned to "+off.name+". They have no email on their profile, so they were not emailed.");return}
  const x=enrich(S.rnAll.get(r.id)||r,""),s=x.s;
  const text="Dear "+nm+",\n\n"+(me.name||"The Actuarial Head")+" has assigned you to work on the discount request for "+r.name+" ("+r.ref+").\n\nNew policy period: "+fd(r.start)+" to "+fd(endOf(r.start))+"\nRenewal premium: "+ghs(s.cur)+"\nDiscount requested by the client: "+(r.rq==null?"not recorded yet":pc(r.rq)+(r.rqb?" ("+r.rqb+")":""))+(r.rqn?"\nWhat the client said: "+r.rqn:"")+"\n\nPlease review the claims experience, set the discount with its reasons, and submit it for approval in the renewal discount desk.\n\nKind regards,\n"+(me.name||"")+(me.title?"\n"+me.title:"")+"\nNationwide Medical Insurance";
  try{const res=await fetch("/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({to:off.email,subject:"Assigned to you: "+r.name+" discount request ("+r.ref+")",text,renewalId:r.id,kind:"assign"})});
    toast(res.ok?"Assigned to "+off.name+". They have been emailed.":res.status===501?"Assigned to "+off.name+". Email is not set up, so they were not emailed.":"Assigned to "+off.name+", but the email could not be sent.");if(res.ok)loadMail()}
  catch(e){toast("Assigned to "+off.name+", but the email could not be sent.")}}
function mailToRequest(id){
  const m=mailList().find(z=>z.id===id);if(!m||!m.renewal_id)return;const r=S.rnAll.get(m.renewal_id);if(!r)return;
  const v=prompt("Discount rate the client is asking for (%):",r.rq==null?"":r.rq);if(v==null||v==="")return;const n=Number(String(v).replace("%",""));if(!isFinite(n)||n<0||n>100)return toast("Enter a number from 0 to 100.");
  const at=nowISO(),ent={at,by:S.me.id,act:"Client request recorded",d:pc(n)+" asked for, from email"};
  db.doc("renewals/"+r.id).update({rq:n,rqb:r.rqb||nameByEmail(m.from_addr),rqd:String(m.created_at).slice(0,10),rqn:r.rqn||String(m.body||"").replace(/\s+/g," ").slice(0,300),log:[...(r.log||[]),ent].slice(-50),updatedAt:at,updatedBy:S.me.id}).then(()=>{toast("Request of "+pc(n)+" recorded on "+r.name);render()}).catch(()=>toast("Could not save. You may not have access."))}

/* ---------- inbox and email ---------- */
S.mail=null;S.mailF="all";S.mailSel=null;S.es=null;
const mailList=()=>S.mail||[];
const mailUnread=()=>mailList().filter(m=>m.direction==="in"&&!m.read_at).length;
async function loadMail(force){
  if(S.mailBusy||!window.__nmi)return;S.mailBusy=true;
  try{const r=await window.__nmi.sb.from("email_log").select("id,renewal_id,direction,kind,from_addr,to_addr,subject,body,created_at,read_at,sent_by,message_id,owner_officer,thread").order("created_at",{ascending:false}).limit(300);
    if(r.error)throw r.error;const old=S.mail?mailUnread():null;S.mail=r.data||[];S.mailErr="";
    if(old!=null&&mailUnread()>old){const m=S.mail.find(x=>x.direction==="in"&&!x.read_at);toast("New email from "+((m&&m.from_addr)||"a client"))}
    if(force)toast("Inbox up to date")}
  catch(e){S.mailErr=(e&&e.message)||"Could not load email";if(!S.mail)S.mail=[]}
  S.mailBusy=false;if(S.view==="inbox"||S.open)render();else{const nb=$$(".nav .badge");bellDraw();render()}
}
async function mailCheck(force){
  if(!S.es||!S.es.imap)return;if(!force&&Date.now()-(S.chk||0)<110000)return;S.chk=Date.now();
  try{const r=await fetch("/api/check-mail",{method:"POST"});const j=r.ok?await r.json():null;
    if(j&&j.stored)loadMail(true);else if(force)toast(j?"No new replies in your mailbox":"Could not read the mailbox. Ask the administrator to check the mail settings.")}
  catch(e){if(force)toast("Could not check the mailbox")}}
function emStatus(){fetch("/api/email-status").then(r=>r.ok?r.json():null).then(j=>{if(j){S.es=j;mailCheck();if(S.view==="inbox")render()}}).catch(()=>{})}
async function markRead(id,read){
  const m=mailList().find(x=>x.id===id);if(!m||m.direction!=="in")return;if(!!m.read_at===read)return;
  m.read_at=read?new Date().toISOString():null;render();bellDraw();
  try{await window.__nmi.sb.from("email_log").update({read_at:m.read_at}).eq("id",id)}catch(e){}
}
const nameByEmail=a=>{a=String(a||"").toLowerCase().replace(/^.*<([^>]+)>.*$/,"$1").trim();const e=[...S.of.values()].find(o=>o.email&&o.email.toLowerCase()===a);return e?e.name:a};
function mailWho(m){return m.direction==="in"?(nameByEmail(m.from_addr)||"Unknown sender"):("To "+(m.to_addr||"?").split(",").map(nameByEmail).join(", "))}
function mailSnip(m){return esc(String(m.body||"").replace(/\s+/g," ").slice(0,90))}
function inboxHTML(){
  const all=mailList(),F=S.mailF,es=S.es,canAll=["admin","head","cao"].includes((window.__nmiUser||{}).role);
  const cnt={all:all.length,unread:all.filter(m=>m.direction==="in"&&!m.read_at).length,unmatched:all.filter(m=>m.direction==="in"&&!m.renewal_id).length,received:all.filter(m=>m.direction==="in").length,sent:all.filter(m=>m.direction==="out").length};
  const list=all.filter(m=>F==="all"||(F==="unread"&&m.direction==="in"&&!m.read_at)||(F==="unmatched"&&m.direction==="in"&&!m.renewal_id)||(F==="received"&&m.direction==="in")||(F==="sent"&&m.direction==="out"));
  const sel=all.find(m=>m.id===S.mailSel)||null;
  const st=es?'<div class="row" style="margin:0 0 12px"><span class="pill '+(es.send?"ok":"")+'">Sending: '+(es.send?("on"+(es.mode==="mailbox"?" (your mailbox)":"")):"not set up")+'</span><span class="pill '+(es.receive?"ok":"")+'">Receiving: '+(es.receive?"on":"not set up")+'</span><span class="pill '+(es.reminders?"ok":"")+'">Daily reminders: '+(es.reminders?"on":"not set up")+'</span>'+(es.inbound?'<span class="pill">Replies go to '+esc(es.inbound)+'</span>':'')+'</div>':'';
  const head='<div class="ttl"><div><h1>Inbox</h1><p>Emails sent from the desk and the replies filed against each renewal.'+(canAll?'':' You see mail on renewals you can open.')+'</p></div><div class="row">'+(S.es&&S.es.imap?'<button class="btn" data-a="mailcheck">Check for new mail</button>':'')+'<button class="btn" data-a="mailrefresh">Refresh</button><button class="btn pri" data-a="msgnew">New message</button><button class="btn" data-a="maillogopen">Log a received email</button></div></div>'+st;
  if(S.mail===null)return head+'<div class="skel"></div>';
  const tabs='<div class="emt" style="margin-bottom:12px">'+[["all","All"],["unread","Unread"],["received","Received"],["sent","Sent"]].concat(canAll?[["unmatched","Not linked"]]:[]).map(t=>'<button data-a="mailf" data-v="'+t[0]+'" aria-pressed="'+(F===t[0])+'">'+t[1]+' <b>'+(cnt[t[0]]||0)+'</b></button>').join("")+'</div>';
  const rows=list.length?list.map(m=>'<button class="mrow'+(sel&&sel.id===m.id?" on":"")+(m.direction==="in"&&!m.read_at?" unr":"")+'" data-a="mailsel" data-v="'+m.id+'"><i class="mdot"></i><span><b>'+esc(mailWho(m))+'</b><em>'+esc(m.subject||"(no subject)")+'</em><small>'+mailSnip(m)+'</small></span><time>'+ago(m.created_at)+'</time></button>').join(""):'<div class="card empty" style="margin:0"><h3>No emails here yet</h3><p>'+(es&&es.receive?"Replies from clients and officers will appear here.":"Send an email from a renewal, or log one you received.")+'</p></div>';
  let pane='<div class="card mpane empty"><h3>Select an email</h3><p>Choose a message on the left to read it, reply or link it to a renewal.</p></div>';
  if(sel){const r=sel.renewal_id?S.rn.get(sel.renewal_id):null;
    pane='<div class="card mpane"><h3 style="font-size:18px">'+esc(sel.subject||"(no subject)")+'</h3><p class="sub">'+(sel.direction==="in"?"From ":"Sent by ")+'<b>'+esc(sel.direction==="in"?(sel.from_addr||"unknown"):nameOf(sel.sent_by))+'</b>'+(sel.direction==="out"?" to <b>"+esc(sel.to_addr||"")+"</b>":"")+' · '+esc(String(sel.created_at).slice(0,16).replace("T"," "))+'</p>'+
     '<div class="row" style="margin:8px 0">'+(sel.renewal_id?'<button class="btn" data-a="mailopenr" data-v="'+esc(sel.renewal_id)+'">Open renewal: '+esc(r?r.name:sel.renewal_id)+'</button>':'<span class="pill">Not linked to a renewal</span>')+'</div>'+
     '<pre class="mbody">'+esc(sel.body||"")+'</pre><div class="row">'+(sel.direction==="in"?'<button class="btn pri" data-a="mailreply">Reply</button><button class="btn" data-a="mailunread">Mark unread</button>':'<button class="btn" data-a="mailreply">Send a follow-up</button>')+(!sel.renewal_id&&canWrite()?'<button class="btn" data-a="maillink">Link to a renewal</button>':'')+(sel.direction==="in"&&sel.renewal_id&&canWrite()?'<button class="btn" data-a="mailreq">Record as discount request</button>':'')+'</div></div>'}
  return head+(S.mailErr?'<div class="card empty"><h3>Could not load email</h3><p>'+esc(S.mailErr)+'</p></div>':tabs+'<div class="mgrid"><div class="mlist">'+rows+'</div>'+pane+'</div>')
}
function mailCard(id){
  const L=mailList().filter(m=>m.renewal_id===id).slice(0,6);
  return'<div class="card"><h3>Emails</h3>'+(L.length?'<div class="mini">'+L.map(m=>'<button class="mrow'+(m.direction==="in"&&!m.read_at?" unr":"")+'" data-a="mailgo" data-v="'+m.id+'"><i class="mdot"></i><span><b>'+esc(m.direction==="in"?"Reply from "+(m.from_addr||"?"):"Sent to "+(m.to_addr||"?"))+'</b><small>'+esc(m.subject||"")+'</small></span><time>'+ago(m.created_at)+'</time></button>').join("")+'</div>':'<p class="sub">No emails yet. Use Tools, Email to send one. Replies are filed here.</p>')+'</div>'}
function replyOpen(m){
  if(!m)return;const out=m.direction==="out";const to=out?(m.to_addr||""):((m.from_addr||"").replace(/^.*<([^>]+)>.*$/,"$1"));
  let sj=m.subject||"";if(!out&&!/^re:/i.test(sj))sj="Re: "+sj;
  S.em={kind:"reply",id:m.renewal_id||"",mid:m.message_id||""};
  $("#layer").innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card em"><h3 style="font-size:18px">'+(out?"Follow up":"Reply")+'</h3><label class="fld">To<input id="em-to" value="'+esc(to)+'"></label><label class="fld">Subject<input id="em-s" value="'+esc(sj)+'"></label><label class="fld">Message<textarea id="em-b">'+esc("\n\n---\n"+String(m.body||"").split("\n").slice(0,20).map(l=>"> "+l).join("\n"))+'</textarea></label><div class="msg" id="em-m"></div><div class="row"><button class="btn pri" data-a="emsend">Send now</button><button class="btn" data-a="emcopy">Copy email</button><button class="btn" data-a="closedlg">Close</button></div></div></div>';
  const b=$("#em-b");if(b){b.focus();b.setSelectionRange(0,0)}
}
function linkMail(id){
  const v=prompt("Enter the renewal ID or the company name to link this email to:");if(!v)return;
  const q=v.trim().toLowerCase(),r=[...S.rn.values()].find(x=>x.id.toLowerCase()===q||(x.ref||"").toLowerCase()===q)||[...S.rn.values()].find(x=>(x.name||"").toLowerCase().includes(q));
  if(!r){toast("No renewal matches that");return}
  const m=mailList().find(x=>x.id===id);if(m)m.renewal_id=r.id;render();
  Promise.resolve(window.__nmi.sb.from("email_log").update({renewal_id:r.id}).eq("id",id)).then(x=>{if(x.error){if(m)m.renewal_id=null;render();toast("Could not link it")}else toast("Linked to "+r.name)})
}
function logInOpen(){
  $("#layer").innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card em"><h3 style="font-size:18px">Log a received email</h3><p class="sub">Use this for mail that reached a normal mailbox. Paste the sender, subject and message.</p><label class="fld">From<input id="li-f" placeholder="hr@company.com"></label><label class="fld">Subject<input id="li-s"></label><label class="fld">Renewal ID or company (optional)<input id="li-r" placeholder="NMI-C-1001"></label><label class="fld">Message<textarea id="li-b"></textarea></label><div class="msg" id="em-m"></div><div class="row"><button class="btn pri" data-a="maillogsave">Save to inbox</button><button class="btn" data-a="closedlg">Close</button></div></div></div>'
}
async function logInSave(){
  const f=$("#li-f").value.trim(),sj=$("#li-s").value.trim(),b=$("#li-b").value,rr=$("#li-r").value.trim().toLowerCase(),m=$("#em-m");
  if(!f||!sj){m.textContent="Add the sender and subject.";return}
  const r=rr?([...S.rn.values()].find(x=>x.id.toLowerCase()===rr||(x.ref||"").toLowerCase()===rr)||[...S.rn.values()].find(x=>(x.name||"").toLowerCase().includes(rr))):null;
  if(rr&&!r){m.textContent="No renewal matches that.";return}
  if(!r&&!["admin","head","cao"].includes((window.__nmiUser||{}).role)){m.textContent="Choose the renewal this email is about.";return}
  const x=await window.__nmi.sb.from("email_log").insert({renewal_id:r?r.id:null,direction:"in",kind:"reply",from_addr:f,subject:sj,body:b,sent_by:S.me.id});
  if(x.error){m.textContent="Could not save it. You may have view-only access.";return}
  $("#layer").innerHTML="";toast("Saved to the inbox");loadMail()
}

/* ---------- notifications ---------- */
function notes(){
  const me=S.me.id,p=prof(),C=cfg(),o=[],rows=allRows("").filter(x=>x.r.kind==="corp");
  rows.forEach(x=>{const r=x.r;
    if(x.st==="returned"&&r.by===me)o.push({k:"warn",id:r.id,t:"Returned to you: "+r.name,s:(x.dec&&x.dec.note)||"Rework it and submit again."});
    if(canDecide()&&pend(x)&&(p.role==="cao"||x.s.top<=C.headMax))o.push({k:"warn",id:r.id,t:"Waiting for your decision: "+r.name,s:pc(x.s.disc)+" discount · "+nameOf(r.by)});
    if(canDecide()&&x.st!=="approved"&&x.st!=="rejected"&&!(S.of.get(r.by)&&S.of.get(r.by).role==="officer"))o.push({k:"warn",id:r.id,t:"Needs an officer: "+r.name,s:(r.rq!=null?pc(r.rq)+" discount requested. ":"")+"Open it to assign an officer."});
    if(r.asg&&r.asg.to===me&&r.asg.by!==me&&x.st==="draft"&&Date.now()-(Date.parse(r.asg.at)||0)<7*864e5)o.push({k:"warn",id:r.id,t:"Assigned to you: "+r.name,s:"By "+nameOf(r.asg.by)+" · "+ago(r.asg.at)});
    if(x.st==="draft"&&r.by===me&&Date.now()-(Date.parse(r.updatedAt)||0)>7*864e5)o.push({k:"info",id:r.id,t:"Draft not submitted: "+r.name,s:"Last edited "+ago(r.updatedAt)});
    if(x.days>=0&&x.days<=14&&x.st!=="approved"&&x.st!=="rejected")o.push({k:x.days<=7?"crit":"warn",id:r.id,t:r.name+" renews "+(x.days===0?"today":"in "+x.days+" days"),s:"Status: "+STAT[x.st]})});
  mailList().filter(m=>m.direction==='in'&&!m.read_at).slice(0,5).forEach(m=>o.push({k:'warn',id:'',inbox:m.id,t:'Reply from '+(m.from_addr||'a client'),s:m.subject||'(no subject)'}));
  const w={crit:0,warn:1,info:2};return o.sort((a,b)=>w[a.k]-w[b.k]).slice(0,14)}
function bellDraw(){
  const n=notes(),c=$("#bc"),pn=$("#bellp");if(!c)return;c.hidden=!n.length;c.textContent=n.length>9?"9+":n.length;
  if(S.bell){pn.hidden=false;pn.innerHTML='<h4>Needs your attention</h4><ul>'+(n.length?n.map(i=>'<li><button '+(i.inbox?'data-a="mailgo" data-v="'+i.inbox+'"':'data-open="'+esc(i.id)+'"')+'><i class="dot '+i.k+'"></i><span><b>'+esc(i.t)+'</b><small>'+esc(i.s)+'</small></span></button></li>').join(""):'<li style="padding:14px;color:var(--ink)">You are all caught up.</li>')+'</ul>'}else pn.hidden=true}
document.addEventListener("click",e=>{if(S.bell&&!e.target.closest("#bellp,#bell")){S.bell=false;bellDraw()}else if(S.bell&&e.target.closest("#bellp [data-open]")){S.bell=false;setTimeout(bellDraw,0)}});

/* ---------- help ---------- */
function helpOpen(){$("#layer").innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card hlp"><h3 style="font-size:18px">Help and shortcuts</h3><p class="sub"><button class="link" data-a="helpguide">Open the full user guide</button></p><dl><dt>Ctrl K or /</dt><dd>Search renewals, officers, pages and actions</dd><dt>?</dt><dd>Open this help</dd><dt>Smart views</dt><dd>One click filters the corporate list, with live counts in the sidebar</dd><dt>Bell</dt><dd>Renewals that need your decision, rework or attention</dd><dt>Ready to submit</dt><dd>The checklist at the top of a renewal shows what is still missing</dd><dt>Renew for next year</dt><dd>In Tools on any renewal. Last year\'s new premium becomes the current premium</dd><dt>Email</dt><dd>Tools, Email. Drafts for the Head, the CAO, the officer or the client</dd></dl><div class="row"><button class="btn pri" data-a="closedlg">Got it</button></div></div></div>'}

/* ---------- draft autosave ---------- */
let adT=0;
document.addEventListener("input",e=>{
  if(!e.target.closest||!e.target.closest("#drawer")||S.open!=="new"||!S.draft||S.draft.prev)return;
  clearTimeout(adT);adT=setTimeout(()=>{try{if(!$("#nm"))return;const f=readForm();if(!f.name&&!f.ref)return;localStorage.setItem("nmi-draft",JSON.stringify({at:Date.now(),f}))}catch(x){}},800)});
function draftRestore(){try{const d=JSON.parse(localStorage.getItem("nmi-draft")||"null");if(d&&Date.now()-d.at<7*864e5&&d.f&&d.f.kind==="corp"){S.draft={...S.draft,...d.f,by:S.me.id};toast("Restored your unsaved draft")}}catch(e){}}
document.addEventListener("input",e=>{if(e.target.closest&&e.target.closest("#layer")&&/^em-/.test(e.target.id||""))emUpd()});
document.addEventListener("keydown",e=>{if(e.key==="?"&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||"")&&!$("#palq")){e.preventDefault();helpOpen()}});

function welcomeDialog(){
  const r=(window.__nmiUser||{}).role,steps={officer:[["New renewal","Use + New corporate renewal. Enter each plan's members and premiums, then pick every factor behind the discount."],["Rationale","Back each factor with evidence and its share of the discount. The shares must add up to the rate."],["Submit","The checklist at the top shows what is missing. Submit when it is complete and the Head is notified."],["Find things fast","Press Ctrl or ⌘ + K to search anything. Press ? for help."]],
   head:[["Approvals","Open Approvals to see what is waiting for you, with the rationale and who worked on it."],["Decide","Approve, return for rework, reject, or send to the CAO when a rate is above your limit."],["Overview","The dashboard shows discounts over time, by plan and by factor."],["Find things fast","Press Ctrl or ⌘ + K to search anything. Press ? for help."]],
   cao:[["Escalations","Renewals above the Head's limit arrive in Approvals marked With CAO."],["Decide","Your decision is final. Add a note so officers know why."],["Overview","Use the filters to compare discounts by plan, officer, factor and period."],["Audit log","The Audit log shows every change and who made it."]],
   admin:[["Invite your team","Go to Team & settings → Invite a user. They sign in with that exact email."],["Roles and access","Assign roles, or deactivate someone to remove their access at once."],["Audit log","See every addition, change and deletion, with who did it."],["Find things fast","Press Ctrl or ⌘ + K to search anything. Press ? for help."]]}[r]||[];
  $("#layer").innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card" style="width:min(520px,100%)"><h3 style="font-size:20px">Welcome to the renewal discount desk</h3><p class="sub">A quick tour for '+esc((ROLE[r]||"your role").toLowerCase())+'s.</p><ol class="tour">'+steps.map((s,i)=>'<li><i>'+(i+1)+'</i><span><b>'+esc(s[0])+'</b><small>'+esc(s[1])+'</small></span></li>').join("")+'</ol><div class="row"><button class="btn pri" data-a="closedlg">Got it</button></div></div></div>'}
function profileDialog(first){
  const p=prof(),ed=S.me.canEdit,layer=$("#layer");
  const titles=[["Actuarial Officer","officer"],["Senior Actuarial Officer","officer"]].concat(ed?[["Actuarial Head","head"],["Chief Actuarial Officer","cao"]]:[]).concat(isAdmin()?[["System Administrator","admin"]]:[]);
  layer.innerHTML='<div class="dlg" role="dialog" aria-modal="true"><div class="card"><h3 style="font-size:18px">'+(first?'Welcome. Set up your profile':'Your profile')+'</h3><p class="sub">Your name is stamped on every discount you prepare, edit or decide.</p>'+
   '<label class="fld">Full name<input id="pn" value="'+esc(p?p.name:S.me.name)+'" maxlength="60"></label><label class="fld">Role<select id="pt">'+titles.map(t=>'<option'+((p&&p.title===t[0])?' selected':'')+'>'+t[0]+'</option>').join("")+'</select></label>'+
   '<label class="fld">Work email (used to address emails to you)<input id="pe" type="email" maxlength="120" value="'+esc(p&&p.email||"")+'" placeholder="name@nationwidemedical.example"></label>'+(ed?'':'<p class="sub">Actuarial Head and CAO roles can approve discounts, so they need Editor access.</p>')+'<div class="msg" id="pm"></div><div class="row"><button class="btn pri" data-a="saveprof">Save profile</button><button class="btn" data-a="closedlg">'+(first?'Later':'Cancel')+'</button></div></div></div>';
}
async function saveProfile(){
  const n=$("#pn").value.trim(),t=$("#pt").value,em=$("#pe").value.trim(),m=$("#pm"),role=/Chief/.test(t)?"cao":/Head/.test(t)?"head":"officer";
  if(n.length<2){m.textContent="Enter your full name.";return}
  if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){m.textContent="That email address doesn't look right.";return}
  if(role!=="officer"&&!S.me.canEdit){m.textContent="That role needs Editor access.";return}
  if(!db||!S.me.id){m.textContent="Profiles can't be saved right now.";return}
  try{const old=prof();await db.doc("officers/"+S.me.id).set({...(old||{}),name:n,title:t,role,email:em,joined:old&&old.joined||nowISO()});$("#layer").innerHTML="";toast("Profile saved");render()}catch(e){m.textContent="Could not save. You may have view-only access."}
}
async function askAI(){
  if(!sampleApi||S.aiBusy)return;const rows=view(),A=act(rows),cur=sum(A.map(x=>x.s),"cur"),nw=sum(A.map(x=>x.s),"newp"),m=monthAgg(A);
  const data={renewals:A.length,currentPremium:Math.round(cur),premiumAfterDiscount:Math.round(nw),avgDiscountPct:+(cur?(cur-nw)/cur*100:0).toFixed(2),awardedValue:Math.round(sum(A.filter(x=>x.st==="approved").map(x=>x.s),"dv")),pending:A.filter(pend).length,headAuthorityPct:cfg().headMax,targetLossRatioPct:cfg().lrT,avgLossRatioPct:(()=>{let p=0,c=0;A.forEach(x=>x.s.use.forEach(u=>{if(u.lr!=null){p+=u.p;c+=u.p*u.lr}}));return p?+(c/p).toFixed(1):null})(),
    byMonth:Object.keys(m).sort().map(k=>({month:k,renewals:m[k].n,avgRatePct:+(m[k].cur?m[k].dv/m[k].cur*100:0).toFixed(2),discountValue:Math.round(m[k].dv)})),insights:insights(rows).map(i=>i.ttl+": "+i.txt),
    top:[...A].sort((a,b)=>b.s.dv-a.s.dv).slice(0,5).map(x=>({name:x.r.name,discountPct:+x.s.disc.toFixed(1),lossRatioPct:x.s.lr==null?null:+x.s.lr.toFixed(1),value:Math.round(x.s.dv),status:x.st,factors:(x.r.rf||[]).map(k=>RNAME[k])}))};
  S.aiBusy=true;S.ai="Thinking…";render();
  try{await sampleApi("You are a senior health-insurance actuary advising the Actuarial Head at a private health insurer in Ghana. Figures are in Ghana cedis (GHS). Using only the data below, write 5 short bullet points on how renewal discounts are trending over time and what to do about it. Be specific, name clients where useful, plain language, no preamble, no markdown headings.\n\n"+JSON.stringify(data),{onText:({text})=>{S.ai=text;const o=$("#aiout");if(o)o.textContent=text}})}
  catch(e){S.ai=e&&e.text||({not_granted:"Claude access wasn't allowed for this page.",rate_limited:"Too many requests just now. Try again shortly."}[e&&e.code]||"Commentary isn't available right now.")}
  S.aiBusy=false;render();
}

/* ---------- render ---------- */
function render(){if(rafId)return;rafId=requestAnimationFrame(()=>{rafId=0;paint()})}
function paint(){
  $("#side").innerHTML=sideHTML();
  const live=$("#live"),ok=!S.err&&S.L.rn;live.classList.toggle("off",!ok);$("#livet").textContent=S.err?"Offline":S.L.rn?"Live · "+new Date(S.last).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"}):"Connecting";
  sbDraw();bellDraw();
  const m=$("#main");let h="";
  if(S.err==="nodb")h='<div class="card empty"><h3>Can\'t reach the database</h3><p>The database did not respond. Check your connection and refresh the page.</p></div>';
  else if(!S.L.rn)h='<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  else{const samp=[...S.rn.values()].some(r=>r.sample);
    h=(samp?'<div class="banner"><b>Sample data.</b> The renewals and officers shown here are examples. Editors can remove them in Team & settings.</div>':'')+
      (!canWrite()&&S.me.write===false?'<div class="banner"><b>Read only.</b> Ask the artifact owner for Contributor access to edit renewals, or Editor access to approve.</div>':'')+
      ({dash:dashHTML,corp:()=>listHTML("corp"),ind:()=>listHTML("ind"),time:timeHTML,pipe:pipeHTML,appr:apprHTML,act:activityHTML,team:teamHTML,audit:auditHTML,inbox:inboxHTML,help:helpPage}[S.view]||dashHTML)()}
  const ae=document.activeElement,keep=ae&&m.contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)&&!ae.hasAttribute("data-f");
  if(!(keep&&S.view==="appr"))m.innerHTML=h;
  const fs=$("#fslot");if(fs)fs.innerHTML=filtersHTML();
  const ao=$("#aiout");if(ao)ao.textContent=S.ai;
  if(S.L.rn&&S.L.of&&S.me.id&&!prof()&&!S.profAsked&&canWrite()){S.profAsked=true;profileDialog(true)}
  if(S.L.rn&&S.L.of&&prof()&&!S.welcomed){S.welcomed=true;try{if(!localStorage.getItem('nmi-welcome-'+S.me.id)){localStorage.setItem('nmi-welcome-'+S.me.id,'1');welcomeDialog()}}catch(e){}}
  drawDrawer(false);
}

/* ---------- events ---------- */
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-a]"),o=e.target.closest("[data-open]");
  if(o&&!a){e.preventDefault();S.open=o.getAttribute("data-open");S.draft=null;document.body.classList.remove("nav-open");drawDrawer(true);return}
  if(o&&a&&a.contains(o)===false&&o.contains(a)&&a.getAttribute("data-a")!=="bsel"){e.preventDefault();S.open=o.getAttribute("data-open");S.draft=null;drawDrawer(true);return}
  if(!a)return;const v=a.getAttribute("data-v"),act_=a.getAttribute("data-a");
  switch(act_){
    case"menu":document.body.classList.toggle("nav-open");$("#scrim").classList.toggle("on",document.body.classList.contains("nav-open"));break;
    case"nav":S.view=v;S.sv="";S.open=null;S.f.flag="";document.body.classList.remove("nav-open");render();drawDrawer(true);window.scrollTo(0,0);break;
    case"usesum":{const f=readForm(),t=f.rf.reduce((a,k)=>a+(f.rc[k]||0),0);PLANS.forEach(([k])=>{const e=$("#pd-"+k);if(e)e.value=String(+t.toFixed(1))});recalc();break}
    case"seg":S.f.seg=v;render();break;
    case"reset":S.sv="";S.f={seg:S.f.seg,plan:"",st:"",of:"",win:"",band:"",lrb:"",rf:"",q:"",flag:""};$("#q").value="";render();break;
    case"flag":S.sv="";S.f.flag=v;if(v&&S.view==="dash")S.view=S.f.seg==="ind"?"ind":"corp";render();break;
    case"offilter":S.f.of=v;render();break;
    case"sort":{const s=S.sort[a.getAttribute("data-kind")];if(s.k===v)s.d*=-1;else{s.k=v;s.d=1}render();break}
    case"new":if(!canWrite())return toast("You need Contributor access to create renewals.");document.body.classList.remove("nav-open");S.open="new";S.draft=v==="corp"?{kind:"corp",ref:"",name:"",sector:"",start:"",plans:{},rf:[],rn:{},rt:"",by:S.me.id}:{kind:"ind",ref:"",name:"",start:"",plan:"ESS",prem:0,disc:null,rf:[],rn:{},rt:"",by:S.me.id};S.pt="ESS";if(v==="corp")draftRestore();drawDrawer(true);break;
    case"close":S.open=null;S.draft=null;document.body.classList.remove("nav-open");$("#scrim").classList.remove("on");drawDrawer(true);break;
    case"save":save(false);break;case"submit":save(true);break;
    case"del":if(a.dataset.sure){const id=S.open,snap=S.rnAll.get(id),dsn=S.dc.get(id);db.doc("renewals/"+id).delete().then(()=>db.doc("decisions/"+id).delete()).then(()=>{S.open=null;drawDrawer(true);undoToast("Renewal deleted.",()=>undoDel([[id,snap,dsn]]));render()}).catch(()=>toast("Could not delete"))}else{a.dataset.sure=1;a.textContent="Click again to delete"}break;
    case"dec":decide(v,($("#dnote")||{}).value||"",S.open,$("#dmsg"));break;
    case"qd":{const id=a.getAttribute("data-id");decide(v,($("#n-"+CSS.escape(id))||{}).value||"",id,$("#m-"+CSS.escape(id)));break}
    case"note":{const t=($("#nt").value||"").trim(),r=S.rn.get(S.open);if(!t||!r||!canWrite())break;db.doc("renewals/"+r.id).update({notes:[...(r.notes||[]),{at:nowISO(),by:S.me.id,text:t.slice(0,600)}].slice(-60)}).then(()=>{$("#nt").value=""}).catch(()=>toast("Could not post"));break}
    case"ptab":S.pt=v;PLANS.forEach(([k])=>{$("#pnl-"+k).hidden=k!==v;$("#tab-"+k).setAttribute("aria-selected",String(k===v))});break;
    case"rchip":{const on=a.getAttribute("aria-pressed")!=="true";a.setAttribute("aria-pressed",String(on));$("#rnw-"+v).hidden=!on;const ta=$("#rn-"+v);
      if(on&&v==="loss_ratio"&&!ta.value.trim()){const r=curRec(),f=readForm(),sm=sumOf({...r,...f},"");if(sm.lr!=null)ta.value="Loss ratio "+pc(sm.lr)+(sm.ps.length>1?" overall ("+sm.ps.filter(u=>u.lr!=null).map(u=>u.k+" "+pc(u.lr,0)).join(", ")+")":"")+" against a target of "+pc(cfg().lrT,0)+". "}
      if(on)ta.focus();recalc();break}
    case"applyall":{const v2=$("#allr").value;if(v2==="")break;PLANS.forEach(([k])=>{$("#pd-"+k).value=v2});recalc();break}
    case"lrcats":{const f=readForm(),w=catLR((f.plans||{})[v]);if(w==null){toast("Enter a loss ratio for at least one cover type first");break}$("#lr-"+v).value=w.toFixed(1);recalc();toast(v+" loss ratio set to "+w.toFixed(1)+"% from its cover types");break}
    case"fillr":{const k=v,p=num($("#r-"+k+"-P").value);if(!p){toast("Enter the principal rate first");break}const cp=num($("#c-"+k+"-P").value);CATS.forEach(([c],i)=>{if(i){$("#r-"+k+"-"+c).value=Math.round(p*(1+0.7*i)/10)*10;if(cp)$("#c-"+k+"-"+c).value=Math.round(cp*(1+0.7*i)/10)*10}});recalc();break}
    case"renewnext":{const r=S.rn.get(S.open);if(!r||!canWrite())break;S.draft=renewalOf(r);S.open="new";S.pt=(PLANS.find(([k])=>S.draft.plans[k])||["ESS"])[0];drawDrawer(true);toast("Draft for "+fd(S.draft.start)+" created. Current premium is last year's new premium. Enter the renewal premium, then add the rationale.");break}
    case"pg":S.pg=Math.max(0,(S.pg||0)+Number(a.dataset.v));render();window.scrollTo({top:0});break;
    case"tlall":S.tlAll=true;render();break;
    case"setactive":{const id=a.dataset.id,on=a.dataset.v==="1",o=S.of.get(id);if(!o)break;if(!on&&!confirm("Deactivate "+o.name+"? They will lose access immediately. You can reactivate them at any time."))break;
      db.doc("officers/"+id).set({...o,active:on}).then(()=>{toast(o.name+(on?" reactivated":" deactivated"));render()}).catch(er=>toast((er&&er.message)||"Could not change access"));break}
    case"auditrefresh":S.auditAt=0;render();break;
    case"report":reportOpen(S.open);break;case"rptclose":reportClose();break;case"rptprint":setTimeout(()=>window.print(),30);break;case"rptcopy":reportCopy();break;
    case"rptcsv":{const r=S.rn.get(S.rpt)||S.rnAll.get(S.rpt);if(r)saveSchedule(schedRows(r,STAT[enrich(r,"").st]),"renewal-report-"+String(r.ref).replace(/[^A-Za-z0-9-]/g,"")+"-"+today());break}
    case"bsched":scheduleCSV(new Set(bulkIds()));break;
    case"print":document.body.classList.add("printing");setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove("printing"),500)},50);break;
    case"signout":fetch("/auth/signout",{method:"POST"}).finally(()=>location.assign("/login"));break;
    case"emsend":{const m=$("#em-m"),b=a;b.disabled=true;m.textContent="Sending…";
      fetch("/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({to:$("#em-to").value,subject:$("#em-s").value,text:$("#em-b").value,renewalId:emRid(),kind:S.em&&S.em.kind,inReplyTo:S.em&&S.em.mid})})
       .then(r=>r.json().then(j=>({ok:r.ok,j}))).then(({ok,j})=>{b.disabled=false;if(!ok){m.textContent=j.error||"Could not send.";return}
         const r=S.rn.get(emRid()),kd=S.em.kind;if(r)logWrite(r.id,{at:nowISO(),by:S.me.id,act:"Email sent: "+((EMK.find(k=>k[0]===kd)||[])[1]||"Email"),d:"To "+$("#em-to").value.trim()}).then(()=>emFlag(r,kd)).catch(()=>{});loadMail();
         $("#layer").innerHTML="";toast("Email sent")}).catch(()=>{b.disabled=false;m.textContent="Could not reach the server."});break}
    case"invite":{const n=($("#iv-n").value||"").trim(),e=($("#iv-e").value||"").trim().toLowerCase(),ro=$("#iv-r").value,m=$("#iv-m");
      if(n.length<2)return m.textContent="Enter the officer's name.";if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return m.textContent="Enter a valid email.";
      if([...S.of.values()].some(o=>(o.email||"").toLowerCase()===e))return m.textContent="That email is already on the team.";
      const id=slug(n.toLowerCase())+"-"+Math.random().toString(36).slice(2,6);
      db.doc("officers/"+id).set({name:n,email:e,role:ro,title:ROLE[ro],joined:nowISO()}).then(()=>{toast(n+" added. Ask them to sign in with "+e);render()}).catch(er=>{m.textContent=(er&&er.message)||"Could not add them."});break}
    case"setrole":{const id=a.dataset.id,ro=a.dataset.role,o=S.of.get(id);if(!o)break;db.doc("officers/"+id).set({...o,role:ro,title:ROLE[ro]}).then(()=>{toast("Role updated");render()}).catch(er=>toast((er&&er.message)||"Could not change the role"));break}
    case"rmofficer":{const id=a.dataset.id;if(!a.dataset.sure){a.dataset.sure=1;a.textContent="Tap again to remove";break}db.doc("officers/"+id).delete().then(()=>{toast("Removed from the team");render()}).catch(er=>toast((er&&er.message)||"Could not remove"));break}
    case"loadsample":{a.disabled=true;toast("Loading sample data…");fetch("/desk/sample.json").then(r=>r.json()).then(async d=>{for(const [id,o] of Object.entries(d.officers))await db.doc("officers/"+id).set(o);for(const [id,r] of Object.entries(d.renewals))await db.doc("renewals/"+id).set(r);for(const [id,x] of Object.entries(d.decisions))await db.doc("decisions/"+id).set(x);toast("Sample data loaded");render()}).catch(er=>{a.disabled=false;toast((er&&er.message)||"Could not load sample data")});break}
    case"sbopen":S.view="team";S.open=null;document.body.classList.remove("nav-open");render();drawDrawer(true);setTimeout(()=>{const e=$("#sb-p");if(e)e.scrollIntoView({block:"center"})},150);break;
    case"sbsave":{const p=($("#sb-p").value||"").trim();if(!/^[a-z0-9]{12,40}$/.test(p))return toast("Enter the project ID, for example from your Supabase project URL.");const nb={project:p,on:true,auto:$("#sb-a").checked};db.doc("settings/main").set({...cfg(),sb:nb}).then(()=>{S.cfg={...cfg(),sb:nb};sbSync(true)}).catch(()=>toast("Only Editors can save settings."));break}
    case"sbsync":sbSync(true);break;
    case"sboff":db.doc("settings/main").set({...cfg(),sb:{...sbc(),on:false}}).then(()=>{S.cfg={...cfg(),sb:{...sbc(),on:false}};sbDraw();render();toast("Supabase sync is off")}).catch(()=>toast("Only Editors can save settings."));break;
    case"email":emailOpen(v||undefined);break;
    case"emkind":emailOpen(v);break;
    case"mailcheck":toast("Checking your mailbox…");mailCheck(true);break;
    case"msgnew":composeOpen();break;
    case"msgto":composeOpen({to:v});break;
    case"emadd":{const t=$("#em-to"),L=t.value.split(",").map(z=>z.trim()).filter(Boolean),i=L.findIndex(z=>z.toLowerCase()===v.toLowerCase());if(i>=0)L.splice(i,1);else L.push(v);t.value=L.join(", ");a.classList.toggle("on",i<0);emUpd();break}
    case"gorq":{const e=$("#rq");if(e){e.scrollIntoView({block:"center",behavior:"smooth"});e.focus()}break}
    case"assign":assignNow();break;
    case"mailreq":mailToRequest(S.mailSel);break;
    case"helpguide":$("#layer").innerHTML="";S.view="help";S.open=null;render();drawDrawer(true);window.scrollTo(0,0);break;
    case"tour":welcomeDialog();break;
    case"hcopy":{const t=helpReport();try{navigator.clipboard.writeText(t).then(()=>toast("Copied. Paste it into an email or message."))}catch(e){toast("Copy was blocked")}break}
    case"bsel":{if(a.checked)S.bulk.add(v);else S.bulk.delete(v);render();break}
    case"bsall":{const ids=pageRows(sortRows(view({seg:"corp"}),"corp"),"corp").map(x=>x.r.id),all=ids.every(i=>S.bulk.has(i));ids.forEach(i=>all?S.bulk.delete(i):S.bulk.add(i));render();break}
    case"bclear":S.bulk.clear();render();break;
    case"bcsv":csv("corp",new Set(bulkIds()));break;
    case"bown":{const o=$("#bo").value,ids=bulkIds();if(!o||!ids.length)break;if(!canDecide()){toast("Only an Actuarial Head or the CAO can assign work.");break}toast("Assigning…");(async()=>{let n=0;for(const id of ids){try{await logWrite(id,{at:nowISO(),by:S.me.id,act:"Assigned",d:"To "+nameOf(o)});await db.doc("renewals/"+id).update({by:o,asg:{to:o,by:S.me.id,at:nowISO()},contrib:[...new Set([...((S.rnAll.get(id)||{}).contrib||[]),o])]});n++}catch(e){}}S.bulk.clear();toast("Reassigned "+n+" of "+ids.length+" to "+nameOf(o));render()})();break}
    case"bdel":{if(!a.dataset.sure){a.dataset.sure=1;a.textContent="Click again to delete";break}const ids=bulkIds(),snaps=ids.map(id=>[id,S.rnAll.get(id),S.dc.get(id)]);(async()=>{let n=0;for(const id of ids){try{await db.doc("renewals/"+id).delete();await db.doc("decisions/"+id).delete().catch(()=>{});n++}catch(e){}}S.bulk.clear();render();if(n)undoToast("Deleted "+n+(n>1?" renewals.":" renewal."),()=>undoDel(snaps));else toast("Could not delete")})();break}
    case"svsave":{const n=(prompt("Name this view:")||"").trim().slice(0,30);if(!n)break;const l=svList().filter(x=>x.n!==n);l.unshift({n,f:{...S.f}});svStore(l);render();toast("View saved");break}
    case"svapply":{const x=svList()[Number(v)];if(!x)break;S.f={...S.f,...x.f};S.sv="";const q=$("#q");if(q)q.value=S.f.q||"";render();break}
    case"svdel":{const l=svList();l.splice(Number(v),1);svStore(l);render();break}
    case"mailgo":S.view="inbox";S.mailSel=Number(v);S.bell=false;render();bellDraw();markRead(S.mailSel,true);break;
    case"mailsel":S.mailSel=Number(v);render();markRead(S.mailSel,true);break;
    case"mailf":S.mailF=v;S.mailSel=null;render();break;
    case"mailrefresh":loadMail(true);toast("Refreshing…");break;
    case"mailunread":markRead(S.mailSel,false);break;
    case"mailreply":replyOpen(mailList().find(m=>m.id===S.mailSel));break;
    case"maillink":linkMail(S.mailSel);break;
    case"maillogopen":logInOpen();break;
    case"maillogsave":logInSave();break;
    case"mailopenr":S.open=v;S.draft=null;drawDrawer(true);break;
    case"emcopy":emCopy();break;
    case"emlog":emLog();break;
    case"bell":S.bell=!S.bell;bellDraw();break;
    case"help":helpOpen();break;
    case"memo":copyMemo();break;
    case"memosave":{const r=S.rn.get(S.open);if(!r||!dlApi)break;dlApi.save({filename:"memo-"+slug(r.ref)+".txt",data:memoText(r)}).then(()=>toast("Saved")).catch(()=>{});break}
    case"sv":{const d=SV.find(z=>z[0]===v);if(!d)break;S.f=svF(d[2]);S.sv=v;S.view="corp";S.open=null;const q=$("#q");if(q)q.value="";document.body.classList.remove("nav-open");$("#scrim").classList.remove("on");render();drawDrawer(true);window.scrollTo(0,0);break}
    case"pal":document.body.classList.remove("nav-open");$("#scrim").classList.remove("on");palOpen();break;
    case"rail":{const on=document.body.classList.toggle("rail");try{localStorage.setItem("nmi-rail",on?"1":"")}catch(e){}render();break}
    case"theme":{const h=document.documentElement,dark=h.dataset.theme==="dark"||(!h.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches),n=dark?"light":"dark";h.setAttribute("data-theme",n);try{localStorage.setItem("nmi-theme",n)}catch(e){}render();break}
    case"csv":csv(v||"");break;
    case"ai":askAI();break;
    case"profile":document.body.classList.remove("nav-open");profileDialog(!prof());break;
    case"saveprof":saveProfile();break;
    case"closedlg":$("#layer").innerHTML="";break;
    case"savecfg":{const m=$("#cfgmsg"),hm=num($("#s-m").value),cp=num($("#s-c").value),lt=num($("#s-l").value);if(lt<=0||lt>200){m.textContent="Target loss ratio must be between 1% and 200%.";break}if(cp<=0||hm<0||hm>cp){m.textContent="Head authority must be between 0 and the maximum.";break}
      db.doc("settings/main").set({...cfg(),headMax:hm,cap:cp,lrT:lt}).then(()=>toast("Settings saved")).catch(()=>{m.textContent="Only Editors can save settings."});break}
    case"nologo":db.doc("settings/main").set({...cfg(),logo:""}).then(()=>toast("Logo removed"));break;
    case"rmsample":if(a.dataset.sure)removeSample();else{a.dataset.sure=1;a.textContent="Click again to confirm"}break;
  }
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.f){S.f[t.dataset.f]=t.value;render();return}
  if(t.id==="logo"&&t.files[0]&&assetsApi){assetsApi.upload(t.files[0]).then(r=>db.doc("settings/main").set({...cfg(),logo:r.id})).then(()=>toast("Logo updated")).catch(er=>toast(er&&er.code==="unsupported_type"?"Use a PNG, SVG, JPEG or WebP image":"Upload failed"))}
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="q"){clearTimeout(t._t);t._t=setTimeout(()=>{S.f.q=t.value.trim();render()},160);return}
  if(t.id==="scen"){S.scen=num(t.value);render();return}
  if(t.closest&&t.closest("#drawer"))recalc();
});
async function removeSample(){
  try{for(const r of [...S.rn.values()].filter(r=>r.sample)){await db.doc("renewals/"+r.id).delete();await db.doc("decisions/"+r.id).delete()}
    for(const [id,o] of S.of)if(o.sample)await db.doc("officers/"+id).delete();toast("Sample data removed")}catch(e){toast("Could not remove everything")}
}

/* ---------- boot ---------- */
function err(e){S.err=(e&&e.code)||"error";render()}
function touch(k){S.L[k]=1;S.last=Date.now();S.err="";render();if(S.L.rn&&S.L.dc&&S.L.of&&S.L.cfg)sbSoon()}
async function boot(){
  render();
  const c=window.claude;
  if(!c||!c.use){S.err="nodb";render();return}
  const [dbx,usr,as,dl,sm]=await Promise.all([c.use("db"),c.use("user"),c.use("assets"),c.use("downloads"),c.use("sample")].map(p=>p.catch(()=>null)));
  db=dbx;assetsApi=as;dlApi=dl;sampleApi=sm;
  if(!db){S.err="nodb";render();return}
  if(usr){try{const me=await usr.me();S.me.id=me.id;S.me.name=me.name||"";S.me.canEdit=!!me.canEdit;S.me.write=await usr.can("data.write")}catch(e){}}
  setTimeout(()=>{if(!S.L.rn){S.err="slow";render()}},10000);
  db.collection("renewals").onSnapshot(sn=>{S.rnAll=new Map(sn.docs.map(d=>[d.id,Object.assign({id:d.id},d.data())]).filter(e=>e[1].kind!=="ind"));applyVis();touch("rn")},err);
  db.collection("decisions").onSnapshot(sn=>{S.dc=new Map(sn.docs.map(d=>[d.id,d.data()]));touch("dc")},err);
  db.collection("officers").onSnapshot(sn=>{S.of=new Map(sn.docs.map(d=>[d.id,d.data()]));applyVis();touch("of")},err);
  db.doc("settings/main").onSnapshot(s=>{S.cfg=s.exists?s.data():null;applyVis();touch("cfg")},err);
  setInterval(render,30000);loadMail();emStatus();setInterval(()=>{if(!document.hidden){loadMail();mailCheck()}},20000);
}
window.__nmi=Object.assign(window.__nmi||{},{derive:function(id,r){
  const x=enrich(r,""),m=x.s,ts=v=>{const t=Date.parse(v);return isNaN(t)?new Date().toISOString():new Date(t).toISOString()};
  return{ref:r.ref||id,company:r.name||"",sector:r.sector||null,kind:r.kind||"corp",start_date:r.start,end_date:endOf(r.start),status:x.st,prepared_by:r.by||null,
    discount_pct:+m.disc.toFixed(3),current_premium:m.adj==null?null:Math.round(m.exp),renewal_premium:Math.round(m.cur),new_premium:Math.round(m.newp),
    loss_ratio:m.lr==null?null:+m.lr.toFixed(2),rev:r.rev||1,is_sample:!!r.sample,created_at:ts(r.createdAt),updated_at:ts(r.updatedAt||r.createdAt)}}});
boot();
})();

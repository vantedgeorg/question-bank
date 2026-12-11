/* DefendMe Question bank, copied from the DefendMe prototype. Everything runs in the browser; a student's progress
   is saved in their own browser (localStorage "dm_qb"), as in the prototype. Mounted by templates/portal/questions.html.
   Changes from the prototype: its own light/dark button is hidden (the app's theme toggle drives it), and links to
   other prototype pages (#defend, #help, ...) go to the matching app pages via window.DM_URLS. */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={};
const view=$('#view');
const toast=m=>{const t=$('#qtoast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),1800)};
const openModal=h=>{$('#sheet').innerHTML=h+'<div class="row"><button class="btn ghost" data-act="close">Close</button></div>';$('#modal').classList.add('open')};
const closeModal=()=>$('#modal').classList.remove('open');
const QB=__QB_QUESTIONS__;
const QI={"search": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>", "bulb": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z\"/></svg>", "eye": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>", "warn": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z\"/></svg>", "list": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01\"/></svg>", "check": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 9 17l-5-5\"/></svg>", "redo": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12a9 9 0 1 0 3-6.7L3 8\"/><path d=\"M3 3v5h5\"/></svg>", "mark": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\"/></svg>", "markf": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z\"/></svg>", "mic": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"2\" width=\"6\" height=\"12\" rx=\"3\"/><path d=\"M5 10a7 7 0 0 0 14 0M12 17v5\"/></svg>", "play": "<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z\"/></svg>", "sun": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>", "moon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></svg>", "next": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12h14M13 6l6 6-6 6\"/></svg>", "flip": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17 1l4 4-4 4\"/><path d=\"M3 11V9a4 4 0 0 1 4-4h14\"/><path d=\"M7 23l-4-4 4-4\"/><path d=\"M21 13v2a4 4 0 0 1-4 4H3\"/></svg>", "stop": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M18 6 6 18M6 6l12 12\"/></svg>", "back": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5M11 18l-6-6 6-6\"/></svg>", "prev": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 18l-6-6 6-6\"/></svg>", "nxt": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 18l6-6-6-6\"/></svg>", "grid": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/></svg>", "clock": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>", "target": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1.2\" fill=\"currentColor\"/></svg>", "flame": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1-3.6 2.2-4.6.3 1.8 1.2 2.8 2.3 3.1C11 9 11.5 5.6 12 3z\"/></svg>", "layers": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"7\" width=\"13\" height=\"13\" rx=\"2.5\"/><path d=\"M8 4h9.5A2.5 2.5 0 0 1 20 6.5V16\"/></svg>", "plus": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5v14M5 12h14\"/></svg>", "doc": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5M9 13h6M9 17h4\"/></svg>", "cal": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2.5\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>", "arrow": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12h14M13 6l6 6-6 6\"/></svg>", "half": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 3v18\" /><path d=\"M12 3a9 9 0 0 1 0 18z\" fill=\"currentColor\" stroke=\"none\"/></svg>"};
const QT={"T": [["Accounting", "Three statements, walk-throughs, deferred tax, leases"], ["EV and equity", "Bridges, dilution, debt-like items"], ["Valuation", "Comps, precedents, multiples by sector"], ["DCF", "FCF, WACC, terminal value, full calcs"], ["M&A", "Accretion, goodwill, deal structures"], ["LBO", "Paper LBOs, returns, debt"], ["Debt", "Credit ratios, bonds, capital structure"]], "S": [["TMT", "Technology, media and telecoms"], ["FIG", "Banks, insurers, asset managers, fintech"], ["Healthcare", "Pharma, biotech, medtech, providers"], ["Consumer & Retail", "Food and drink, apparel, e-commerce, consumer goods"], ["Industrials", "Manufacturing, aerospace, defence, autos, logistics"], ["Energy & Natural Resources", "Oil and gas, mining, utilities, renewables"], ["Real Estate", "REITs, property valuation, development"]], "P": [["M&A", "Sell-side and buy-side process, fees, deal terms"], ["ECM", "IPOs, follow-ons, rights issues, convertibles"], ["DCM", "Investment grade and high-yield bonds"], ["Restructuring", "Distress, waterfalls, UK tools"], ["Capital Advisory", "Capital structure, lenders, refinancing"]]};
const QFAQ=[["Where do the questions come from?", "They are modelled on what gets asked in real superdays and first rounds: the core technicals, then what each coverage group and desk tends to test. Every answer was checked twice and every calculation was recalculated."], ["Is it free?", "Yes, free for now. Every account includes 200 questions. An invite code unlocks the other 1,200."], ["Where should I start?", "Start with Technicals. Accounting, EV and DCF come up in almost every interview. Then move to the sector or desk you are interviewing for."], ["How do the flashcards work?", "Read the question and answer it out loud. Tap for a hint if you are stuck, then flip the card to see the model answer, the mistake most students make and how to structure your answer. Mark it “Got it” or “Review later”."], ["What is the mock interview?", "A timed round of 6, 10 or 15 questions that starts easy and gets harder. You reveal each answer and mark yourself Nailed, Partly or Missed. You get a score, a breakdown by topic and a list of what to fix."], ["Why do I mark myself?", "Interviews test how you explain, not just the final number, so no automatic checker can mark a spoken answer fairly. Be honest. Marking “Partly” is how you find the gaps."], ["Is my progress saved?", "Yes, in this browser on this device. If you switch device or clear your browser data, your progress starts again."], ["How is this different from DefendMe?", "The question bank covers what every candidate gets asked. DefendMe covers what only you get asked: the deals and bullet points on your own CV."]];
const QLV={E:'Easy',M:'Medium',H:'Hard'};
const QLIB={T:{n:'Technicals',sub:'The core questions every bank asks.'},S:{n:'Sectors',sub:'What each coverage group asks.'},P:{n:'Product groups',sub:'What each desk asks.'}};
S.qb={tab:'overview',lib:'T',topic:null,view:'home',mode:'study',diff:'All',show:'All',q:'',i:0,flip:false,hint:false,st:{},bm:{},theme:'light',len:10,tlim:60,sess:null,tt:null,tsec:0,log:{},mocks:[],last:null,
 mkScope:'T',mkGroup:null,mkLen:10,mkTime:90,mk:null,mt:null};
try{const sv=JSON.parse(localStorage.getItem('dm_qb')||'{}');Object.assign(S.qb,{st:sv.st||{},bm:sv.bm||{},theme:sv.theme||'light',log:sv.log||{},mocks:sv.mocks||[],last:sv.last||null})}catch(_){}
const qbSave=()=>{const b=S.qb;try{localStorage.setItem('dm_qb',JSON.stringify({st:b.st,bm:b.bm,theme:b.theme,log:b.log,mocks:b.mocks.slice(-20),last:b.last}))}catch(_){}if(typeof qbBarRefresh==='function')qbBarRefresh()};
const qDay=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const qbLog=()=>{const k=qDay();S.qb.log[k]=(S.qb.log[k]||0)+1};
const qById=id=>QB.find(x=>x[0]===id);
const inLib=lib=>QB.filter(x=>x[8]===lib);
const fmtN=n=>n.toLocaleString('en-GB');
function topicAll(){const b=S.qb;if(b.topic==='__rev')return QB.filter(x=>b.st[x[0]]==='rev');if(b.topic==='__saved')return QB.filter(x=>b.bm[x[0]]);if(b.topic==='__mock')return (b.mkFix||[]).map(qById);return inLib(b.lib).filter(x=>x[1]===b.topic)}
function deckList(){const b=S.qb;return topicAll().filter(x=>(b.diff==='All'||x[2]===b.diff)&&(b.show==='All'||(b.show==='New'&&!b.st[x[0]])||(b.show==='Review'&&b.st[x[0]]==='rev')||(b.show==='Saved'&&b.bm[x[0]])))}
const topicName=()=>S.qb.topic==='__mock'?'From your mock: to fix':S.qb.topic==='__rev'?'Your review list':S.qb.topic==='__saved'?'Saved questions':S.qb.topic;
const lvl=d=>{const n=d==='E'?1:d==='M'?2:3;return `<span class="lvl ${d}">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}${QLV[d]}</span>`};
function ring(done,total,stroke){const r=24,C=2*Math.PI*r,p=total?done/total:0;return `<div class="pr"><svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="${r}" stroke="${stroke||'var(--q-line)'}"/><circle cx="29" cy="29" r="${r}" stroke="var(--q-ok)" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}"/></svg><b>${Math.round(p*100)}%</b></div>`}
const themeBtn=()=>'';

/* ---------- stats ---------- */
function qStats(){const b=S.qb,v=Object.values(b.st),got=v.filter(x=>x==='got').length,rev=v.filter(x=>x==='rev').length;
 let streak=0;for(let o=0;o<400;o++){if(b.log[qDay(o)])streak++;else if(o>0)break;}
 const best=b.mocks.length?Math.max(...b.mocks.map(m=>m.s)):null;
 return {got,rev,acc:got+rev?Math.round(got/(got+rev)*100):null,marked:got+rev,best,mocks:b.mocks.length,streak,today:b.log[qDay()]||0}}

/* ---------- pages ---------- */
const QTABS=[['overview','Overview','layers'],['practise','Practise','flip'],['mock','Mock interview','target'],['progress','My progress','check'],['faq','FAQ','list']];
const qTab=()=>{const b=S.qb;return b.view==='mock'?'mock':b.topic?'practise':b.tab||'overview'};
function qNav(){const t=qTab(),r=qStats().rev;return `<div class="qtabs" role="tablist" aria-label="Question bank">${QTABS.map(([k,n,ic])=>`<button role="tab" data-act="qbtab" data-v="${k}" aria-selected="${t===k}" class="${t===k?'on':''}">${QI[ic]}<span>${n}</span>${k==='progress'&&r?`<em>${r}</em>`:''}${k==='mock'?'<i class="nw">New</i>':''}</button>`).join('')}</div>`}
function qbBar(page){return `<div class="qbp v3 v4 qbbarw ${S.qb.theme==='dark'?'dark':''}"><div class="qbbar">${qNav()}${themeBtn()}</div></div>`}
function qbBarRefresh(){const sl=$('#qbslot');if(sl)sl.innerHTML=qbBar('questions')}
const SRC={gs:'https://www.efinancialcareers.co.uk/news/goldman-sachs-internship-acceptance-rate',gs2:'https://fortune.com/2026/06/08/exclusive-goldman-sachs-intern-acceptance-rate-falls-below-1-for-third-straight-year/',jpm:'https://www.entrepreneur.com/business-news/goldman-sachs-internship-acceptance-harder-than-harvard/493960',ai:'https://timeshighereducation.com/news/employers-cut-student-work-experience-roles-demand-rises'};
const osrc=(k,t)=>`<a class="osrc" href="${SRC[k]}" target="_blank" rel="noopener">${t}</a>`;
function qOverview(){return $('#bank-overview').innerHTML}

function qSel(){const b=S.qb;if(!b.sel||!QT[b.sel.lib].some(t=>t[0]===b.sel.topic))b.sel={lib:b.lib,topic:QT[b.lib][0][0]};return b.sel}
function qPractise(){const b=S.qb,T=QB.length,s=qStats(),sel=qSel(),sv=Object.keys(b.bm).length;
 const tb=(lib,name)=>{const l=inLib(lib).filter(x=>x[1]===name),g=l.filter(x=>b.st[x[0]]==='got').length,r=l.filter(x=>b.st[x[0]]==='rev').length,on=sel.lib===lib&&sel.topic===name&&!b.q;
  return `<button class="ptopic ${on?'on':''}" data-act="qbsel" data-lib="${lib}" data-v="${esc(name)}" aria-pressed="${on}"><span class="pn">${esc(name)}</span><span class="pc">${r?`<em>${r}</em>`:''}${l.length}</span><span class="pb"><i style="width:${g/l.length*100}%"></i><i class="r" style="width:${r/l.length*100}%"></i></span></button>`};
 return `<div class="psplit">
 <aside class="plist" aria-label="Libraries and topics">
  <label class="qsearch home">${QI.search}<input type="text" id="qbq" placeholder="Search ${fmtN(T)} questions" value="${esc(b.q)}" aria-label="Search questions"></label>
  <div class="pquick"><button class="pq ${s.rev?'':'off'}" data-act="qbtopic" data-v="__rev" data-m="study" ${s.rev?'':'data-empty="1"'}>${QI.redo}<span>Review list</span><b>${s.rev}</b></button><button class="pq ${sv?'':'off'}" data-act="qbtopic" data-v="__saved" data-m="study" ${sv?'':'data-empty="2"'}>${QI.markf}<span>Saved</span><b>${sv}</b></button></div>
  ${Object.entries(QLIB).filter(([k])=>inLib(k).length).map(([k,v])=>{const L=inLib(k),g=L.filter(x=>b.st[x[0]]==='got').length;return `<div class="pgrp"><div class="pgh"><b>${v.n}</b><span>${g}/${fmtN(L.length)}</span></div>${QT[k].map(t=>tb(k,t[0])).join('')}</div>`}).join('')}
 </aside>
 <section class="ppane" id="qres">${qPane()}</section></div>`}
function qPane(){const b=S.qb,t=b.q.trim().toLowerCase();
 if(t){const hits=QB.filter(x=>(x[3]+' '+x[5]+' '+x[1]).toLowerCase().includes(t)).slice(0,40);
  return hits.length?`<div class="phero glass"><p class="k">Search</p><h1>${hits.length===40?'Top 40':hits.length} match${hits.length===1?'':'es'} for “${esc(b.q)}”</h1></div><div class="results">${hits.map(x=>`<button class="res" data-act="qbopen" data-id="${x[0]}"><span class="chipq">${QLIB[x[8]].n} · ${esc(x[1])}</span><p>${esc(x[3])}</p>${lvl(x[2])}</button>`).join('')}</div>`:`<div class="phero glass"><h1>No questions match “${esc(b.q)}”.</h1><p class="mute2">Try another word, like EBITDA or covenant.</p></div>`}
 const sel=qSel(),l=inLib(sel.lib).filter(x=>x[1]===sel.topic),desc=(QT[sel.lib].find(x=>x[0]===sel.topic)||['',''])[1];
 const g=l.filter(x=>b.st[x[0]]==='got').length,r=l.filter(x=>b.st[x[0]]==='rev').length,mix=['E','M','H'].map(d=>l.filter(x=>x[2]===d).length);
 const smp=['E','M','H'].map(d=>l.find(x=>x[2]===d)).filter(Boolean);const canMock=sel.lib!=='T';
 return `<div class="phero glow">
  <div class="ph1"><span class="pill">${QLIB[sel.lib].n}</span><h1>${esc(sel.topic)}</h1><p class="src">${esc(desc)}.</p>
   <div class="hcta"><button class="qb-b solid big" data-act="qbtopic" data-lib="${sel.lib}" data-v="${esc(sel.topic)}" data-m="study">${QI.flip}Study flashcards</button><button class="qb-b big glass" data-act="qbtopic" data-lib="${sel.lib}" data-v="${esc(sel.topic)}" data-m="timed">${QI.clock}Timed drill</button>${canMock?`<button class="qb-b big glass" data-act="qbmkfrom" data-lib="${sel.lib}" data-v="${esc(sel.topic)}">${QI.target}Mock interview</button>`:''}</div></div>
  <div class="ph2">${ring(g,l.length)}<div class="pst"><div><b>${l.length}</b><span>questions</span></div><div><b class="ok">${g}</b><span>got it</span></div><div><b class="bd">${r}</b><span>to review</span></div></div></div>
 </div>
 <div class="pmix glass"><div class="mixh"><p class="k">Difficulty mix</p><span>${mix[0]} easy · ${mix[1]} medium · ${mix[2]} hard</span></div><div class="mixbar">${['E','M','H'].map((d,i)=>`<i class="${d}" style="flex:${mix[i]||0.0001}" title="${QLV[d]}: ${mix[i]}"></i>`).join('')}</div>
  <div class="mixbtn">${['E','M','H'].map((d,i)=>mix[i]?`<button class="qb-b sm" data-act="qbtopic" data-lib="${sel.lib}" data-v="${esc(sel.topic)}" data-m="study" data-diff="${d}">${QLV[d]} only (${mix[i]})</button>`:'').join('')}${r?`<button class="qb-b sm bad" data-act="qbtopic" data-lib="${sel.lib}" data-v="${esc(sel.topic)}" data-m="study" data-show="Review">${QI.redo}My ${r} to review</button>`:''}</div></div>
 <div class="sech"><h2>A taste of this topic</h2><p class="mute2">One easy, one medium, one hard. Tap to open.</p></div>
 <div class="ptaste">${smp.map(x=>`<button class="ptc glass" data-act="qbopen" data-id="${x[0]}">${lvl(x[2])}<p>${esc(x[3])}</p><span class="ml">Open card${QI.arrow}</span></button>`).join('')}</div>`}
function qProgress(){const b=S.qb,s=qStats(),sv=Object.keys(b.bm).length;
 const days=Array.from({length:35},(_,i)=>{const o=34-i,k=qDay(o);return [k,b.log[k]||0,o]});const mx=Math.max(1,...days.map(d=>d[1]));
 const lv=n=>!n?0:n<=mx*.25?1:n<=mx*.5?2:n<=mx*.75?3:4;const active=days.filter(d=>d[1]).length;
 const topics=[];Object.keys(QLIB).forEach(k=>QT[k].forEach(([n])=>{const l=inLib(k).filter(x=>x[1]===n),g=l.filter(x=>b.st[x[0]]==='got').length,r=l.filter(x=>b.st[x[0]]==='rev').length;if(r)topics.push({k,n,g,r,acc:Math.round(g/(g+r)*100)})}));
 topics.sort((a,c)=>c.r-a.r||a.acc-c.acc);const weak=topics.slice(0,5);
 return `<div class="qhome">
 <div class="phead"><div><h1>My progress.</h1><p class="mute2">Saved in this browser on this device.</p></div><button class="qb-b solid" data-act="qbmockopen">${QI.target}Start a mock</button></div>
 <div class="pstats">
   <div class="st rev ${s.rev?'':'zero'}"><span class="k">${QI.redo}To review</span><b>${s.rev}</b><span class="d">${s.rev?'questions you marked to come back to':'Nothing waiting. Mark a card “Review later” and it lands here.'}</span>${s.rev?`<button class="qb-b solid sm" data-act="qbtopic" data-v="__rev" data-m="study">Review now${QI.arrow}</button>`:''}</div>
   <div class="st"><span class="k">${QI.check}Accuracy</span><b>${s.acc==null?'–':s.acc+'%'}</b><span class="d">${s.marked?`got it on ${s.got} of ${s.marked} marked`:'Mark cards to see this'}</span><div class="mbar"><i style="width:${s.acc||0}%"></i></div></div>
   <div class="st"><span class="k">${QI.target}Mock best</span><b>${s.best==null?'–':s.best+'%'}</b><span class="d">${s.mocks?`${s.mocks} mock${s.mocks>1?'s':''} taken`:'No mocks yet'}</span>${s.mocks?'':`<button class="qb-b sm" data-act="qbmockopen">Take your first${QI.arrow}</button>`}</div>
   <div class="st"><span class="k">${QI.flame}Streak</span><b>${s.streak}<small> day${s.streak===1?'':'s'}</small></b><span class="d">${s.today} answered today</span></div>
 </div>
 <div class="pgrid2">
  <div class="card2 act"><div class="mixh"><p class="qlbl">Last 5 weeks</p><span class="d">${active} active day${active===1?'':'s'}</span></div>
   <div class="heat" role="img" aria-label="Questions answered per day over the last 35 days">${days.map(([k,n,o])=>`<i class="l${lv(n)} ${o===0?'today':''}" title="${k}: ${n} answered"></i>`).join('')}</div>
   <div class="heatk"><span>Less</span>${[0,1,2,3,4].map(i=>`<i class="l${i}"></i>`).join('')}<span>More</span></div></div>
  <div class="card2"><p class="qlbl">Accuracy by library</p>${Object.entries(QLIB).map(([k,v])=>{const L=inLib(k),g=L.filter(x=>b.st[x[0]]==='got').length,r=L.filter(x=>b.st[x[0]]==='rev').length,a=g+r?Math.round(g/(g+r)*100):null;return `<div class="bk"><span>${v.n}</span><div class="bb"><i style="width:${a||0}%"></i></div><b>${a==null?'–':a+'%'}</b></div><p class="d" style="margin:-4px 0 6px">${g+r} of ${fmtN(L.length)} marked</p>`}).join('')}</div>
 </div>
 <div class="pgrid2">
  <div class="card2"><div class="mixh"><p class="qlbl">Your weakest topics</p>${weak.length?`<button class="qb-b sm solid" data-act="qbtopic" data-v="__rev" data-m="study">Drill all${QI.arrow}</button>`:''}</div>
   ${weak.length?weak.map(w=>`<div class="weak"><div><b>${esc(w.n)}</b><span>${QLIB[w.k].n} · ${w.r} to review · ${w.acc}% accuracy</span></div><button class="qb-b sm" data-act="qbtopic" data-lib="${w.k}" data-v="${esc(w.n)}" data-m="study" data-show="Review">Drill these</button></div>`).join(''):`<p class="d">Mark some cards and your weakest topics show up here, so you know what to drill next.</p><button class="qb-b sm" data-act="qbtab" data-v="practise">Start practising${QI.arrow}</button>`}
   <button class="qb-b sm" data-act="qbtopic" data-v="__saved" data-m="study" ${sv?'':'data-empty="2"'} style="justify-self:start">${QI.markf}Saved questions (${sv})</button></div>
  <div class="card2"><p class="qlbl">Past mocks</p>${b.mocks.length?`<div class="mspark">${b.mocks.slice(-10).map(m=>`<i class="${m.s>=80?'ok':m.s>=60?'pt':'bd'}" style="height:${Math.max(6,m.s)}%" title="${esc(m.name)} ${m.s}%"></i>`).join('')}</div><div class="past">${b.mocks.slice(-5).reverse().map(m=>`<div class="pm"><div><b>${esc(m.name)}</b><span>${m.n} questions · ${m.d}</span></div><span class="pscore ${m.s>=80?'ok':m.s>=60?'pt':'bd'}">${m.s}%</span></div>`).join('')}</div>`:`<p class="d">No mocks yet. Your scores will show here as a chart.</p>`}</div>
 </div></div>`}
function qShow(){const b=S.qb,L=qSamples(),i=Math.min(b.sx||0,L.length-1),x=L[i],tag=x[8]==='T'?'Technicals':x[8]==='S'?'Sector':'Desk';
 const feats=[['bulb','A hint','A nudge when you’re stuck, without giving it away.'],['eye','A model answer','What a strong candidate says, in the right order.'],['warn','Where students go wrong','The mistake interviewers see most.'],['list','How to structure it','A shape for your answer you can reuse.']];
 return `<div class="sc-l"><span class="pill">${QI.layers}Inside every card</span><h2>See the standard.</h2><p class="src">Every card is built the same way. Try one.</p>
  <ul class="sc-f">${feats.map(([ic,t,d])=>`<li><span class="fi">${QI[ic]}</span><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul>
  <div class="sc-pick" role="tablist" aria-label="Sample cards">${L.map((q,k)=>`<button role="tab" data-act="qbsx" data-v="${k}" aria-selected="${k===i}" class="${k===i?'on':''}"><span>${q[8]==='T'?'Technicals':q[8]==='S'?'Sector':'Desk'} · ${esc(q[1])}</span>${lvl(q[2])}</button>`).join('')}</div></div>
 <div class="sc-r"><div class="stack"><div class="sgh g1"></div><div class="sgh g2"></div>
  <div class="scard ${b.sflip?'flipped':''}" id="scard"><div class="sface2 front glow" data-act="qbsturn" role="button" tabindex="0" aria-label="Flip sample card">
    <div class="row"><span class="chipq">${tag} · ${esc(x[1])}</span>${lvl(x[2])}<span class="sno">Sample ${i+1} of ${L.length}</span></div>
    <p class="sq2">${esc(x[3])}</p>
    <div class="fold ${b.shint?'open':''}"><div><div class="pane p-hint"><h5>${QI.bulb}Hint</h5><p>${esc(x[4])}</p></div></div></div>
    <div class="fbtns"><button class="qb-b" data-act="qbshint" aria-expanded="${!!b.shint}">${QI.bulb}${b.shint?'Hide hint':'Show hint'}</button><button class="qb-b solid" data-act="qbsturn">${QI.flip}Flip for the answer</button></div></div>
   <div class="sface2 back glow" data-act="qbsturn" role="button" tabindex="-1" aria-label="Flip back">
    <div class="pane p-ans"><h5>${QI.eye}Model answer</h5><p>${esc(x[5])}</p></div>
    <div class="p-two"><div class="pane p-miss"><h5>${QI.warn}Where students go wrong</h5><p>${esc(x[6])}</p></div><div class="pane p-str"><h5>${QI.list}How to structure it</h5><p>${esc(x[7])}</p></div></div>
    <div class="fbtns"><button class="qb-b" data-act="qbsturn">${QI.flip}Flip back</button><button class="qb-b solid" data-act="qbopen" data-id="${x[0]}" style="margin-left:auto">Practise ${esc(x[1])}${QI.arrow}</button></div></div>
  </div></div></div>`}
function qbShowR2(){const c=$('#scard');if(c){c.classList.add('swap');setTimeout(qShowR,160)}else qShowR()}
function qShowR(){const el=$('#qsamples');if(el)el.innerHTML=qShow()}
function qSamples(){const pick=(lib,topic,d)=>QB.find(x=>x[8]===lib&&x[1]===topic&&x[2]===d)||QB.find(x=>x[8]===lib&&x[1]===topic);return [pick('T','DCF','M'),pick('S','FIG','M'),pick('P','M&A','H')].filter(Boolean)}
function qFaqBlock(h){const b=S.qb;return `<section class="faq ${h==='h1'?'solo':''}" aria-label="Frequently asked questions"><div class="faqh"><${h}>${h==='h1'?'Questions about the question bank.':'Frequently asked questions'}</${h}><p class="mute2">Anything else? Ask us on the <a href="#help">Help page</a>.</p></div><div class="faql">${QFAQ.map(([q,a],i)=>`<div class="fq ${b.faq===i?'open':''}"><button data-act="qbfaq" data-v="${i}" aria-expanded="${b.faq===i}"><span>${q}</span><i>${QI.plus}</i></button><div class="fa"><div><p>${a}</p></div></div></div>`).join('')}</div></section>`}
function qFaq(){return `<div class="qhome">${qFaqBlock('h1')}</div>`}
function qHomeBody(){const b=S.qb,t=b.q.trim().toLowerCase();
 if(t){const hits=QB.filter(x=>(x[3]+' '+x[5]+' '+x[1]).toLowerCase().includes(t)).slice(0,40);
  return hits.length?`<p class="qlbl" style="margin:4px 0 12px">Top ${hits.length} matches across all libraries</p><div class="results">${hits.map(x=>`<button class="res" data-act="qbopen" data-id="${x[0]}"><span class="chipq">${QLIB[x[8]].n} · ${esc(x[1])}</span><p>${esc(x[3])}</p>${lvl(x[2])}</button>`).join('')}</div>`:`<div class="qempty"><h3>No questions match “${esc(b.q)}”.</h3><p>Try another word, like EBITDA or covenant.</p></div>`}
 const L=inLib(b.lib),sv=Object.keys(b.bm).length;
 const tiles=QT[b.lib].map(([name,desc])=>{const l=L.filter(x=>x[1]===name),g=l.filter(x=>b.st[x[0]]==='got').length,rv=l.filter(x=>b.st[x[0]]==='rev').length;const mix=['E','M','H'].map(d=>l.filter(x=>x[2]===d).length);
  return `<div class="tile" data-act="qbtopic" data-v="${esc(name)}" data-m="study" role="button" tabindex="0"><div class="tt"><div><h3>${esc(name)}</h3><p class="desc">${esc(desc)}</p></div>${ring(g,l.length)}</div>
   <div class="meta"><span class="chipq">${l.length} questions</span><span class="chipq">${mix[0]} easy · ${mix[1]} medium · ${mix[2]} hard</span>${rv?`<span class="chipq rev">${rv} to review</span>`:''}</div>
   <div class="go"><button class="qb-b solid" data-act="qbtopic" data-v="${esc(name)}" data-m="study">${QI.flip}Study</button><button class="qb-b" data-act="qbtopic" data-v="${esc(name)}" data-m="timed">${QI.clock}Timed</button></div></div>`}).join('');
 const special=sv?`<div class="tile" data-act="qbtopic" data-v="__saved" data-m="study" role="button" tabindex="0"><div class="tt"><div><h3>Saved questions</h3><p class="desc">Questions you bookmarked, from every library.</p></div><div class="pr"><b style="font-size:20px">${sv}</b></div></div><div></div><div class="go"><button class="qb-b solid" data-act="qbtopic" data-v="__saved" data-m="study">${QI.markf}Open saved</button></div></div>`:'';
 return `<div class="sech" style="margin-top:6px"><h2>${QLIB[b.lib].n}</h2><p class="mute2">${b.lib==='T'?'Seven topics. Pick one to study or drill.':'Pick one. Each has 30 easy, 40 medium and 30 hard questions.'}</p></div><div class="tiles" id="qtiles">${tiles}${special}</div>`}

/* ---------- mock interview ---------- */
const MKLEN=[[6,'about 15 min'],[10,'about 25 min'],[15,'about 40 min']];
function mkPool(){const b=S.qb;if(b.mkScope==='A')return {main:QB,side:[]};if(b.mkScope==='T')return {main:inLib('T'),side:[]};
 const g=b.mkGroup||QT[b.mkScope][0][0];return {main:inLib(b.mkScope).filter(x=>x[1]===g),side:inLib('T')}}
function mkPick(){const b=S.qb,n=b.mkLen,{main,side}=mkPool();const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const want={E:Math.round(n*.3),H:Math.round(n*.3)};want.M=n-want.E-want.H;const used=new Set(),out=[];
 const take=(src,d,k)=>{for(const x of sh(src.filter(q=>q[2]===d&&!used.has(q[0])))){if(k<=0)break;out.push(x);used.add(x[0]);k--}return k};
 for(const d of ['E','M','H']){let k=want[d];if(side.length){const half=Math.floor(k/2);let r=take(side,d,half);r=take(main,d,k-half+r);k=r}else k=take(main,d,k);
  if(k>0){const alt=d==='E'?'M':d==='H'?'M':'E';k=take(main,alt,k);if(k>0&&side.length)take(side,alt,k)}}
 const o={E:0,M:1,H:2};return out.sort((a,c)=>o[a[2]]-o[c[2]]).map(x=>x[0])}
function qMock(){const b=S.qb;if(b.mk)return b.mk.done?qMockReport():qMockRun();return qMockSetup()}
function qMockSample(){const b=S.qb,{main,side}=mkPool();const pool=main.concat(side).filter(x=>x[2]!=='E');if(!pool.length)return '';const x=pool[((b.mks||0)*37+7)%pool.length];
 return `<div class="card2 mks glow"><div class="mixh"><p class="qlbl">A question you might get</p><button class="qb-b sm glass" data-act="qbmksample">${QI.redo}Another</button></div><div class="row"><span class="chipq">${QLIB[x[8]].n} · ${esc(x[1])}</span>${lvl(x[2])}</div><p class="sq">${esc(x[3])}</p>${b.mkrev?`<div class="pane p-ans"><h5>${QI.eye}Model answer</h5><p>${esc(x[5])}</p></div>`:''}<button class="qb-b sm ${b.mkrev?'':'solid'}" data-act="qbmkrev" style="justify-self:start">${QI.eye}${b.mkrev?'Hide answer':'Show answer'}</button></div>`}
function qMockSetup(){const b=S.qb,sc=b.mkScope;const grp=sc==='S'||sc==='P'?QT[sc]:null;if(grp&&!grp.some(t=>t[0]===b.mkGroup))b.mkGroup=grp[0][0];
 const label=sc==='T'?'technicals':sc==='A'?'questions from every library':`${b.mkGroup} questions plus technicals`;
 return `<div class="mock">
 <section class="qhero glow mk">
  <div class="hl"><span class="pill">${QI.target}Mock interview</span><h1>Run a superday round.</h1>
  <p class="src">Questions start easy and get harder, the way a real interviewer warms you up. Answer out loud before the clock runs out, reveal the model answer, then mark yourself honestly. You get a score and a list of what to fix.</p></div>
  <div class="mkscore"><p class="qlbl">How you’re scored</p><div class="sc3"><div><b class="ok">1</b><span>Nailed</span></div><div><b class="pt">½</b><span>Partly</span></div><div><b class="bd">0</b><span>Missed</span></div></div><p class="d">Partly and missed questions go straight into your review list.</p></div>
 </section>
 <div class="mkgrid">
  <div class="card2 mkopts">
   <div><p class="qlbl">What’s the interview for?</p><div class="qseg scope">${[['T','Technicals'],['S','A sector'],['P','A product group'],['A','Everything']].map(([v,t])=>`<button data-act="qbmkscope" data-v="${v}" aria-pressed="${sc===v}">${t}</button>`).join('')}</div></div>
   ${grp?`<div><p class="qlbl">${sc==='S'?'Which sector?':'Which desk?'}</p><div class="chips">${grp.map(t=>`<button class="chipb" data-act="qbmkgroup" data-v="${esc(t[0])}" aria-pressed="${b.mkGroup===t[0]}">${esc(t[0])}</button>`).join('')}</div><p class="d">Half the questions come from ${esc(b.mkGroup)}, half from technicals. Banks always test both.</p></div>`:''}
   <div><p class="qlbl">Length</p><div class="qseg">${MKLEN.map(([n,t])=>`<button data-act="qbmklen" data-v="${n}" aria-pressed="${b.mkLen===n}"><b>${n} questions</b><small>${t}</small></button>`).join('')}</div></div>
   <div><p class="qlbl">Time to answer each</p><div class="qseg">${[60,90,120].map(n=>`<button data-act="qbmktime" data-v="${n}" aria-pressed="${b.mkTime===n}">${n} seconds</button>`).join('')}</div></div>
   <div class="row"><button class="qb-b solid big" data-act="qbmkstart">${QI.play}Start mock: ${b.mkLen} ${label}</button></div>
  </div>
  <div class="mkside">${qMockSample()}<div class="card2"><p class="qlbl">Your past mocks</p>${b.mocks.length?`<div class="past">${b.mocks.slice(-6).reverse().map(m=>`<div class="pm"><div><b>${esc(m.name)}</b><span>${m.n} questions · ${m.d}</span></div><span class="pscore ${m.s>=80?'ok':m.s>=60?'pt':'bd'}">${m.s}%</span></div>`).join('')}</div>`:`<p class="d">No mocks yet. Your first score will show here and in My progress.</p>`}
  <p class="qlbl" style="margin-top:10px">Tips</p><ul class="tips"><li>Say the answer out loud, not in your head. That is what gets tested.</li><li>Lead with the one-line answer, then the reasoning.</li><li>Mark “Partly” if you got there but missed a step.</li></ul></div></div>
 </div></div>`}
function mkRing(){const b=S.qb,m=b.mk,C=2*Math.PI*30,left=b.mkTime-m.sec,over=left<0;
 return `<div class="ring mk ${over?'late':''}" id="mring"><svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="30" stroke="var(--q-line)"/><circle id="mrc" cx="35" cy="35" r="30" stroke="currentColor" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.max(0,left)/b.mkTime)}"/></svg><span class="t" id="mrt">${over?'+'+(-left):left}</span></div>`}
function qMockRun(){const b=S.qb,m=b.mk,x=qById(m.ids[m.i]);
 return `<div class="mock run"><div class="dtop"><div style="flex:1;min-width:200px"><p class="qlbl">Mock interview · ${esc(m.name)}</p><h2>Question ${m.i+1} of ${m.ids.length}</h2></div><button class="qb-b" data-act="qbmkend">${QI.stop}End mock</button></div>
 <div class="stage" id="stage"><div class="top"><div class="steps big">${m.ids.map((q,i)=>`<i class="${i===m.i?'now':m.res[q]?'r'+m.res[q]:''}" title="Question ${i+1}"></i>`).join('')}</div>${mkRing()}</div>
 ${fcard(x,{mock:1})}
 <div class="rate mkrate" style="${b.flip?'':'opacity:.45'}"><span>${b.flip?'Be honest. How did you do?':'Answer out loud, then reveal the answer.'}</span>
  <button class="qb-b ok big" data-act="qbmk" data-v="n" ${b.flip?'':'disabled'}>${QI.check}Nailed it<kbd>1</kbd></button><button class="qb-b pt big" data-act="qbmk" data-v="p" ${b.flip?'':'disabled'}>${QI.half}Partly<kbd>2</kbd></button><button class="qb-b bad big" data-act="qbmk" data-v="m" ${b.flip?'':'disabled'}>${QI.redo}Missed<kbd>3</kbd></button></div>
 <p class="kbdrow"><kbd>H</kbd> hint <kbd>Space</kbd> reveal <kbd>1</kbd> nailed <kbd>2</kbd> partly <kbd>3</kbd> missed</p></div></div>`}
function qMockReport(){const b=S.qb,m=b.mk,ids=m.ids.filter(i=>m.res[i]),n=ids.length,pts=ids.reduce((a,i)=>a+(m.res[i]==='n'?1:m.res[i]==='p'?.5:0),0),sc=n?Math.round(pts/n*100):0;
 const cnt=v=>ids.filter(i=>m.res[i]===v).length,avg=n?Math.round(ids.reduce((a,i)=>a+(m.t[i]||0),0)/n):0,over=ids.filter(i=>(m.t[i]||0)>b.mkTime).length;
 const band=sc>=80?['Superday ready','Strong round. Keep the streak going and try a harder library.']:sc>=60?['Close','Most of it is there. Fix the partly answers below and run it again.']:['Needs work','Go through the cards below with the model answers, then retry.'];
 const grp=k=>{const o={};ids.forEach(i=>{const x=qById(i),key=k(x);o[key]=o[key]||[0,0];o[key][0]+=m.res[i]==='n'?1:m.res[i]==='p'?.5:0;o[key][1]++});return o};
 const bars=o=>Object.entries(o).map(([k,[p,t]])=>`<div class="bk"><span>${esc(k)}</span><div class="bb"><i style="width:${Math.round(p/t*100)}%"></i></div><b>${Math.round(p/t*100)}%</b></div>`).join('');
 const C=2*Math.PI*54;
 return `<div class="mock"><section class="qhero glow rep"><div class="bigring ${sc>=80?'ok':sc>=60?'pt':'bd'}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" stroke="var(--q-line)"/><circle cx="60" cy="60" r="54" stroke="currentColor" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-sc/100)}" class="grow"/></svg><b>${sc}%</b></div>
  <div class="hl"><span class="pill">${QI.target}${esc(m.name)} · ${n} question${n===1?'':'s'}</span><h1>${band[0]}.</h1><p class="src">${n?band[1]:'You ended before answering any questions.'}</p>
  <div class="sumrow"><div><b class="ok">${cnt('n')}</b><span>Nailed</span></div><div><b class="pt">${cnt('p')}</b><span>Partly</span></div><div><b class="bd">${cnt('m')}</b><span>Missed</span></div><div><b>${avg}s</b><span>Average answer</span></div><div><b>${over}</b><span>Over ${b.mkTime}s</span></div></div></div></section>
 ${n?`<div class="mkgrid"><div class="card2"><p class="qlbl">By topic</p>${bars(grp(x=>x[1]))}</div><div class="card2"><p class="qlbl">By difficulty</p>${bars(grp(x=>QLV[x[2]]))}</div></div>
 <div class="card2"><p class="qlbl">Every question</p><div class="revlist">${ids.map((i,k)=>{const x=qById(i),r=m.res[i];return `<div class="revitem"><span class="rk ${r}">${r==='n'?'Nailed':r==='p'?'Partly':'Missed'}</span><p>${k+1}. ${esc(x[3])}</p><span class="tm ${(m.t[i]||0)>b.mkTime?'late':''}">${m.t[i]||0}s</span><button class="qb-b" data-act="qbopen" data-id="${i}">Open</button></div>`}).join('')}</div></div>`:''}
 <div class="row">${cnt('p')+cnt('m')?`<button class="qb-b solid big" data-act="qbmkfix">${QI.redo}Study the ${cnt('p')+cnt('m')} I need to fix</button>`:''}<button class="qb-b big" data-act="qbmkagain">${QI.play}Run another mock</button><button class="qb-b big" data-act="qbhome">Back to question bank</button></div></div>`}
function qbMStop(){clearInterval(S.qb.mt);S.qb.mt=null}
function qbMTick(){const b=S.qb,m=b.mk;if(!m||m.done){qbMStop();return}m.sec++;const left=b.mkTime-m.sec,C=2*Math.PI*30;const rc=$('#mrc'),rt=$('#mrt'),rg=$('#mring');
 if(rc)rc.setAttribute('stroke-dashoffset',C*(1-Math.max(0,left)/b.mkTime));if(rt)rt.textContent=left<0?'+'+(-left):left;if(rg)rg.classList.toggle('late',left<0);if(left===0)toast('Time’s up. Wrap up your answer and reveal.')}
function qbMStart(){const b=S.qb;qbMStop();b.mk.sec=0;b.flip=false;b.hint=false;render();b.mt=setInterval(qbMTick,1000)}
function qbMFinish(){const b=S.qb,m=b.mk;qbMStop();m.done=true;const ids=m.ids.filter(i=>m.res[i]);if(ids.length){const pts=ids.reduce((a,i)=>a+(m.res[i]==='n'?1:m.res[i]==='p'?.5:0),0);b.mocks.push({d:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short'}),s:Math.round(pts/ids.length*100),n:ids.length,name:m.name});qbSave()}render();window.scrollTo(0,0)}
/* ---------- deck ---------- */
function fcard(x,o){o=o||{};const b=S.qb,id=x[0];const foot=`<div class="cfoot"><span>${QLIB[x[8]].n} · ${esc(x[1])}</span><span>No. ${String(QB.filter(q=>q[8]===x[8]&&q[1]===x[1]).findIndex(q=>q[0]===id)+1).padStart(3,'0')}</span></div>`;return `<div class="flip"><div class="fc ${b.flip?'flipped':''}" id="fc">
 <div class="face front glow" data-act="qbflip" role="button" tabindex="0" aria-label="Flip card to see the answer">
  <div class="row"><span class="chipq">${esc(x[1])}</span>${lvl(x[2])}${b.st[id]?`<span class="state ${b.st[id]}">${b.st[id]==='got'?'Got it':'To review'}</span>`:''}<button class="bm" data-act="qbbm" data-id="${id}" aria-pressed="${!!b.bm[id]}" aria-label="Save question">${b.bm[id]?QI.markf:QI.mark}</button></div>
  <p class="qtext">${esc(x[3])}</p>
  <div class="fold ${b.hint?'open':''}" id="fch"><div><div class="pane p-hint"><h5>${QI.bulb}Hint</h5><p>${esc(x[4])}</p></div></div></div>
  <div class="fbtns"><button class="qb-b" data-act="qbfhint" aria-expanded="${!!b.hint}">${QI.bulb}<span>${b.hint?'Hide hint':'Tap for a hint'}</span><kbd>H</kbd></button><button class="qb-b solid" data-act="qbflip">${QI.flip}${o.mock?'Reveal the answer':'Flip for the answer'}<kbd>Space</kbd></button></div>${foot}<span class="tapnote">${o.mock?'':'Tap anywhere on the card to flip'}</span></div>
 <div class="face back glow" data-act="${o.mock?'':'qbflip'}" role="button" tabindex="-1" aria-label="Flip back to the question">
  <div class="row"><span class="fhint" style="margin-left:0">Answer</span><span style="color:var(--q-mute);font-size:13px;flex:1">${esc(x[3])}</span></div>
  <div class="pane p-ans" style="margin-top:0"><h5>${QI.eye}Model answer</h5><p>${esc(x[5])}</p></div>
  <div class="p-two"><div class="pane p-miss"><h5>${QI.warn}Where students go wrong</h5><p>${esc(x[6])}</p></div><div class="pane p-str"><h5>${QI.list}How to structure it</h5><p>${esc(x[7])}</p></div></div>
  ${o.mock?'':`<div class="fbtns"><button class="qb-b" data-act="qbflip">${QI.flip}Flip back</button><a class="qb-b" href="#defend" data-act="go" data-to="cv" style="margin-left:auto">${QI.mic}Defend your CV</a></div>`}${foot}</div>
 </div></div>`}
function qStudy(){const b=S.qb,l=deckList();if(!l.length)return `<div class="qempty"><h3>No questions here yet.</h3><p>Change the difficulty or status filter.</p><button class="qb-b" data-act="qbclear">Clear filters</button></div>`;
 if(b.i>=l.length)b.i=l.length-1;if(b.i<0)b.i=0;const x=l[b.i];
 return `<div class="stage" id="stage" style="min-height:auto"><div class="top"><span class="count">Question ${b.i+1} of ${l.length}</span><button class="qb-b" data-act="qbjumpopen" style="margin-left:auto">${QI.grid}All questions</button></div>
 <div class="deckwrap"><button class="navb" data-act="qbprev" aria-label="Previous question" ${b.i===0?'disabled':''}>${QI.prev}</button>${fcard(x)}<button class="navb" data-act="qbnext" aria-label="Next question" ${b.i>=l.length-1?'disabled':''}>${QI.nxt}</button></div>
 <div class="markrow"><button class="qb-b ok big" data-act="qbsmark" data-v="got" aria-pressed="${b.st[x[0]]==='got'}">${QI.check}Got it<kbd>1</kbd></button><button class="qb-b bad big" data-act="qbsmark" data-v="rev" aria-pressed="${b.st[x[0]]==='rev'}">${QI.redo}Review later<kbd>2</kbd></button></div>
 ${l.length<=120?`<div class="dots">${l.map((q,i)=>`<i class="${i===b.i?'now':b.st[q[0]]||''}" data-act="qbdot" data-v="${i}" title="Question ${i+1}"></i>`).join('')}</div>`:''}
 <p class="kbdrow" style="text-align:center"><kbd>←</kbd><kbd>→</kbd> move <kbd>H</kbd> hint <kbd>Space</kbd> flip <kbd>1</kbd> got it <kbd>2</kbd> review later</p></div>`}
function qSetup(){const b=S.qb,pool=deckList();
 return `<div class="setup"><div class="card2"><p class="qlbl">Timed session · ${esc(topicName())}</p><h2>Answer against the clock, then flip and mark yourself.</h2>
  <p style="color:var(--q-mute)">${pool.length} questions match your filters.</p>
  <div><p class="qlbl" style="margin-bottom:8px">Number of questions</p><div class="qseg">${[5,10,20,0].map(n=>`<button data-act="qblen" data-v="${n}" aria-pressed="${b.len===n}">${n||'All'}</button>`).join('')}</div></div>
  <div><p class="qlbl" style="margin-bottom:8px">Time per question</p><div class="qseg">${[30,60,90,0].map(n=>`<button data-act="qbtl" data-v="${n}" aria-pressed="${b.tlim===n}">${n?n+'s':'No timer'}</button>`).join('')}</div></div>
  <div class="row"><button class="qb-b solid big" data-act="qbstart" ${pool.length?'':'disabled style="opacity:.4"'}>${QI.play}Start session</button></div></div>
  <div class="card2"><p class="qlbl">How it works</p><h2>One card at a time.</h2><p style="color:var(--q-mute)">Press start and the timer runs. Say your answer out loud, tap for a hint if you are stuck, then flip the card and be honest: got it, or review later. Anything you miss goes into your review list.</p></div></div>`}
function qStage(){const b=S.qb,se=b.sess;if(se.i>=se.ids.length)return qSummary();const x=qById(se.ids[se.i]);const C=2*Math.PI*28;const left=b.tlim?Math.max(0,b.tlim-b.tsec):0;
 const rg=b.tlim?`<div class="ring ${se.started&&left<=0?'late':''}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" stroke="var(--q-line)"/><circle id="rc" cx="32" cy="32" r="28" stroke="var(--q-ink)" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${se.started?C*(1-left/b.tlim):0}"/></svg><span class="t" id="rt">${se.started?left:b.tlim}</span></div>`:'';
 return `<div class="stage" id="stage"><div class="top"><span class="count">Card ${se.i+1} of ${se.ids.length}</span><div class="steps">${se.ids.map((q,i)=>`<i class="${i===se.i?'now':se.res[q]||''}"></i>`).join('')}</div>${rg}</div>
 ${!se.started?`<div class="gate"><div style="display:grid;gap:14px;justify-items:center"><div class="row" style="justify-content:center"><span class="chipq">${esc(x[1])}</span>${lvl(x[2])}</div><p class="qtext blur" aria-hidden="true">${esc(x[3])}</p><p>${b.tlim?`You get ${b.tlim} seconds. Answer out loud, then flip the card.`:'Answer out loud, then flip the card.'}</p>
   <div class="row" style="justify-content:center"><button class="qb-b solid big" data-act="qbgo">${QI.play}Start question<kbd>Enter</kbd></button><button class="qb-b big" data-act="qbskip">Skip</button><button class="qb-b big" data-act="qbend">${QI.stop}End session</button></div></div></div>`
 :`${fcard(x)}<div class="rate" style="${b.flip?'':'opacity:.45'}"><span>${b.flip?'How did you do?':'Flip the card, then mark yourself:'}</span>
  <button class="qb-b ok big" data-act="qbmark" data-v="got" ${b.flip?'':'disabled'}>${QI.check}Got it<kbd>1</kbd></button><button class="qb-b bad big" data-act="qbmark" data-v="rev" ${b.flip?'':'disabled'}>${QI.redo}Review later<kbd>2</kbd></button>
  <button class="qb-b" data-act="qbskip" style="margin-left:auto">Skip</button><button class="qb-b" data-act="qbend">${QI.stop}End</button></div>`}
 <p class="kbdrow"><kbd>Enter</kbd> start <kbd>H</kbd> hint <kbd>Space</kbd> flip <kbd>1</kbd> got it <kbd>2</kbd> review later</p></div>`}
function qSummary(){const se=S.qb.sess,g=se.ids.filter(i=>se.res[i]==='got'),r=se.ids.filter(i=>se.res[i]==='rev'),sk=se.ids.length-g.length-r.length;
 return `<div class="stage"><p class="qlbl">Session complete</p><h2 style="font-size:34px;color:var(--q-ink)">${se.ids.length?`${g.length} of ${se.ids.length} nailed.`:'Session ended.'}</h2>
  <div class="sum"><div><b style="color:var(--q-ok)">${g.length}</b><span style="color:var(--q-mute)">Got it</span></div><div><b style="color:var(--q-bad)">${r.length}</b><span style="color:var(--q-mute)">To review</span></div><div><b>${sk}</b><span style="color:var(--q-mute)">Skipped</span></div></div>
  ${r.length?`<p class="qlbl">Go back to these</p><div class="revlist">${r.map(i=>{const x=qById(i);return `<div class="revitem"><p>${esc(x[3])}</p><button class="qb-b" data-act="qbopen" data-id="${i}">Open</button></div>`}).join('')}</div>`:''}
  <div class="row" style="margin-top:auto">${r.length?`<button class="qb-b solid big" data-act="qbretry">${QI.redo}Retry the ${r.length} I missed</button>`:''}<button class="qb-b big" data-act="qbnew">New session</button><button class="qb-b big" data-act="qbmode" data-v="study">Study this topic</button></div></div>`}
function qDeckBody(){const b=S.qb;return b.mode==='study'?qStudy():b.sess?qStage():qSetup()}
function qDeckCounts(){const l=topicAll(),b=S.qb,g=l.filter(x=>b.st[x[0]]==='got').length,r=l.filter(x=>b.st[x[0]]==='rev').length;return `${l.length} questions · ${g} got it · ${r} to review`}
function qDeck(){const b=S.qb;return `<div class="deck">
 <div class="dtop"><button class="qb-b" data-act="qbhome">${QI.back}${b.topic&&b.topic.startsWith('__')?'Question bank':QLIB[b.lib].n}</button><div style="flex:1;min-width:200px"><h2>${esc(topicName())}</h2><p class="dsub" id="qdc">${qDeckCounts()}</p></div>
  <div class="qseg big" role="group" aria-label="Mode"><button data-act="qbmode" data-v="study" aria-pressed="${b.mode==='study'}">${'Study'}</button><button data-act="qbmode" data-v="timed" aria-pressed="${b.mode==='timed'}">Timed</button></div></div>
 <div class="dctl"><div class="grp"><span class="qlbl">Level</span><div class="qseg sm">${['All','E','M','H'].map(d=>`<button data-act="qbdiff" data-v="${d}" aria-pressed="${b.diff===d}">${d==='All'?'All':QLV[d]}</button>`).join('')}</div></div>
  <div class="grp"><span class="qlbl">Show</span><div class="qseg sm">${[['All','All'],['New','Not started'],['Review','To review'],['Saved','Saved']].map(([v,t])=>`<button data-act="qbshow" data-v="${v}" aria-pressed="${b.show===v}">${t}</button>`).join('')}</div></div></div>
 <div id="qbody">${qDeckBody()}</div></div>`}
function questions(){const b=S.qb,t=qTab();const body=t==='mock'?qMock():t==='practise'?(b.topic?qDeck():qPractise()):t==='progress'?qProgress():t==='faq'?qFaq():qOverview();
 const h=`<div class="qbp v3 v4 ${b.theme==='dark'?'dark':''}" id="qbp"><div class="qpage" data-tab="${t}">${body}</div></div>`;
 if(t==='overview'&&!b.counted){b.counted=1;setTimeout(()=>{const el=document.querySelector('.qhero .num');if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const T=+el.dataset.count,t0=performance.now();const f=now=>{const p=Math.min(1,(now-t0)/900),e=1-Math.pow(1-p,3);el.textContent=fmtN(Math.round(T*e));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)},60)}
 setTimeout(()=>{const o=document.querySelector('#qbslot .qtabs .on');if(o&&o.parentElement.scrollWidth>o.parentElement.clientWidth)o.parentElement.scrollLeft=o.offsetLeft-o.parentElement.clientWidth/2+o.offsetWidth/2},0);
 return h}
function qbBody(){const el=$('#qbody');if(el)el.innerHTML=qDeckBody();const c=$('#qdc');if(c)c.textContent=qDeckCounts()}
function qbStopT(){clearInterval(S.qb.tt);S.qb.tt=null}
function qbTick(){const b=S.qb;b.tsec++;const left=Math.max(0,b.tlim-b.tsec),C=2*Math.PI*28;const rc=$('#rc'),rt=$('#rt');if(rc)rc.setAttribute('stroke-dashoffset',C*(1-left/b.tlim));if(rt)rt.textContent=left;
 if(left<=0){qbStopT();const r=document.querySelector('.ring');if(r)r.classList.add('late');toast('Time’s up. Flip the card and mark yourself.')}}
function qbBegin(ids){const b=S.qb;qbStopT();b.sess={ids,i:0,res:{},started:false};b.mode='timed';b.flip=false;b.hint=false;b.tsec=0;qbBody()}
function qbFlipUI(){const b=S.qb;const fc=$('#fc');if(fc)fc.classList.toggle('flipped',b.flip);const r=document.querySelector('#stage .rate');if(r){r.style.opacity=b.flip?1:.45;r.querySelector('span').textContent=b.view==='mock'?(b.flip?'Be honest. How did you do?':'Answer out loud, then reveal the answer.'):(b.flip?'How did you do?':'Flip the card, then mark yourself:');r.querySelectorAll('[data-act=qbmark],[data-act=qbmk]').forEach(x=>x.disabled=!b.flip)}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t||!t.dataset.act.startsWith('qb'))return;const a=t.dataset.act,b=S.qb,id=+t.dataset.id;
 if(a==='qblib'){b.lib=t.dataset.v;b.q='';document.querySelectorAll('.libc').forEach(x=>{const on=x.dataset.v===b.lib;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});const r=$('#qres');if(r)r.innerHTML=qHomeBody();const q=$('#qbq');if(q)q.value=''}
 if(a==='qbtheme'){b.theme=b.theme==='dark'?'light':'dark';qbSave();render()}
 if(a==='qbtopic'){e.stopPropagation();if(t.dataset.empty){toast(t.dataset.empty==='2'?'Nothing saved yet. Tap the bookmark on any card to save it.':'Nothing to review yet. Mark a card “Review later” and it lands here.');return}if(t.dataset.lib&&!inLib(t.dataset.lib).length)return;if(t.dataset.lib)b.lib=t.dataset.lib;b.view='home';b.mk=null;qbMStop();b.topic=t.dataset.v;if(!b.topic.startsWith('__')){b.last={lib:b.lib,topic:b.topic};qbSave()}b.mode=t.dataset.m||'study';b.i=0;b.flip=false;b.hint=false;b.sess=null;b.diff=t.dataset.diff||'All';b.show=t.dataset.show||'All';qbStopT();render();window.scrollTo(0,0)}
 if(a==='qbhome'){b.tab=b.topic?'practise':'overview';b.topic=null;b.sess=null;b.view='home';b.mk=null;qbStopT();qbMStop();render();window.scrollTo(0,0)}
 if(a==='qbmode'){b.mode=t.dataset.v;b.sess=null;b.flip=false;b.hint=false;qbStopT();render()}
 if(a==='qbdiff'){b.diff=t.dataset.v;b.i=0;b.flip=false;document.querySelectorAll('[data-act=qbdiff]').forEach(x=>x.setAttribute('aria-pressed',x===t));if(b.mode==='timed'&&b.sess)return;qbBody()}
 if(a==='qbshow'){b.show=t.dataset.v;b.i=0;b.flip=false;document.querySelectorAll('[data-act=qbshow]').forEach(x=>x.setAttribute('aria-pressed',x===t));if(b.mode==='timed'&&b.sess)return;qbBody()}
 if(a==='qbclear'){b.diff='All';b.show='All';b.i=0;render()}
 if(a==='qbprev'||a==='qbnext'){b.i+=a==='qbnext'?1:-1;b.flip=false;b.hint=false;qbBody()}
 if(a==='qbdot'){b.i=+t.dataset.v;b.flip=false;b.hint=false;qbBody()}
 if(a==='qbjumpopen'){const l=deckList();openModal(`<h2>${esc(topicName())}</h2><p class="mute small">Tap a question to jump to it.</p><div class="jump">${l.map((x,i)=>`<button data-act="qbjump" data-v="${i}"><b>${i+1}</b><span style="flex:1">${esc(x[3])}</span><span class="small mute">${QLV[x[2]]}${b.st[x[0]]?' · '+(b.st[x[0]]==='got'?'Got it':'To review'):''}</span></button>`).join('')}</div>`)}
 if(a==='qbjump'){b.i=+t.dataset.v;b.flip=false;b.hint=false;closeModal();qbBody()}
 if(a==='qbfhint'){e.stopPropagation();b.hint=!b.hint;$('#fch').classList.toggle('open',b.hint);t.setAttribute('aria-expanded',b.hint);t.querySelector('span').textContent=b.hint?'Hide hint':'Tap for a hint'}
 if(a==='qbflip'){if(t.classList.contains('face')&&e.target.closest('button,a'))return;if(b.view==='mock'&&b.mk&&b.flip)return;b.flip=!b.flip;if(b.flip&&b.sess)qbStopT();if(b.flip&&b.view==='mock'&&b.mk){const q=b.mk.ids[b.mk.i];b.mk.t[q]=b.mk.sec;qbMStop()}qbFlipUI()}
 if(a==='qbbm'){e.stopPropagation();b.bm[id]=!b.bm[id];if(!b.bm[id])delete b.bm[id];qbSave();t.setAttribute('aria-pressed',!!b.bm[id]);t.innerHTML=b.bm[id]?QI.markf:QI.mark;toast(b.bm[id]?'Saved':'Removed from saved')}
 if(a==='qbsmark'){const l=deckList(),x=l[b.i];if(!x)return;const v=t.dataset.v;b.st[x[0]]=b.st[x[0]]===v?undefined:v;if(!b.st[x[0]])delete b.st[x[0]];else{qbLog();t.classList.add('pop')}qbSave();
  if(b.st[x[0]]){toast(v==='got'?'Nice. Marked as got it.':'Added to your review list.');setTimeout(()=>{const l2=deckList();const k=l2.findIndex(q=>q[0]===x[0]);b.i=k<0?b.i:Math.min(k+1,l2.length-1);b.flip=false;b.hint=false;qbBody()},350)}else qbBody()}
 if(a==='qblen'){b.len=+t.dataset.v;qbBody()}
 if(a==='qbtl'){b.tlim=+t.dataset.v;qbBody()}
 if(a==='qbstart'){const p=deckList().map(x=>x[0]);for(let i=p.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]]}qbBegin(b.len?p.slice(0,b.len):p)}
 if(a==='qbgo'){b.sess.started=true;b.flip=false;b.hint=false;b.tsec=0;qbBody();if(b.tlim)b.tt=setInterval(qbTick,1000)}
 if(a==='qbmark'){const se=b.sess,q=se.ids[se.i];se.res[q]=t.dataset.v;b.st[q]=t.dataset.v;qbLog();qbSave();qbStopT();se.i++;se.started=false;b.flip=false;b.hint=false;b.tsec=0;qbBody()}
 if(a==='qbskip'){qbStopT();b.sess.i++;b.sess.started=false;b.flip=false;b.tsec=0;qbBody()}
 if(a==='qbend'){qbStopT();b.sess.ids=b.sess.ids.slice(0,b.sess.i);qbBody()}
 if(a==='qbretry'){qbBegin(b.sess.ids.filter(i=>b.sess.res[i]==='rev'))}
 if(a==='qbnew'){b.sess=null;qbBody()}
 if(a==='qbopen'){const x=qById(id);if(!x)return;qbStopT();qbMStop();closeModal();Object.assign(b,{view:'home',mk:null,lib:x[8],topic:x[1],mode:'study',diff:'All',show:'All',sess:null,flip:false,hint:false,q:''});b.i=deckList().findIndex(q=>q[0]===id);render();window.scrollTo(0,0)}
 if(a==='qbscroll'){const el=$('#qtiles');if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.remove('nudge');void el.offsetWidth;el.classList.add('nudge')}toast(t.dataset.m==='timed'?'Pick a topic, then press Timed.':'Pick a topic to start.')}
 if(a==='qbtab'){const v=t.dataset.v;qbStopT();qbMStop();b.topic=null;b.sess=null;b.mk=null;b.flip=false;b.hint=false;if(v==='mock'){b.view='mock'}else{b.view='home';b.tab=v}render();window.scrollTo(0,0);if(t.dataset.m==='timed')toast('Pick a topic, then press Timed.')}
 if(a==='qbsel'){b.lib=t.dataset.lib;b.sel={lib:t.dataset.lib,topic:t.dataset.v};b.q='';const q=$('#qbq');if(q)q.value='';document.querySelectorAll('.ptopic').forEach(x=>{const on=x===t;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});const r=$('#qres');if(r){r.innerHTML=qPane();if(innerWidth<900)r.scrollIntoView({behavior:'smooth',block:'start'})}}
 if(a==='qbsx'){b.sx=+t.dataset.v;b.sflip=false;b.shint=false;qbShowR2()}
 if(a==='qbsturn'){if(t.classList.contains('sface2')&&e.target.closest('button,a'))return;b.sflip=!b.sflip;const c=$('#scard');if(c)c.classList.toggle('flipped',b.sflip)}
 if(a==='qbshint'){e.stopPropagation();b.shint=!b.shint;qShowR()}
 if(a==='qbsflip'){if(e.target.closest('button'))return;const i=+t.dataset.v;b.sf=b.sf===i?null:i;document.querySelectorAll('.sflip').forEach((x,k)=>x.classList.toggle('on',k===b.sf))}
 if(a==='qbmkfrom'){b.mkScope=t.dataset.lib;b.mkGroup=t.dataset.v;b.view='mock';b.tab='mock';b.topic=null;b.mk=null;render();window.scrollTo(0,0)}
 if(a==='qbmksample'){b.mks=(b.mks||0)+1;b.mkrev=false;render()}
 if(a==='qbmkrev'){b.mkrev=!b.mkrev;render()}
 if(a==='qbfaq'){const i=+t.dataset.v;b.faq=b.faq===i?null:i;document.querySelectorAll('.fq').forEach((x,k)=>{const o=k===b.faq;x.classList.toggle('open',o);x.querySelector('button').setAttribute('aria-expanded',o)})}
 if(a==='qbmockopen'){b.view='mock';b.tab='mock';b.topic=null;b.mk=null;qbStopT();qbMStop();render();window.scrollTo(0,0)}
 if(a==='qbmkscope'){b.mkScope=t.dataset.v;render()}
 if(a==='qbmkgroup'){b.mkGroup=t.dataset.v;render()}
 if(a==='qbmklen'){b.mkLen=+t.dataset.v;render()}
 if(a==='qbmktime'){b.mkTime=+t.dataset.v;render()}
 if(a==='qbmkstart'){const ids=mkPick();if(!ids.length){toast('No questions match. Try another option.');return}const name=b.mkScope==='T'?'Technicals':b.mkScope==='A'?'Everything':b.mkGroup;b.mk={ids,i:0,res:{},t:{},sec:0,name,done:false};qbMStart();window.scrollTo(0,0)}
 if(a==='qbmk'){const m=b.mk;if(!m||!b.flip)return;const q=m.ids[m.i],v=t.dataset.v;m.res[q]=v;if(m.t[q]==null)m.t[q]=m.sec;b.st[q]=v==='n'?'got':'rev';qbLog();qbSave();m.i++;if(m.i>=m.ids.length)qbMFinish();else qbMStart()}
 if(a==='qbmkend'){const m=b.mk;if(m&&Object.keys(m.res).length)qbMFinish();else{qbMStop();b.mk=null;render()}}
 if(a==='qbmkfix'){const m=b.mk;b.mkFix=m.ids.filter(i=>m.res[i]&&m.res[i]!=='n');Object.assign(b,{view:'home',mk:null,topic:'__mock',mode:'study',diff:'All',show:'All',i:0,flip:false,hint:false,sess:null});render();window.scrollTo(0,0)}
 if(a==='qbmkagain'){b.mk=null;render();window.scrollTo(0,0)}
});
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.mode.gl,.dmtype');if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');c.style.setProperty('--rx',((.5-y)*7).toFixed(2)+'deg');c.style.setProperty('--ry',((x-.5)*9).toFixed(2)+'deg')});
document.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest('.mode.gl');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
document.addEventListener('keydown',e=>{const b=S.qb;
 if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('tile')){e.preventDefault();e.target.click();return}
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('#modal').classList.contains('open'))return;
 const pk=s=>{const x=document.querySelector(s);if(x&&!x.disabled){e.preventDefault();x.click()}};
 if(b.view==='mock'&&b.mk&&!b.mk.done){if(e.key==='h'||e.key==='H')pk('[data-act=qbfhint]');if(e.key===' ')pk('.face.front .fbtns [data-act=qbflip]');if(['1','2','3'].includes(e.key))pk(`[data-act=qbmk][data-v=${'npm'[+e.key-1]}]`);return}
 if(!b.topic)return;
 const pick=s=>{const x=document.querySelector(s);if(x&&!x.disabled){e.preventDefault();x.click();return true}};
 if(e.key==='Enter')pick('[data-act=qbgo]');
 if(e.key==='h'||e.key==='H')pick('[data-act=qbfhint]');
 if(e.key===' ')pick(b.flip?'.face.back .fbtns [data-act=qbflip]':'.face.front .fbtns [data-act=qbflip]');
 if(e.key==='ArrowRight')pick('[data-act=qbnext]');if(e.key==='ArrowLeft')pick('[data-act=qbprev]');
 if(e.key==='1')pick(b.mode==='study'?'[data-act=qbsmark][data-v=got]':'[data-act=qbmark][data-v=got]');
 if(e.key==='2')pick(b.mode==='study'?'[data-act=qbsmark][data-v=rev]':'[data-act=qbmark][data-v=rev]')});
document.addEventListener('input',e=>{if(e.target.id==='qbq'){S.qb.q=e.target.value;const r=$('#qres');if(r)r.innerHTML=S.qb.tab==='practise'||S.qb.topic?qPane():qHomeBody();document.querySelectorAll('.ptopic').forEach(x=>x.classList.toggle('on',!S.qb.q&&x.dataset.v===S.qb.sel.topic&&x.dataset.lib===S.qb.sel.lib))}});


const isDark=()=>document.documentElement.getAttribute('data-theme')==='dark';
function render(){S.qb.theme=isDark()?'dark':'light';
 view.innerHTML=questions();
 const sl=$('#qbslot');if(sl)sl.innerHTML=qbBar('questions');
 requestAnimationFrame(()=>{const rl=document.querySelector('.rail');if(rl)document.body.style.setProperty('--railh',rl.offsetHeight+'px')})}
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('click',e=>{const c=e.target.closest('[data-act=close]');if(c)closeModal();
 const a=e.target.closest('a[href^="#"]');if(a){const k=a.getAttribute('href').slice(1),u=(window.DM_URLS||{})[k];if(u){e.preventDefault();location.href=u}}});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
render();
})();

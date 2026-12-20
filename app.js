'use strict';
const $=s=>document.querySelector(s),K='gm_v1';
let S={cards:[],boxes:[],box:null,hist:[],sel:[],dn:'My Box',dt:100,anim:true,view:'home'};
try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
S.view='home';let cf='all',hf='all',tmpImg='';
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('Storage full - use smaller images or image URLs')}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const TL={epic:'EPIC',bigtime:'BIG TIME',normal:'NORMAL'};
if((navigator.hardwareConcurrency||4)<=2)document.body.classList.add('lite');
function rnd(n){const lim=Math.floor(4294967296/n)*n;let x;do{x=crypto.getRandomValues(new Uint32Array(1))[0]}while(x>=lim);return x%n}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',2200)}
const snap=c=>({cardId:c.id,name:c.name,ovr:c.ovr,type:c.type,img:c.img,pos:c.pos,club:c.club,country:c.country});
const obt=id=>S.hist.find(h=>h.cardId===id);
const cardH=(o,locked)=>`<div class="card ${o.type} ${locked?'locked':''}"><div class="ovr">${esc(o.ovr)}<small>${esc(o.pos)}</small></div><div class="ph">${o.img?`<img src="${esc(o.img)}" alt="" loading="lazy">`:'⚽'}</div><div class="nm">${esc(o.name)}</div><div class="bd">${TL[o.type]}</div></div>`;
const pool=()=>S.box?S.box.pool:[];
const spec=()=>pool().filter(p=>p.k==='s');
/* ---------- Box player preview helpers ---------- */
let pvOpen=false;const nf=()=>({s:new Set(),n:[0,0]});let fresh=nf();
function boxSpecs(b){if(b.specs)return b.specs;                       /* all special cards this box started with (snapshots) */
 const m=new Map();b.pool.filter(p=>p.k==='s').forEach(p=>m.set(p.snap.cardId,p.snap));
 S.hist.filter(h=>h.box===b.name&&h.cardId).forEach(h=>{if(!m.has(h.cardId))m.set(h.cardId,h)});
 b.specs=[...m.values()];save();return b.specs}                         /* boxes started before this feature are rebuilt once, then frozen */
const normGot=b=>Math.max(0,b.size-boxSpecs(b).length)-b.pool.filter(p=>p.k==='n').length;
function boxPreview(b){const sp=boxSpecs(b),rem=new Set(b.pool.filter(p=>p.k==='s').map(p=>p.snap.cardId));
 const nT=Math.max(0,b.size-sp.length),nG=normGot(b),tot=b.size,got=tot-b.pool.length;
 const cards=sp.map(c=>{const g=!rem.has(c.cardId);return`<div class="pv ${g?'obt':'av'}${g&&fresh.s.has(c.cardId)?' fresh':''}" data-st="${g?'obtained':'available'}">${cardH(c)}<span class="stamp">✔ OBTAINED</span><span class="pst">${g?'OBTAINED':'AVAILABLE'}</span></div>`}).join('');
 const norm=Array.from({length:nT},(_,i)=>{const g=i<nG;return`<div class="nt ${g?'obt':''}${g&&i>=fresh.n[0]&&i<fresh.n[1]?' fresh':''}" data-st="${g?'obtained':'available'}"><b>#${i+1}</b>${g?'✔':''}<small>NORMAL</small></div>`}).join('');
 return`<div id="pv" class="p"><h2 style="margin-top:0">BOX PLAYERS</h2><div class="stats"><div class="stat"><b id="pv-t">${tot}</b><small>TOTAL</small></div><div class="stat"><b id="pv-o">${got}</b><small>OBTAINED</small></div><div class="stat"><b id="pv-r">${b.pool.length}</b><small>REMAINING</small></div></div>
 ${sp.length?`<h2>SPECIAL PLAYERS (${sp.length})</h2><div class="grid pg">${cards}</div>`:''}${nT?`<h2>NORMAL PLAYERS (${nT})</h2><div class="ng">${norm}</div>`:''}</div>`}
function odds(){const N=pool().length,s=spec(),E=s.length,k=Math.min(10,N);let q=1;for(let i=0;i<k;i++){q*=(N-E-i)<=0?0:(N-E-i)/(N-i)}
 return{N,E,epic:s.filter(p=>p.snap.type==='epic').length,bt:s.filter(p=>p.snap.type==='bigtime').length,n10:N?1-q:0,k}}
const pct=x=>(x*100).toFixed(2)+'%';
const chips=(list,cur,a)=>`<div class="chips">${list.map(([v,l])=>`<button class="${cur===v?'on':''}" data-a="${a}" data-id="${v}">${l}</button>`).join('')}</div>`;

const V={
home(){const o=odds(),b=S.box,done=b?b.size-o.N:0;
 const feat=S.cards.filter(c=>S.sel.includes(c.id)).slice(0,3);
 return`<div class="p hero"><h1>${b?esc(b.name):'NO BOX OPEN'}</h1><div class="dim">Premium Box Draw</div>
 <div class="row" style="justify-content:center;margin-top:10px">${feat.map(c=>`<div style="width:90px">${cardH(c)}</div>`).join('')}</div>
 <button class="btn big" data-a="go" data-id="${b?'draw':'box'}">${b?'OPEN BOX':'SET UP BOX'}</button></div>
 <div class="stats">${[['Total Players',b?b.size:0],['Remaining',o.N],['Total Draws',S.hist.length],['Epic Left',o.epic],['Big Time Left',o.bt],['Obtained',new Set(S.hist.filter(h=>h.type!=='normal').map(h=>h.cardId)).size]].map(([l,v])=>`<div class="stat"><b>${v}</b><small>${l}</small></div>`).join('')}</div>
 <h2>BOX PROGRESS</h2><div class="bar"><i style="width:${b?done/b.size*100:0}%"></i></div><div class="dim">${b?done+' / '+b.size+' opened':'-'}</div>`},
draw(){const b=S.box;if(!b)return`<div class="p">No active box. <button class="btn s" data-a="go" data-id="box">Box Settings</button></div>`;
 const N=pool().length;
 return`<div class="p hero"><div class="boxart">📦</div><h1>${esc(b.name)}</h1><div class="dim">${N} remaining · ${odds().E} special inside</div>
 <div class="row" style="justify-content:center;margin-top:12px"><button class="btn big" ${N?'':'disabled'} data-a="draw" data-id="1">DRAW ×1</button><button class="btn big b" ${N?'':'disabled'} data-a="draw" data-id="10">DRAW ×10</button></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn b" data-a="pv">${pvOpen?'HIDE BOX PLAYERS':'VIEW BOX PLAYERS'}</button></div></div>${pvOpen?boxPreview(b):''}`},
coll(){const f=cf,L=S.cards.filter(c=>f==='all'||f===c.type||(f==='sel'&&S.sel.includes(c.id))||(f==='got'&&obt(c.id))||(f==='not'&&!obt(c.id)));
 const ep=S.cards.filter(c=>c.type==='epic').length,bt=S.cards.length-ep,og=S.cards.filter(c=>obt(c.id)).length;
 const sec=t=>{const l=L.filter(c=>c.type===t);return`<h2>${t==='epic'?'EPIC COLLECTION':'BIG TIME COLLECTION'} (${l.length})</h2><div class="grid">${l.map(c=>{const g=obt(c.id),on=S.sel.includes(c.id);
 return`<div class="${on?'on-box':''}" style="border-radius:14px">${cardH(c,!c.active)}<span class="tag">${g?'✔ Draw #'+g.n:'Not obtained'} · ${c.active?'Active':'Inactive'}${c.country||c.club?' · '+esc([c.country,c.club].filter(Boolean).join(' / ')):''}</span>
 <div class="ctl"><button class="btn s ${on?'r':''}" data-a="tsel" data-id="${c.id}">${on?'REMOVE FROM BOX':'ADD TO BOX'}</button><button class="btn s b" data-a="edit" data-id="${c.id}">Edit</button><button class="btn s g" data-a="act" data-id="${c.id}">${c.active?'Deactivate':'Activate'}</button><button class="btn s r" data-a="del" data-id="${c.id}">Delete</button></div></div>`}).join('')||'<div class="dim">Nothing here</div>'}</div>`};
 return`<h2>MY SPECIAL PLAYER COLLECTION</h2><div class="stats">${[['Epic',ep],['Big Time',bt],['Total',S.cards.length],['In Box',S.sel.length],['Obtained',og],['Not Obtained',S.cards.length-og]].map(([l,v])=>`<div class="stat"><b>${v}</b><small>${l}</small></div>`).join('')}</div>
 <div class="row" style="margin:10px 0"><button class="btn" data-a="edit" data-id="">+ ADD CARD</button></div>
 ${chips([['all','All'],['epic','Epic Only'],['bigtime','Big Time Only'],['sel','Selected for Box'],['got','Obtained'],['not','Not Obtained']],f,'cf')}${sec('epic')}${sec('bigtime')}`},
hist(){const n=S.hist.length,L=S.hist.filter(h=>hf==='all'||(hf==='sp'?h.type!=='normal':h.type==='normal'));
 return`<div class="hh"><h2>DRAW HISTORY (${n})</h2><button class="btn s dg" data-a="resetHist" ${n?'':'disabled'}>RESET DRAW HISTORY</button></div>`+(n?`${chips([['all','All'],['sp','Epic / Big Time'],['n','Normal']],hf,'hf')}<div class="hg">${L.map(h=>h.type==='normal'?`<div class="h"><b>#${h.n}</b>Normal</div>`:`<div class="h ${h.type}"><b>#${h.n}</b>${esc(h.name)}<br>${esc(h.ovr)}<br>${TL[h.type]}</div>`).join('')||'<div class="dim">No draws match this filter</div>'}</div>`:`<div class="p dim" style="text-align:center;padding:22px 12px">No draw history available yet. Start drawing to see your results here.</div>`)},
box(){const act=S.cards.filter(c=>c.active);
 return`<h2>BOX SETTINGS</h2><div class="p"><label>Box name</label><input data-b="dn" value="${esc(S.dn)}"><label>Total players in box</label><input type="number" min="1" data-b="dt" value="${S.dt}">
 <label>Special cards selected: ${S.sel.length} (select in Collection → ADD TO BOX, or tap here)</label>
 <div class="chips" style="flex-wrap:wrap">${act.map(c=>`<button class="${S.sel.includes(c.id)?'on':''}" data-a="tsel" data-id="${c.id}">${esc(c.name)} ${esc(c.ovr)} ${TL[c.type]}</button>`).join('')||'<span class="dim">Add cards in Collection first</span>'}</div>
 <div class="row"><button class="btn" data-a="apply">START BOX</button><button class="btn b" data-a="saveBox">Save Config</button></div></div>
 <h2>SAVED BOXES</h2>${S.boxes.map(b=>`<div class="p row"><div style="flex:1">${esc(b.name)}<br><span class="dim">${b.total} players / ${b.sel.length} special</span></div><button class="btn s b" data-a="loadBox" data-id="${b.id}">Load</button><button class="btn s r" data-a="delBox" data-id="${b.id}">Delete</button></div>`).join('')||'<div class="dim">None saved</div>'}
 ${S.box?`<h2>ACTIVE BOX</h2><div class="p">${esc(S.box.name)} - ${pool().length}/${S.box.size} left <button class="btn s r" data-a="resetBox">Reset Box</button></div>`:''}`},
odds(){const o=odds();if(!S.box)return`<div class="p">No active box.</div>`;
 return`<h2>PROBABILITY</h2><div class="stats">${[['Remaining',o.N],['Special left',o.E],['Box opened',pct((S.box.size-o.N)/S.box.size)],['Any Epic next draw',pct(o.N?o.epic/o.N:0)],['Any Big Time',pct(o.N?o.bt/o.N:0)],['≥1 special in next '+o.k,pct(o.n10)]].map(([l,v])=>`<div class="stat"><b style="font-size:15px">${v}</b><small>${l}</small></div>`).join('')}</div>
 <h2>PER CARD (next draw)</h2>${spec().map(p=>`<div class="p row"><div style="flex:1">${esc(p.snap.name)} ${esc(p.snap.ovr)} · ${TL[p.snap.type]}</div><b>${pct(1/o.N)}</b></div>`).join('')||'<div class="dim">No specials left</div>'}
 <div class="dim">Exact sampling without replacement: every remaining player has probability 1/N; P(≥1 in next k) = 1 − C(N−E,k)/C(N,k).</div>`},
settings(){return`<h2>SETTINGS</h2><div class="p"><div class="row"><label style="flex:1">Reveal animations</label><button class="btn s ${S.anim?'':'g'}" data-a="anim">${S.anim?'ON':'OFF'}</button></div></div>
 <div class="p"><div class="row"><button class="btn b" data-a="backup">Backup JSON</button><label class="btn g" style="display:inline-block">Restore<input type="file" accept=".json" id="rf" hidden></label></div></div>
 <div class="p row"><button class="btn r" data-a="resetBox">Reset current box</button><button class="btn r" data-a="resetAll">Reset all data</button></div>
 <div class="dim">Independent simulation. Not affiliated with Konami or eFootball.</div>`}
};
const NAV=[['home','🏠','HOME'],['draw','📦','DRAW'],['coll','🃏','CARDS'],['hist','📜','HISTORY'],['box','⚙','BOX'],['odds','📊','ODDS']];
function render(){$('#app').innerHTML=(V[S.view]||V.home)();if(S.view==='draw')fresh=nf();$('#nav').innerHTML=NAV.map(([v,i,l])=>`<button class="${S.view===v?'on':''}" data-a="go" data-id="${v}"><i>${i}</i>${l}</button>`).join('')}
const ov=h=>{const o=$('#ov');o.innerHTML=h;o.classList.add('on')},close=()=>$('#ov').classList.remove('on');
const dlg=(msg,fn,title,yes,no)=>{ov(`<div class="modal" role="dialog" aria-modal="true">${title?`<h3 class="mt">${esc(title)}</h3>`:''}<div>${esc(msg)}</div><div class="row" style="margin-top:14px"><button class="btn g" data-a="close">${esc(no||'Cancel')}</button><button class="btn r" id="yes">${esc(yes||'Confirm')}</button></div></div>`);$('#yes').onclick=()=>{close();fn()}};

function form(id){const c=S.cards.find(x=>x.id===id)||{type:'epic',active:true};tmpImg=c.img||'';
 ov(`<div class="modal"><h2 style="margin-top:0">${id?'EDIT':'ADD'} CARD</h2>
 <label>Player name</label><input id="fn" value="${esc(c.name)}"><label>OVR</label><input id="fo" type="number" value="${esc(c.ovr)}">
 <label>Card type</label><select id="ft"><option value="epic" ${c.type==='epic'?'selected':''}>Epic</option><option value="bigtime" ${c.type==='bigtime'?'selected':''}>Big Time</option></select>
 <label>Image URL</label><input id="fu" value="${esc(c.img&&c.img.startsWith('data:')?'':c.img)}" placeholder="https://..."><label>…or upload</label><input id="fi" type="file" accept="image/*">
 <label>Position</label><input id="fp" value="${esc(c.pos)}" placeholder="CF, SS, AMF…"><label>Country</label><input id="fc" value="${esc(c.country)}"><label>Club</label><input id="fb" value="${esc(c.club)}">
 <label>Status</label><select id="fs"><option value="1">Active</option><option value="0" ${c.active===false?'selected':''}>Inactive</option></select>
 <div class="row"><button class="btn" id="sv">SAVE CARD</button><button class="btn g" data-a="close">Cancel</button></div></div>`);
 $('#fi').onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=im.width*k;cv.height=im.height*k;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);tmpImg=cv.toDataURL('image/jpeg',.8);$('#fu').value=''};im.src=URL.createObjectURL(f)};
 $('#sv').onclick=()=>{const name=$('#fn').value.trim(),ovr=+$('#fo').value;if(!name||!(ovr>0))return toast('Name and OVR required');
  const d={name,ovr,type:$('#ft').value,img:$('#fu').value.trim()||tmpImg,pos:$('#fp').value.trim(),country:$('#fc').value.trim(),club:$('#fb').value.trim(),active:$('#fs').value==='1'};
  if(id)Object.assign(c,d);else S.cards.push({id:uid(),...d});
  if(!d.active)S.sel=S.sel.filter(x=>x!==id);save();close();render()}}

function doDraw(n){const b=S.box;n=Math.min(n,b.pool.length);const res=[],n0=normGot(b);
 for(let i=0;i<n;i++){const it=b.pool.splice(rnd(b.pool.length),1)[0];const e=it.k==='s'?{...it.snap}:{type:'normal'};e.n=S.hist.length+1;e.box=b.name;S.hist.push(e);res.push(e)}
 fresh={s:new Set(res.filter(r=>r.cardId).map(r=>r.cardId)),n:[n0,normGot(b)]};save();reveal(res)}
/* ---------- Cinematic rarity reveal (Epic / Big Time videos) ---------- */
const RV_SRC={bigtime:'bigtime.mp4',epic:'epic.mp4'};   /* relative to index.html (repo root) - works on GitHub Pages project sites */
const rarityVideo=t=>RV_SRC[t]||null;           /* rarity comes from the card's stored type */
let rvEl=null,rvTok=0,rvSkip=null,rvMuted=false;
const RV_EVT=['onended','onerror','onplaying','onprogress','onloadeddata','oncanplay','ontimeupdate'];
function rvInit(){if(rvEl)return;const d=document.createElement('div');d.id='rv';
 d.innerHTML='<video playsinline webkit-playsinline preload="auto" disablepictureinpicture controlslist="nodownload noremoteplayback"></video><div class="rv-load"><i></i>LOADING</div><button class="btn g s rv-mute" aria-label="Sound"></button><button class="btn rv-skip">SKIP ANIMATION</button>';
 document.body.appendChild(d);rvEl=d;
 d.querySelector('.rv-skip').onclick=()=>skipRevealAnimation();
 d.querySelector('.rv-mute').onclick=()=>{rvMuted=!rvMuted;d.querySelector('video').muted=rvMuted;rvBtn()};
 addEventListener('keydown',e=>{if(rvEl.classList.contains('on')&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){e.preventDefault();skipRevealAnimation()}});
 /* if the OS pauses the video (app switched away / call), resume it when the page is visible again */
 document.addEventListener('visibilitychange',()=>{const v=rvEl.querySelector('video');if(rvSkip&&!document.hidden&&v.paused&&!v.ended){const p=v.play();p&&p.catch&&p.catch(()=>{})}})}
const rvBtn=()=>{rvEl.querySelector('.rv-mute').textContent=rvMuted?'🔇':'🔊'};
function resetRevealVideo(){rvTok++;rvSkip=null;if(!rvEl)return;
 const v=rvEl.querySelector('video');RV_EVT.forEach(n=>v[n]=null);try{v.pause()}catch(e){}
 v.removeAttribute('src');try{v.load()}catch(e){}rvEl.classList.remove('on','ld')}
function skipRevealAnimation(){if(rvSkip)rvSkip()}
/* Stage 1 = video only (no card exists in the page). Stage 2 = done(), which reveals the stored player object p.
   Completion is decided ONLY by the video's 'ended' event (or Skip). The 15s guard below is a failure safety net:
   it is re-armed by every progress/timeupdate event, so it can never fire during healthy playback. */
function playRarityReveal(p,done){const src=rarityVideo(p.type);if(!src)return done();
 rvInit();resetRevealVideo();const tok=rvTok,v=rvEl.querySelector('video');let fin=false,g=0;
 const ovl=$('#ov');ovl.innerHTML='';ovl.classList.add('on');      /* nothing from a previous card can show under the video */
 const end=()=>{if(fin||tok!==rvTok)return;fin=true;clearTimeout(g);rvSkip=null;
  RV_EVT.forEach(n=>v[n]=null);try{v.pause()}catch(e){}rvEl.classList.remove('on','ld');
  done();setTimeout(()=>{if(tok===rvTok){v.removeAttribute('src');try{v.load()}catch(e){}}},450)};
 const arm=()=>{if(fin||tok!==rvTok)return;clearTimeout(g);g=setTimeout(end,15000)};
 rvSkip=end;rvBtn();v.muted=rvMuted;rvEl.classList.add('on','ld');
 v.onprogress=v.onloadeddata=v.oncanplay=v.ontimeupdate=arm;
 v.onplaying=()=>{if(tok!==rvTok)return;rvEl.classList.remove('ld');arm()};
 v.onended=end;v.onerror=end;arm();
 v.src=src;try{v.currentTime=0}catch(e){}v.load();
 const pr=v.play();if(pr&&pr.catch)pr.catch(err=>{if(tok!==rvTok)return;
  if(err&&err.name==='NotAllowedError'&&!v.muted){v.muted=true;rvMuted=true;rvBtn();const p2=v.play();p2&&p2.catch&&p2.catch(end)}else end()})}
function showPlayerReveal(r,next,skipAll){
 ov(`<div class="flash ${r.type}">${r.type==='epic'?'EPIC FOUND':'BIG TIME FOUND'}</div><div class="reveal">${cardH(r)}</div><div style="margin-top:12px;font-weight:900">#${r.n} · ${esc(r.name)} · ${esc(r.ovr)}</div><div class="dim">${esc([r.pos,r.club,r.country].filter(Boolean).join(' · '))}</div><div class="row" style="margin-top:12px"><button class="btn" id="nx">NEXT</button><button class="btn g" id="sk">Skip</button></div>`);
 $('#nx').onclick=next;$('#sk').onclick=skipAll}
function reveal(res){let sk=false;const sp=res.filter(r=>r.type!=='normal');
 const summary=()=>{ov(`<div class="modal"><h2 style="margin-top:0">RESULTS</h2><div class="grid" style="grid-template-columns:repeat(${res.length>1?3:1},1fr);max-width:${res.length>1?'100%':'180px'};margin:auto">${res.map(r=>r.type==='normal'?`<div class="h"><b>#${r.n}</b>Normal</div>`:cardH(r)).join('')}</div><div class="row" style="margin-top:12px;justify-content:center"><button class="btn" data-a="close">OK</button></div></div>`);render()};
 let i=0;const step=()=>{if(sk||i>=sp.length)return summary();const r=sp[i++];
  const show=()=>showPlayerReveal(r,step,()=>{sk=true;summary()});
  S.anim&&rarityVideo(r.type)?playRarityReveal(r,show):show()};
 if(!S.anim||sp.length)return step();
 ov(`<div class="boxart shake">📦</div><button class="btn g" id="sk0" style="margin-top:20px">Skip Animation</button>`);
 const t=setTimeout(()=>{if(!sk)step()},900);$('#sk0').onclick=()=>{sk=true;clearTimeout(t);summary()}}

const A={
 go(id){close();S.view=id;render();scrollTo(0,0)},close,cf(v){cf=v;render()},hf(v){hf=v;render()},
 edit:form,draw:id=>doDraw(+id),
 tsel(id){const i=S.sel.indexOf(id);i<0?S.sel.push(id):S.sel.splice(i,1);save();render()},
 act(id){const c=S.cards.find(x=>x.id===id);c.active=!c.active;if(!c.active)S.sel=S.sel.filter(x=>x!==id);save();render()},
 del(id){dlg('Delete this card? Draw History is kept.',()=>{S.cards=S.cards.filter(x=>x.id!==id);S.sel=S.sel.filter(x=>x!==id);save();render()})},
 apply(){const sel=S.cards.filter(c=>S.sel.includes(c.id)&&c.active),t=Math.floor(+S.dt);
  if(!(t>=1))return toast('Enter a valid box size');if(sel.length>t)return toast('Box smaller than selected cards');
  const go=()=>{S.box={name:S.dn||'Box',size:t,orig:sel.map(c=>c.id),specs:sel.map(snap),pool:[...sel.map(c=>({k:'s',snap:snap(c)})),...Array.from({length:t-sel.length},()=>({k:'n'}))]};save();toast('Box ready');A.go('draw')};
  S.box&&S.box.pool.length?dlg('Replace the current box?',go):go()},
 saveBox(){S.boxes.push({id:uid(),name:S.dn||'Box',total:+S.dt,sel:[...S.sel]});save();render()},
 loadBox(id){const b=S.boxes.find(x=>x.id===id);S.dn=b.name;S.dt=b.total;S.sel=b.sel.filter(x=>S.cards.some(c=>c.id===x));save();render()},
 delBox(id){dlg('Delete saved box config?',()=>{S.boxes=S.boxes.filter(x=>x.id!==id);save();render()})},
 resetBox(){if(!S.box)return;dlg('Rebuild the current box from its original settings? History is kept.',()=>{const b=S.box,
  sp=boxSpecs(b).map(x=>{const c=S.cards.find(k=>k.id===x.cardId);return c?snap(c):x});
  b.specs=sp;b.orig=sp.map(x=>x.cardId);b.pool=[...sp.map(x=>({k:'s',snap:x})),...Array.from({length:Math.max(0,b.size-sp.length)},()=>({k:'n'}))];fresh=nf();save();render()})},
 pv(){pvOpen=!pvOpen;render();if(pvOpen){const e=$('#pv');e&&e.scrollIntoView({behavior:'smooth',block:'start'})}},
 resetAll(){dlg('Erase ALL data?',()=>{localStorage.removeItem(K);location.reload()})},
 resetHist(){if(!S.hist.length)return;dlg('Are you sure you want to permanently delete all your draw history? This action cannot be undone.',()=>{S.hist=[];hf='all';save();render();toast('Draw history has been successfully reset!')},'Reset Draw History?','Yes, Reset History','Cancel')},
 anim(){S.anim=!S.anim;save();render()},
 backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='gamingmeraz-backup.json';a.click()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset.id)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.b){S[t.dataset.b]=t.type==='number'?+t.value:t.value;save()}
 if(t.id==='rf'){const f=t.files[0];if(!f)return;f.text().then(x=>{try{const d=JSON.parse(x);if(!Array.isArray(d.cards))throw 0;S=Object.assign(S,d);S.view='settings';save();render();toast('Restored')}catch(_){toast('Invalid backup')}})}});
render();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(()=>{}));

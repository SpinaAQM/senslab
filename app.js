{
'use strict';
const $=id=>document.getElementById(id),qa=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('senslab:'+k);return v!=null?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('senslab:'+k,JSON.stringify(v))}catch(e){}}};
let LANG=LS.get('lang',null)||(((navigator.language||'en').toLowerCase().startsWith('it'))?'it':'en');
const t=(k,v)=>{let s=(T[LANG]&&T[LANG][k]!=null)?T[LANG][k]:(T.it[k]!=null?T.it[k]:k);if(v)for(const x in v)s=String(s).split('{'+x+'}').join(v[x]);return s};
const toast=m=>{const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2000)};
const fmt=(v,d=1)=>isFinite(v)?(+(+v).toFixed(d)).toLocaleString(LANG==='it'?'it-IT':'en-US',{maximumFractionDigits:d}):'—';
const fnum=(v,d)=>isFinite(v)?String(+(+v).toFixed(d)):'';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const median=a=>{const b=a.filter(isFinite).sort((x,y)=>x-y);if(!b.length)return NaN;const m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
const mean=a=>{const b=a.filter(isFinite);return b.length?b.reduce((s,x)=>s+x,0)/b.length:NaN};
const rnd=(a,b)=>a+Math.random()*(b-a),sgn=()=>Math.random()<.5?-1:1;
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const dateF=ts=>new Date(ts).toLocaleDateString(LANG==='it'?'it-IT':'en-US',{day:'numeric',month:'short',year:'numeric'});

/* ---------- GIOCHI ---------- */
const GEN={tac:[35,60],arena:[22,40],br:[25,45],build:[20,40],fast:[18,35],sim:[30,60],pve:[25,45],single:[20,45],train:[25,55]};
const ALIAS={cs2:'cs counterstrike csgo',val:'valo',r6:'r6s siege',ow2:'ow overwatch',cod:'cod wz warzone',fn:'fortnite',kovaak:'kovaaks',apex:'apex',rivals:'mr'};
const mk=o=>{if(o.y==='mc'){o.deg=s=>1.2*Math.pow(0.6*s/200+0.2,3);o.inv=d=>(Math.cbrt(d/1.2)-0.2)/0.6*200}else if(o.y>0){const f=o.off||0;o.deg=s=>o.y*(s+f);o.inv=d=>d/o.y-f}else{o.deg=o.inv=null}
  o.ok=!!o.deg;o.key=norm(o.n+' '+(ALIAS[o.id]||'')+' '+o.n.split(/[\s:/().-]+/).filter(Boolean).map(w=>/^\d/.test(w)?w:w[0]).join(''));return o};
const BASE=RAW.map(([id,n,y,off,g,c,note,main])=>mk({id,n,y,off,g,c,note,main:!!main,d:id==='r6'?0:id==='fn'?1:null}));
const D=(g,v)=>g.d!=null?g.d:(v>=100?0:v>=10?1:v>=1?2:3);
let custom=LS.get('custom',[]).map(c=>mk(Object.assign({custom:true,c:'u',g:'single'},c)));
const saveCustom=()=>LS.set('custom',custom.map(({deg,inv,ok,key,...r})=>r));
const games=()=>BASE.map(b=>custom.find(c=>c.id===b.id)||b).concat(custom.filter(c=>!BASE.some(b=>b.id===c.id)));
const byId=id=>games().find(g=>g.id===id);
const G=id=>{const g=byId(id);return g&&g.ok?g:BASE[0]};
const gNote=g=>Array.isArray(g.note)?g.note[LANG==='it'?0:1]:(g.note||t('conf_'+g.c)+'.');

/* ---------- PROFILO ---------- */
const DEF={done:false,name:'',mouse:'',dpi:800,hz:1000,mouseW:6.5,padW:45,space:null,grip:'',fov:103,game:'cs2',sens:null};
let P=Object.assign({},DEF,LS.get('profile',{}));
let H=LS.get('history',[]),TS=LS.get('tests',[]);
const saveP=()=>LS.set('profile',P),saveH=()=>LS.set('history',H.slice(-300)),saveT=()=>LS.set('tests',TS.slice(-150));
const cm360=(g,s,dpi=P.dpi)=>{if(!g||!g.ok||!(s>0)||!(dpi>0))return NaN;const d=g.deg(s);return d>0?360*2.54/(dpi*d):NaN};
const sensFor=(g,cm,dpi=P.dpi)=>{if(!g||!g.ok||!(cm>0)||!(dpi>0))return NaN;const s=g.inv(360*2.54/(dpi*cm));return s>0?s:NaN};
const roundS=(g,v)=>{if(!isFinite(v))return NaN;const f=10**D(g,v);return Math.max(1/f,Math.round(v*f)/f)};
const travel=()=>P.space>0?+P.space:Math.max(2,P.padW-P.mouseW);
const curCm=()=>cm360(G(P.game),P.sens);
function addHist(type){const cm=curCm();if(!isFinite(cm))return;const L=H[H.length-1];
  if(L&&L.gid===P.game&&L.dpi===P.dpi&&Math.abs(L.sens-P.sens)<1e-9)return;
  H.push({ts:Date.now(),type,gid:P.game,sens:P.sens,dpi:P.dpi,cm:+cm.toFixed(2)});saveH()}
/* migrazione dalla versione precedente */
if(!LS.get('profile',null)){const o=LS.get('state',null);if(o&&o.sens){P.dpi=+o.dpi||800;P.game=byId(o.game)?o.game:'cs2';P.sens=+o.sens;P.padW=+o.pad||45;P.done=true;
  (LS.get('profiles',[])||[]).slice().reverse().forEach(p=>{if(p.gid&&p.sens)H.push({ts:Date.now()-1000,type:'manual',gid:p.gid,sens:+p.sens,dpi:+p.dpi,cm:+(+p.cm).toFixed(2)})});
  addHist('setup');saveP()}}
let manT;const manualLog=()=>{clearTimeout(manT);manT=setTimeout(()=>{addHist('manual');if(view==='profile')renderProfile()},2500)};
function setDpi(v){v=+v;if(!(v>=50))return;const g=G(P.game),cm=curCm();P.dpi=v;
  if(isFinite(cm)){const ns=roundS(g,sensFor(g,cm,v));if(isFinite(ns)&&ns!==P.sens){P.sens=ns;toast(t('pr_dpi_kept',{s:fmt(ns,D(g,ns)),c:fmt(cm,1)}))}}
  saveP();addHist('dpi');renderAll()}
function setMain(gid,sens,type){P.game=gid;P.sens=sens;P.done=true;saveP();if(type)addHist(type);renderAll()}

/* ---------- SELETTORE GIOCHI ---------- */
let pickCb=null,pickO={};
const gameBtn=(el,txt)=>{el.innerHTML=`<span>${esc(txt)}</span><em>${esc(t('change'))} ▾</em>`};
function openPick(o,cb){pickO=o||{};pickCb=cb;$('pick').hidden=false;$('pickQ').value='';renderPick();setTimeout(()=>$('pickQ').focus(),30)}
function closePick(){$('pick').hidden=true;pickCb=null}
function renderPick(){
  const q=norm($('pickQ').value),all=games().filter(g=>pickO.calib||g.ok);
  const row=g=>`<button data-id="${esc(g.id)}"><span>${esc(g.n)}</span><small>${g.ok?(g.custom?esc(t('conf_u')):''):esc(t('conf_k'))}</small></button>`;
  let h='';
  if(q){const l=all.filter(g=>g.key.includes(q));h=l.length?l.map(row).join(''):`<p class="empty">${esc(t('nores'))}</p>`}
  else{
    if(pickO.newOpt)h+=`<button data-id="__new"><span><b>${esc(t('cal_new'))}</b></span></button>`;
    if(pickO.calib){const n=all.filter(g=>!g.ok);if(n.length)h+=`<h4>${esc(t('grp_need'))}</h4>`+n.map(row).join('')}
    const added=all.filter(g=>g.ok&&g.custom&&!BASE.some(b=>b.id===g.id));if(added.length)h+=`<h4>${esc(t('grp_added'))}</h4>`+added.map(row).join('');
    h+=`<h4>${esc(t('popular'))}</h4>`+all.filter(g=>g.ok&&g.main).map(row).join('');
    for(const k in GEN){const l=all.filter(g=>g.ok&&g.g===k&&!g.main&&!added.includes(g));if(l.length)h+=`<h4>${esc(t('G_'+k))}</h4>`+l.map(row).join('')}
  }
  $('pickL').innerHTML=h;
}
$('pickQ').addEventListener('input',renderPick);
$('pickQ').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();const b=$('pickL').querySelector('button');b&&b.focus()}if(e.key==='Enter'){const b=$('pickL').querySelector('button');b&&b.click()}});
$('pickL').addEventListener('keydown',e=>{const bs=[...$('pickL').querySelectorAll('button')],i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'&&i>=0){e.preventDefault();(bs[i+1]||bs[i]).focus()}if(e.key==='ArrowUp'&&i>=0){e.preventDefault();i?bs[i-1].focus():$('pickQ').focus()}});
$('pickL').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b&&pickCb){const cb=pickCb;closePick();cb(b.dataset.id)}});
$('pickX').addEventListener('click',closePick);
$('pick').addEventListener('click',e=>{if(e.target===$('pick'))closePick()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('pick').hidden)closePick();if(!$('cfm').hidden)$('cfm').hidden=true}});
function confirmBox(txt,yes,no,cb){$('cfmT').textContent=txt;$('cfmY').textContent=yes;$('cfmN').textContent=no;$('cfm').hidden=false;$('cfmY').onclick=()=>{$('cfm').hidden=true;cb()};$('cfmN').onclick=()=>{$('cfm').hidden=true}}

/* ---------- LINGUA ---------- */
function applyLang(){
  document.documentElement.lang=LANG;$('langSel').value=LANG;
  qa('[data-t]').forEach(e=>{e.textContent=t(e.dataset.t)});
  qa('[data-tp]').forEach(e=>{e.placeholder=t(e.dataset.tp)});
  $('q').placeholder=t('search',{n:games().length});
  qa('#spAng option').forEach(o=>{o.textContent=o.value+'°'+(o.value==='180'?' · '+t('ang_rec'):'')});
}
$('langSel').addEventListener('change',e=>{LANG=e.target.value;LS.set('lang',LANG);applyLang();renderAll()});

/* ---------- ONBOARDING ---------- */
let obGid=P.game,obPad=P.padW;
const PADS=[[25,'pad_s'],[32,'pad_m'],[45,'pad_l'],[90,'pad_xl']];
function renderOnb(){
  $('onb').hidden=P.done;if(P.done)return;
  gameBtn($('obGame'),G(obGid).n);
  $('obPad').innerHTML=PADS.map(([w,k])=>`<button class="chip" data-w="${w}" aria-pressed="${obPad===w}">${esc(t(k))} · ${w} cm</button>`).join('');
  $('obPadC').value=obPad;
}
$('obGame').addEventListener('click',()=>openPick({},id=>{obGid=id;renderOnb()}));
$('obPad').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){obPad=+b.dataset.w;renderOnb()}});
$('obPadC').addEventListener('input',e=>{const v=+e.target.value;if(v>=10){obPad=v;qa('#obPad .chip').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.w===v))}});
$('obGo').addEventListener('click',()=>{
  P.dpi=+$('obDpi').value||800;P.game=obGid;P.padW=obPad;P.mouseW=+$('obMouse').value||6.5;
  const s=+$('obSens').value;P.sens=s>0?s:null;P.done=true;saveP();if(P.sens)addHist('setup');renderAll();
  if(!P.sens)$('spCm').focus();
});

/* ---------- HOME ---------- */
let listMode='main',listAll=false,spTouched=false,calSel=null;
function drawPad(){
  const s=$('padSvg'),W=s.clientWidth,Hh=s.clientHeight;if(!W)return;
  const cm=curCm(),pw=+P.padW,mw=+P.mouseW,tr=travel();
  const span=Math.max(pw,isFinite(cm)?mw/2+cm*1.03:pw)*1.03,x0=10,k=(W-20)/span,y0=Hh*.2,ph=Hh*.48,narrow=W<480;
  let h=`<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2340"/><stop offset="1" stop-color="#1a1528"/></linearGradient><radialGradient id="mg" cx=".4" cy=".3"><stop offset="0" stop-color="#e9e5f5"/><stop offset="1" stop-color="#8f87a6"/></radialGradient></defs>`;
  h+=`<rect x="${x0}" y="${y0}" width="${pw*k}" height="${ph}" rx="12" fill="url(#pg)" stroke="#3a3155"/>`;
  h+=`<rect x="${x0}" y="${y0+ph-4}" width="${pw*k}" height="4" rx="2" fill="#8b5cf6"/>`;
  const mx=x0+(mw/2)*k,mwp=Math.max(10,mw*k),mhp=Math.min(ph*.62,mwp*1.9);
  h+=`<rect x="${mx-mwp/2}" y="${y0+ph/2-mhp/2}" width="${mwp}" height="${mhp}" rx="${mwp/2}" fill="url(#mg)" opacity=".9"/><line x1="${mx}" x2="${mx}" y1="${y0+ph/2-mhp/2+3}" y2="${y0+ph/2-mhp/2+mhp*.38}" stroke="#4b4360" stroke-width="1.5"/>`;
  if(P.space>0){const lx=mx+tr*k;h+=`<line x1="${lx}" x2="${lx}" y1="${y0-6}" y2="${y0+ph+6}" stroke="#f3f1f8" stroke-dasharray="2 5" opacity=".6"/>`}
  const step=span>70?10:5;
  for(let c=0;c<=span;c+=step){const x=x0+c*k;h+=`<line x1="${x}" x2="${x}" y1="${y0+ph+10}" y2="${y0+ph+(c%(step*2)?15:19)}" stroke="#5a5270"/>`;if(!narrow||c%(step*2)===0)h+=`<text x="${x}" y="${y0+ph+34}" fill="#8d86a3" font-size="12" text-anchor="middle" font-family="Inter">${c}</text>`}
  if(isFinite(cm))[[90,cm/4,'#a39db3'],[180,cm/2,'#c4b5fd'],[360,cm,'#8b5cf6']].forEach(([a,d,c])=>{
    const x=mx+d*k;h+=`<line x1="${x}" x2="${x}" y1="${y0-10}" y2="${y0+ph}" stroke="${c}" stroke-width="2" ${a===90?'stroke-dasharray="4 4"':''}/><circle cx="${x}" cy="${y0+ph/2}" r="${a===360?8:6}" fill="#100d18" stroke="${c}" stroke-width="2"/>`;
    h+=`<text x="${x}" y="${y0-16}" fill="${c}" font-size="13" font-weight="700" text-anchor="${x>W-40?'end':'middle'}" font-family="Inter">${a}°</text>`});
  s.innerHTML=h;
}
const padRO=new ResizeObserver(drawPad);padRO.observe($('padFig'));
function renderHome(){
  renderOnb();
  const g=G(P.game),cm=curCm(),gr=GEN[g.g]||GEN.tac,tr=travel();
  $('hCm').firstChild.nodeValue=fmt(cm,1);
  $('hIn').textContent=P.sens?t('in_game',{s:fmt(P.sens,D(g,P.sens)),g:g.n,d:P.dpi}):t('no_sens');
  const kv=(b,i)=>`<div class="kv"><b>${b}</b><i>${esc(i)}</i></div>`;
  $('hKv').innerHTML=kv(fmt(cm/2,1)+' cm',t('k180'))+kv(fmt(cm/4,1)+' cm',t('k90'))+kv(fmt(P.dpi*P.sens,0),t('kedpi',{g:g.n}))+kv(esc(t('g_'+g.g)),t('kstyle'));
  $('padLbl').textContent=t('pad_lbl',{w:fmt(P.padW,1),u:fmt(tr,1)});drawPad();
  const v=$('verdict'),vars={g:t('g_'+g.g),a:gr[0],b:gr[1],c:fmt(cm/2,1),u:fmt(tr,1)};
  if(!isFinite(cm)){v.className='verdict';v.textContent=t('no_sens')}
  else if(cm/2>tr*.95){v.className='verdict warn';v.textContent=t('v_out',vars)}
  else if(cm<gr[0]){v.className='verdict warn';v.textContent=t('v_fast',vars)}
  else if(cm>gr[1]){v.className='verdict warn';v.textContent=t('v_slow',vars)}
  else{v.className='verdict ok';v.textContent=t('v_ok',vars)}
  gameBtn($('mGame'),g.n);
  if(document.activeElement!==$('mSens'))$('mSens').value=P.sens||'';
  if(document.activeElement!==$('mDpi'))$('mDpi').value=P.dpi;
  $('mNote').textContent=gNote(g);
  renderSpace();renderList();calUI();
}
$('mGame').addEventListener('click',()=>openPick({},id=>{const cm=curCm(),g=G(id),ns=roundS(g,sensFor(g,cm));setMain(id,isFinite(ns)?ns:P.sens&&g===G(P.game)?P.sens:null,'manual')}));
$('mSens').addEventListener('input',e=>{const v=+e.target.value;P.sens=v>0?v:null;P.done=true;saveP();manualLog();renderHome()});
$('mDpi').addEventListener('change',e=>setDpi(e.target.value));
/* spazio */
function spCalc(){const sp=+$('spCm').value,a=+$('spAng').value;return sp>0?sp*360/a:NaN}
function renderSpace(){
  if(!spTouched&&document.activeElement!==$('spCm'))$('spCm').value=+travel().toFixed(1);
  const g=G(P.game),gr=GEN[g.g]||GEN.tac,cm=spCalc(),s=roundS(g,sensFor(g,cm)),vars={g:g.n,a:gr[0],b:gr[1]};
  $('spRes').textContent=fmt(cm,1);$('spSens').textContent=fmt(s,D(g,s));$('spSensL').textContent=t('space_sens',{g:g.n});
  $('spMsg').textContent=!isFinite(cm)?'':!isFinite(s)?t('sp_oos',vars):cm>gr[1]?t('sp_slow',vars):cm<gr[0]?t('sp_fast',vars):t('sp_ok',vars);
  $('spUse').disabled=!isFinite(s);
}
$('spCm').addEventListener('input',()=>{spTouched=true;renderSpace()});$('spAng').addEventListener('change',renderSpace);
$('spUse').addEventListener('click',()=>{const g=G(P.game),s=roundS(g,sensFor(g,spCalc()));if(isFinite(s)){setMain(P.game,s,'space');toast(t('saved_hist'));window.scrollTo({top:0,behavior:'smooth'})}});
/* elenco */
function renderList(){
  const q=norm($('q').value),cm=curCm(),cur=P.game;
  $('chips').innerHTML=[['main',t('f_main')],['all',t('f_all')]].concat(Object.keys(GEN).map(k=>[k,t('G_'+k)])).map(([k,l])=>`<button class="chip" data-f="${k}" aria-pressed="${!q&&listMode===k}">${esc(l)}</button>`).join('');
  let l=games();
  if(q)l=l.filter(g=>g.key.includes(q));
  else if(listMode==='main')l=l.filter(g=>g.main||g.custom||g.id===cur);
  else if(listMode!=='all')l=l.filter(g=>g.g===listMode);
  const lim=(!q&&listMode==='all'&&!listAll)?30:1e9;
  $('moreBtn').hidden=!(l.length>lim);$('moreBtn').textContent=t('f_all')+' ('+l.length+')';
  $('glist').innerHTML=l.length?l.slice(0,lim).map(g=>{
    const s=g.ok?roundS(g,sensFor(g,cm)):NaN,dd=isFinite(s)?D(g,s):0;
    const conf=g.c!=='v'?`<div class="gc">${g.c==='x'?'⚠ ':''}${esc(t('conf_'+g.c))}</div>`:'';
    let act='';
    if(!g.ok)act=`<button class="sm" data-cal="${esc(g.id)}">${esc(t('calibrate'))}</button>`;
    else if(!isFinite(cm)){}
    else if(isFinite(s)){act=`<button class="sm" data-copy="${fnum(s,dd)}">${esc(t('copy'))}</button>`;if(g.id!==cur)act+=`<button class="sm" data-main="${esc(g.id)}" title="${esc(t('set_main'))}">★</button>`}
    if(g.custom)act+=`<button class="sm" data-del="${esc(g.id)}" aria-label="remove">✕</button>`;
    return `<div class="grow${g.id===cur?' cur':''}"><div><div class="gn">${esc(g.n)}</div>${conf}</div><div class="gv">${g.ok&&isFinite(cm)?(isFinite(s)?fmt(s,dd):'<small>'+esc(t('out_scale'))+'</small>'):'—'}${g.ok&&isFinite(s)?`<small>eDPI ${fmt(s*P.dpi,0)}</small>`:''}</div><div class="ga">${act}</div></div>`}).join(''):`<p class="empty">${esc(t('nores'))}</p>`;
}
$('q').addEventListener('input',renderList);
$('chips').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){listMode=b.dataset.f;listAll=false;$('q').value='';renderList()}});
$('moreBtn').addEventListener('click',()=>{listAll=true;renderList()});
$('glist').addEventListener('click',async e=>{
  const c=e.target.closest('[data-copy]'),m=e.target.closest('[data-main]'),k=e.target.closest('[data-cal]'),d=e.target.closest('[data-del]');
  if(c){const v=c.dataset.copy;try{await navigator.clipboard.writeText(v)}catch(x){}toast(t('copied',{v}))}
  if(m){const g=G(m.dataset.main),s=roundS(g,sensFor(g,curCm()));setMain(g.id,s,'manual');window.scrollTo({top:0,behavior:'smooth'})}
  if(k){calSel=k.dataset.cal;$('calBox').open=true;calUI();$('calBox').scrollIntoView({behavior:'smooth',block:'start'})}
  if(d){custom=custom.filter(x=>x.id!==d.dataset.del);saveCustom();if(!byId(P.game)||!byId(P.game).ok)P.game='cs2';saveP();renderAll()}
});
/* calibrazione */
function calUI(){
  const g=calSel&&calSel!=='__new'?byId(calSel):null;
  gameBtn($('calGame'),calSel==='__new'?t('cal_new'):g?g.n:'—');$('calNameWrap').hidden=calSel!=='__new';
  const s=+$('calSens').value,c=+$('calCm').value,y=+$('calYaw').value;
  $('calInfo').textContent=y>0?'yaw '+y:(s>0&&c>0?t('cal_calc',{y:(360*2.54/(P.dpi*s*c)).toPrecision(5)})+' · ':'')+t('cal_info',{d:P.dpi});
}
$('calGame').addEventListener('click',()=>openPick({calib:true,newOpt:true},id=>{calSel=id;calUI()}));
['calSens','calCm','calYaw'].forEach(i=>$(i).addEventListener('input',calUI));
$('calSave').addEventListener('click',()=>{
  const s=+$('calSens').value,c=+$('calCm').value;let y=+$('calYaw').value;
  if(!(y>0)){if(!(s>0&&c>0)){toast(t('cal_need'));return}y=360*2.54/(P.dpi*s*c)}
  const base=calSel&&calSel!=='__new'?byId(calSel):null,n=calSel==='__new'?$('calName').value.trim():base&&base.n;
  if(!n){toast(t('cal_noname'));return}
  const id=calSel==='__new'?'c'+Date.now():calSel;
  custom=custom.filter(x=>x.id!==id);custom.push(mk({id,n,y:+y.toPrecision(6),off:0,g:base?base.g:'single',c:'u',custom:true,main:true,note:''}));
  saveCustom();['calName','calSens','calCm','calYaw'].forEach(i=>$(i).value='');calSel=id;renderAll();toast(t('cal_done',{g:n}));
});

/* ---------- PROFILO ---------- */
const PRO=[{k:'pro_cs',mu:Math.log(52),c:'#d4842a'},{k:'pro_val',mu:Math.log(56.5),c:'#2aa58a'}],SIG=0.234;
const erf=x=>{const s=Math.sign(x);x=Math.abs(x);const q=1/(1+0.3275911*x);return s*(1-(((((1.061405429*q-1.453152027)*q)+1.421413741)*q-0.284496736)*q+0.254829592)*q*Math.exp(-x*x))};
const cdf=(x,mu)=>0.5*(1+erf((Math.log(x)-mu)/(SIG*Math.SQRT2)));
const pdf=(x,mu)=>Math.exp(-((Math.log(x)-mu)**2)/(2*SIG*SIG))/(x*SIG*Math.sqrt(2*Math.PI));
const X0=15,X1=95;
function renderProfile(){
  const g=G(P.game),cm=curCm(),A=ARCH[LANG].find(x=>!isFinite(cm)||cm<x[0]);
  const aim=AIMT[LANG][cm<25?0:cm<45?1:2],fCS=Math.round(cdf(cm,PRO[0].mu)*100),fV=Math.round(cdf(cm,PRO[1].mu)*100);
  const pos=clamp((Math.log(cm)-Math.log(15))/(Math.log(85)-Math.log(15))*100,0,100);
  const kv=(b,i)=>`<div class="kv"><b>${b}</b><i>${esc(i)}</i></div>`,lt=TS[TS.length-1];
  const who=[P.name,P.mouse].filter(Boolean).map(esc).join(' · ');
  $('pCard').innerHTML=`<div class="lbl">${who?who+' · ':''}${esc(t('arch_sub'))}</div>
   <div style="display:flex;flex-wrap:wrap;gap:10px 32px;align-items:center;margin-top:6px"><div class="big">${fmt(cm,1)}<span>cm/360°</span></div>
   <div style="flex:1 1 280px"><div class="arch">${isFinite(cm)?esc(A[1]):'—'}</div><p style="color:#d6d2e2;margin:0">${isFinite(cm)?esc(A[2]):esc(t('no_sens'))}</p></div></div>
   ${isFinite(cm)?`<div class="meter" aria-hidden="true"><div class="mtrack"><i style="left:${pos}%"></i></div><div class="mlbl"><span>${AIMT[LANG][0]}</span><span>${AIMT[LANG][1]}</span><span>${AIMT[LANG][2]}</span></div></div>
   <div class="stats">${kv(esc(aim),t('kind'))+kv(fmt(cm/4,1)+' cm',t('k90'))+kv(fmt(cm/2,1)+' cm',t('k180'))+kv(fCS+'%',t('faster_cs'))+kv(fV+'%',t('faster_val'))+(lt?kv(lt.score+'/100',t('r_score')+' · '+dateF(lt.ts)):'')}</div>`:''}`;
  const li=x=>x.map(s=>`<li>${esc(s)}</li>`).join('');
  if(isFinite(cm)){
    $('pPro').innerHTML=li(A[3]);$('pCon').innerHTML=li(A[4]);
    const fits=Object.keys(GEN).filter(k=>k!=='train'&&cm>=GEN[k][0]&&cm<=GEN[k][1]).map(k=>t('g_'+k));
    $('pRoles').innerHTML=li(A[5].concat(fits.length?[t('in_range',{l:fits.join(', ')})]:[]));
    const k=byId('kovaak'),al=byId('aimlab'),sk=sensFor(k,cm),sa=sensFor(al,cm);
    $('pTrain').innerHTML=`<p>${t('train_tx',{k:fmt(sk,D(k,sk)),a:fmt(sa,D(al,sa))})}</p><p class="hint">${esc(t('drill_tx',{d:t(cm<28?'drill_fast':cm<45?'drill_mid':'drill_slow')}))}</p>
     <p style="margin:14px 0 4px"><b>${esc(t('same_dpi',{g:g.n}))}</b></p><p class="hint">${[400,800,1600,3200].map(d=>{const s=sensFor(g,cm,d);return `${d} DPI → ${fmt(s,D(g,s))}`}).join(' · ')}</p>`;
    $('proSub').textContent=t('pro_sub',{c:fmt(cm,1),a:100-fCS,b:100-fV});
    const gr=GEN[g.g]||GEN.tac;$('curveSub').textContent=t('curve_sub',{g:g.n,d:P.dpi,a:gr[0],b:gr[1]});
  }else{['pPro','pCon','pRoles','pTrain'].forEach(i=>$(i).innerHTML='');$('proSub').textContent=t('no_sens');$('curveSub').textContent=''}
  renderHist();renderTests();drawPro();drawCurve();drawHist();
  const f={pName:'name',pMouse:'mouse',pDpi:'dpi',pHz:'hz',pMw:'mouseW',pPw:'padW',pSpace:'space',pGrip:'grip',pFov:'fov'};
  for(const id in f)if(document.activeElement!==$(id))$(id).value=P[f[id]]==null?'':P[f[id]];
}
const HT={setup:'h_setup',manual:'h_manual',space:'h_space',psa_app:'h_psa_app',psa_game:'h_psa_game',dpi:'h_dpi',restore:'h_restore'};
function renderHist(){
  const l=H.slice().reverse().slice(0,40);
  $('hList').innerHTML=l.length?l.map((h,i)=>{const g=byId(h.gid)||{n:h.gid,d:null},isCur=h.gid===P.game&&h.sens===P.sens&&h.dpi===P.dpi;
    return `<li><span class="dot" style="${i?'opacity:.45':''}"></span><div><b>${fmt(h.cm,1)} cm/360</b> · ${fmt(h.sens,D(g,h.sens))} ${esc(LANG==='it'?'in':'in')} ${esc(g.n)} · ${h.dpi} DPI<div class="tt">${esc(dateF(h.ts))} · ${esc(t(HT[h.type]||'h_manual'))}</div></div>${isCur?'':`<button class="sm" data-rs="${H.length-1-i}">${esc(t('restore'))}</button>`}</li>`}).join(''):`<li style="display:block" class="empty">${esc(t('hist_empty'))}</li>`;
}
$('hList').addEventListener('click',e=>{const b=e.target.closest('[data-rs]');if(!b)return;const h=H[+b.dataset.rs];if(!h||!byId(h.gid))return;P.game=h.gid;P.sens=h.sens;P.dpi=h.dpi;saveP();addHist('restore');renderAll();toast(t('restored'))});
function renderTests(){
  const l=TS.slice().reverse().slice(0,20);
  $('tHist').innerHTML=l.length?`<ul class="tl">${l.map(r=>{const g=byId(r.gid)||{n:r.gid,d:null};
    return `<li><span class="dot"></span><div><b>${r.score}/100</b> · ${esc(g.n)} ${fmt(r.sens,D(g,r.sens))} (${fmt(r.cm,1)} cm)<div class="tt">${esc(dateF(r.ts))}${r.trem!=null?' · '+esc(t('r_trem'))+' '+fmt(r.trem,1)+'′':''}${r.overs!=null?' · overshoot '+(r.overs>0?'+':'')+fmt(r.overs,0)+'%':''}${r.fat!=null?' · '+esc(t('r_fat'))+' '+fmt(r.fat,0)+'%':''}</div></div><span></span></li>`}).join('')}</ul>`:`<p class="empty">${esc(t('tests_empty'))}</p>`;
}
const svgT=(x,y,s,o={})=>`<text x="${x}" y="${y}" fill="${o.c||'#a39db3'}" font-size="${o.s||12}" ${o.w?'font-weight="'+o.w+'"':''} text-anchor="${o.a||'middle'}" font-family="Inter">${esc(s)}</text>`;
function hoverTip(svg,tip,W,fn){svg.onpointermove=e=>{const b=svg.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top,r=fn(px,py);if(!r){tip.style.opacity=0;return}tip.innerHTML=r;tip.style.opacity=1;tip.style.left=clamp(px+12,4,W-tip.offsetWidth-4)+'px';tip.style.top=Math.max(4,py-44)+'px'};svg.onpointerleave=()=>{tip.style.opacity=0}}
function drawHist(){
  const s=$('hSvg'),W=s.clientWidth,Hh=s.clientHeight;if(!W)return;
  const d=H.filter(h=>isFinite(h.cm));if(d.length<1){s.innerHTML=svgT(W/2,Hh/2,t('hist_empty'));return}
  const m={l:46,r:18,t:24,b:34},w=W-m.l-m.r,h=Hh-m.t-m.b,vs=d.map(x=>x.cm),lo=Math.min(...vs)*.9,hi=Math.max(...vs)*1.1;
  const xs=i=>m.l+(d.length<2?w/2:i/(d.length-1)*w),ys=v=>m.t+(hi-v)/(hi-lo)*h;
  let o='';for(let k=0;k<=3;k++){const v=lo+(hi-lo)*k/3;o+=`<line x1="${m.l}" x2="${m.l+w}" y1="${ys(v)}" y2="${ys(v)}" stroke="#2d2640"/>`+svgT(m.l-8,ys(v)+4,fmt(v,0),{a:'end'})}
  o+=svgT(m.l-8,m.t-10,'cm',{a:'end'});
  let p='';d.forEach((x,i)=>{p+=(i?`H${xs(i)}V${ys(x.cm)}`:`M${xs(i)},${ys(x.cm)}`)});
  o+=`<path d="${p}" fill="none" stroke="#a173ff" stroke-width="2"/>`;
  d.forEach((x,i)=>{o+=`<circle cx="${xs(i)}" cy="${ys(x.cm)}" r="${i===d.length-1?6:4}" fill="${i===d.length-1?'#a173ff':'#100d18'}" stroke="#a173ff" stroke-width="2"/>`});
  [0,d.length-1].filter((v,i,a)=>a.indexOf(v)===i).forEach(i=>{o+=svgT(xs(i),Hh-10,dateF(d[i].ts),{a:i===0&&d.length>1?'start':'end'})});
  s.innerHTML=o;
  hoverTip(s,$('hTip'),W,px=>{const i=d.length<2?0:clamp(Math.round((px-m.l)/w*(d.length-1)),0,d.length-1),x=d[i],g=byId(x.gid)||{n:x.gid,d:2};return `<b>${fmt(x.cm,1)} cm/360</b><br>${esc(g.n)} ${fmt(x.sens,D(g,x.sens))} · ${esc(dateF(x.ts))}`});
}
function drawPro(){
  const s=$('proSvg'),W=s.clientWidth,Hh=s.clientHeight;if(!W)return;
  const cm=curCm(),m={l:16,r:16,t:34,b:36},w=W-m.l-m.r,h=Hh-m.t-m.b;
  const xs=x=>m.l+(x-X0)/(X1-X0)*w,ymax=pdf(Math.exp(PRO[0].mu-SIG*SIG),PRO[0].mu)*1.15,ys=y=>m.t+h-y/ymax*h;
  let o='';
  for(let x=20;x<=90;x+=10)o+=`<line x1="${xs(x)}" x2="${xs(x)}" y1="${m.t}" y2="${m.t+h}" stroke="#2d2640"/>`+(W<520&&x%20?'':svgT(xs(x),Hh-12,x+(x===90?' cm':'')));
  o+=`<rect x="${xs(43)}" y="${m.t}" width="${xs(59)-xs(43)}" height="${h}" fill="#d4842a" opacity=".08"/>`+svgT((xs(43)+xs(59))/2,m.t+h-10,t('pro_mid'));
  PRO.forEach((p,i)=>{let d='';for(let x=X0;x<=X1;x+=.5)d+=(d?'L':'M')+xs(x).toFixed(1)+','+ys(pdf(x,p.mu)).toFixed(1);
    o+=`<path d="${d}L${xs(X1)},${m.t+h}L${xs(X0)},${m.t+h}Z" fill="${p.c}" opacity=".1"/><path d="${d}" fill="none" stroke="${p.c}" stroke-width="2"/>`;
    const mx=Math.exp(p.mu);o+=`<line x1="${xs(mx)}" x2="${xs(mx)}" y1="${ys(pdf(mx,p.mu))}" y2="${m.t+h}" stroke="${p.c}" stroke-dasharray="3 4"/>`+svgT(xs(mx)+(i?8:-8),ys(pdf(mx,p.mu))-8,t(p.k)+' · '+fmt(mx,0)+' cm',{c:'#d6d2e2',a:i?'start':'end'})});
  if(isFinite(cm)){const x=xs(clamp(cm,X0,X1));o+=`<line x1="${x}" x2="${x}" y1="${m.t-8}" y2="${m.t+h}" stroke="#a173ff" stroke-width="2.5"/><circle cx="${x}" cy="${m.t-8}" r="5" fill="#a173ff"/>`+svgT(x,m.t-16,t('you')+' · '+fmt(cm,1)+' cm',{c:'#f3f1f8',s:13,w:700,a:x>W-80?'end':x<80?'start':'middle'})}
  s.innerHTML=o;
  hoverTip(s,$('proTip'),W,px=>{const x=X0+(px-m.l)/w*(X1-X0);if(x<X0||x>X1)return null;return `<b>${fmt(x,1)} cm/360</b><br>${esc(t('pro_cs'))}: ${Math.round(cdf(x,PRO[0].mu)*100)}% · ${esc(t('pro_val'))}: ${Math.round(cdf(x,PRO[1].mu)*100)}%`});
}
function drawCurve(){
  const s=$('curveSvg'),W=s.clientWidth,Hh=s.clientHeight;if(!W)return;
  const g=G(P.game),cm=curCm(),r=GEN[g.g]||GEN.tac,m={l:48,r:18,t:22,b:40},w=W-m.l-m.r,h=Hh-m.t-m.b;
  let s1=sensFor(g,X0),s0=sensFor(g,X1);if(!(s0>0))s0=s1*.05;if(!(s1>s0)){s.innerHTML='';return}
  const xs=v=>m.l+(v-s0)/(s1-s0)*w,ys=c=>m.t+(X1-c)/(X1-X0)*h;
  let o='';for(let c=20;c<=90;c+=10)o+=`<line x1="${m.l}" x2="${m.l+w}" y1="${ys(c)}" y2="${ys(c)}" stroke="#2d2640"/>`+svgT(m.l-8,ys(c)+4,c,{a:'end'});
  o+=svgT(m.l-8,m.t-8,'cm',{a:'end'})+`<rect x="${m.l}" y="${ys(r[1])}" width="${w}" height="${ys(r[0])-ys(r[1])}" fill="#f3f1f8" opacity=".06"/>`+svgT(m.l+w-6,ys(r[1])+16,r[0]+'–'+r[1]+' cm',{a:'end'});
  const n=W<520?4:7;for(let i=0;i<=n;i++){const v=s0+(s1-s0)*i/n;o+=svgT(xs(v),Hh-14,fmt(v,D(g,v)),{a:i===0?'start':i===n?'end':'middle'})}
  let d='';for(let i=0;i<=200;i++){const v=s0+(s1-s0)*i/200,c=cm360(g,v);if(isFinite(c))d+=(d?'L':'M')+xs(v).toFixed(1)+','+ys(clamp(c,X0-5,X1+20)).toFixed(1)}
  o+=`<clipPath id="cc"><rect x="${m.l}" y="${m.t}" width="${w}" height="${h}"/></clipPath><path d="${d}" clip-path="url(#cc)" fill="none" stroke="#d4842a" stroke-width="2"/>`;
  if(isFinite(cm)&&cm>=X0&&cm<=X1){const x=xs(P.sens),y=ys(cm);o+=`<line x1="${x}" x2="${x}" y1="${y}" y2="${m.t+h}" stroke="#a173ff" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="7" fill="#a173ff" stroke="#100d18" stroke-width="2"/>`+svgT(x+(x>W-150?-12:12),y-12,t('you')+' · '+fmt(P.sens,D(g,P.sens))+' → '+fmt(cm,1)+' cm',{c:'#f3f1f8',s:13,w:700,a:x>W-150?'end':'start'})}
  s.innerHTML=o;
  hoverTip(s,$('curveTip'),W,px=>{const v=s0+(px-m.l)/w*(s1-s0);if(v<s0||v>s1)return null;return `sens <b>${fmt(v,D(g,v))}</b> → ${fmt(cm360(g,v),1)} cm/360`});
}
const chRO=new ResizeObserver(()=>{if(view==='profile'){drawPro();drawCurve();drawHist()}});['proFig','curveFig','hFig'].forEach(i=>chRO.observe($(i)));
/* modulo profilo */
const PF={pName:['name','s'],pMouse:['mouse','s'],pHz:['hz','n'],pMw:['mouseW','n'],pPw:['padW','n'],pSpace:['space','n'],pGrip:['grip','s'],pFov:['fov','n']};
for(const id in PF)$(id).addEventListener('input',e=>{const [k,ty]=PF[id];let v=e.target.value;if(ty==='n'){v=v===''?null:+v;if(k!=='space'&&!(v>0))return}P[k]=v;saveP();renderHome();if(id!=='pName'&&id!=='pMouse')return;renderProfile()});
$('pDpi').addEventListener('change',e=>setDpi(e.target.value));
$('bkCopy').addEventListener('click',async()=>{const txt=JSON.stringify({v:2,profile:P,history:H,tests:TS,custom:custom.map(({deg,inv,ok,key,...r})=>r)});try{await navigator.clipboard.writeText(txt);toast(t('bk_copied'))}catch(e){$('bkBox').hidden=false;$('bkTxt').value=txt;toast(t('bk_manual'))}});
$('bkShow').addEventListener('click',()=>{$('bkBox').hidden=!$('bkBox').hidden});
$('bkDo').addEventListener('click',()=>{try{const o=JSON.parse($('bkTxt').value);if(o.profile)P=Object.assign({},DEF,o.profile);if(Array.isArray(o.history))H=o.history;if(Array.isArray(o.tests))TS=o.tests;if(Array.isArray(o.custom))custom=o.custom.map(c=>mk(c));saveP();saveH();saveT();saveCustom();renderAll();toast(t('bk_ok'))}catch(e){toast(t('bk_bad'))}});
$('rst').addEventListener('click',()=>confirmBox(t('reset_q'),t('reset_yes'),t('reset_no'),()=>{P=Object.assign({},DEF);H=[];TS=[];custom=[];saveP();saveH();saveT();saveCustom();LS.set('checks',{});LS.set('find',null);FZ=null;renderAll();location.hash='home'}));

/* ---------- GUIDA ---------- */
function renderGuide(){
  const ck=LS.get('checks',{}),gd=T[LANG].gd;
  $('gdCols').innerHTML=[['sw','gd_sw','gd_sw_n'],['os','gd_os'],['ig','gd_ig'],['hb','gd_hb']].map(([k,tk,nk])=>`<div class="card"><h3>${esc(t(tk))}</h3>${nk?`<p class="hint">${esc(t(nk))}</p>`:''}${gd.filter(x=>x[0]===k).map(([s,id,html])=>`<div class="chk"><input type="checkbox" id="ck-${id}" data-k="${id}" ${ck[id]?'checked':''}><label for="ck-${id}">${html}</label></div>`).join('')}</div>`).join('');
}
$('gdCols').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;const ck=LS.get('checks',{});ck[k]=e.target.checked;LS.set('checks',ck)});

/* ---------- ARENA ---------- */
const FINE=matchMedia('(pointer:fine)').matches;
const EV='onpointerrawupdate' in window?'pointerrawupdate':'mousemove';
const AR={el:null,cv:null,ctx:null,ov:null,W:0,H:0,dpr:1,locked:false,raw:false,running:false,active:false,cfg:null,yaw:0,pitch:0,deg:.022,
  ph:null,pi:-1,S:[],trials:[],track:[],tg:null,flash:0,start:0,startAt:0};
(function(){
  const el=document.createElement('div');el.className='arena';el.innerHTML='<canvas></canvas><div class="ov"></div>';
  AR.el=el;AR.cv=el.querySelector('canvas');AR.ctx=AR.cv.getContext('2d');AR.ov=el.querySelector('.ov');
  const ro=new ResizeObserver(()=>{const r=el.getBoundingClientRect();AR.dpr=Math.min(2,devicePixelRatio||1);AR.W=r.width;AR.H=r.height;AR.cv.width=r.width*AR.dpr;AR.cv.height=r.height*AR.dpr;draw()});ro.observe(el);
  AR.ov.addEventListener('click',()=>{if(!FINE||!AR.cfg)return;lock()});
  document.addEventListener('pointerlockchange',()=>{AR.locked=document.pointerLockElement===AR.cv;
    if(AR.locked&&AR.cfg&&!AR.running){AR.ov.hidden=true;begin()}
    else if(!AR.locked&&AR.running){AR.running=false;AR.active=false;overlay(t('t_aborted'),'')}});
  document.addEventListener('pointerlockerror',()=>{if(!AR.locked)overlay(t('t_nolock'),'')});
  document.addEventListener(EV,onMove,{passive:true});
  AR.cv.addEventListener('mousedown',e=>{if(AR.locked&&AR.running&&e.button===0)shot()});
  requestAnimationFrame(loop);
})();
function overlay(b,s){AR.ov.hidden=false;AR.ov.innerHTML=`<div><div class="pl"><svg width="28" height="28" viewBox="0 0 28 28"><path d="M9 6l13 8-13 8z" fill="#fff"/></svg></div><b>${esc(b)}</b><span>${esc(s)}</span></div>`}
function mountArena(host){if(AR.el.parentNode!==host){if(AR.running&&document.pointerLockElement)document.exitPointerLock();host.appendChild(AR.el)}}
function prepArena(cfg){AR.cfg=cfg;AR.running=false;const g=cfg.g;AR.deg=g.deg(cfg.sens);AR.dpi=P.dpi;AR.fov=+P.fov||103;
  if(!FINE){overlay(t('t_touch'),'');return}
  overlay(cfg.title||t('t_start'),cfg.sub||t('t_start2'));draw()}
function lock(){
  AR.raw=true;
  const fb=()=>{AR.raw=false;try{const p2=AR.cv.requestPointerLock();if(p2&&p2.catch)p2.catch(()=>overlay(t('t_nolock'),''))}catch(e){overlay(t('t_nolock'),'')}};
  try{const p=AR.cv.requestPointerLock({unadjustedMovement:true});if(p&&p.catch)p.catch(fb);else if(!p&&!('onpointerrawupdate' in window))AR.raw=false}catch(e){fb()}
}
function onMove(e){if(!AR.locked)return;const dx=e.movementX||0,dy=e.movementY||0;if(!dx&&!dy)return;
  AR.yaw+=dx*AR.deg;AR.pitch=clamp(AR.pitch-dy*AR.deg,-89,89);if(AR.active)AR.S.push([e.timeStamp,dx,dy,AR.yaw,AR.pitch])}
function begin(){AR.yaw=0;AR.pitch=0;AR.S=[];AR.trials=[];AR.track=[];AR.pi=-1;AR.ph=null;AR.tg=null;AR.running=true;AR.active=false;AR.startAt=performance.now()+1200;
  $('tRaw').textContent=AR.raw?'✓ '+t('t_raw'):t('t_noraw')}
function nextPhase(now){AR.pi++;const p=AR.cfg.script[AR.pi];if(!p){finish();return}AR.ph=Object.assign({},p,{i:0,start:now});
  if(p.type==='track'){const ph=AR.ph;ph.ca=AR.yaw;ph.a=AR.yaw;ph.b0=clamp(AR.pitch,-4,10);ph.v=sgn()*rnd(20,45);ph.nx=now+rnd(350,1000);AR.tg={a:ph.a,b:ph.b0,r:p.r}}else spawn(now)}
function spawn(now){const p=AR.ph;if(p.i>=p.n){nextPhase(now);return}
  const turn=(p.turnAt||[]).includes(p.i);let a,b;
  if(p.type==='micro'){a=AR.yaw+sgn()*rnd(1.5,6);b=clamp(AR.pitch+rnd(-3,3),-20,30)}
  else if(turn){a=AR.yaw+sgn()*rnd(150,172);b=rnd(-4,8)}
  else{a=AR.yaw+sgn()*rnd(p.min,p.max);b=rnd(-8,14)}
  AR.tg={a,b,r:p.r};AR.trials.push({ph:p.type,ta:a,tb:b,r:p.r,t0:now,y0:AR.yaw,p0:AR.pitch,s0:AR.S.length,miss:0,hit:false,turn,to:now+(turn?4500:p.type==='micro'?3000:3500)})}
function camVec(a,b){const ra=(a-AR.yaw)*Math.PI/180,rb=b*Math.PI/180,rp=AR.pitch*Math.PI/180;
  const x=Math.cos(rb)*Math.sin(ra),y=Math.sin(rb),z0=Math.cos(rb)*Math.cos(ra);
  return {x,y:y*Math.cos(rp)-z0*Math.sin(rp),z:y*Math.sin(rp)+z0*Math.cos(rp)}}
const angTo=(a,b)=>Math.acos(clamp(camVec(a,b).z,-1,1))*180/Math.PI;
function shot(){const p=AR.ph,tr=AR.trials[AR.trials.length-1];if(!p||p.type==='track'||!tr||tr.done)return;const now=performance.now();
  if(angTo(tr.ta,tr.tb)<=tr.r){tr.hit=true;tr.done=true;tr.t1=now;tr.s1=AR.S.length;AR.flash=now;p.i++;spawn(now)}else tr.miss++}
function loop(now){requestAnimationFrame(loop);
  if(AR.running){
    if(!AR.active&&now>=AR.startAt){AR.active=true;nextPhase(now)}
    const p=AR.ph;
    if(AR.active&&p){
      if(p.type==='track'){const dt=Math.min(.05,(now-(p.last||now))/1000);p.last=now;
        if(now>p.nx){p.v=sgn()*rnd(18,55);p.nx=now+rnd(350,1100)}
        p.a+=p.v*dt;if(Math.abs(p.a-p.ca)>45)p.v=-Math.sign(p.a-p.ca)*Math.abs(p.v);
        AR.tg={a:p.a,b:p.b0+3*Math.sin(now/700),r:p.r};AR.track.push([now,angTo(AR.tg.a,AR.tg.b),p.r,AR.S.length]);
        if(now-p.start>p.dur*1000){nextPhase(now)}}
      else{const tr=AR.trials[AR.trials.length-1];if(tr&&!tr.done&&now>tr.to){tr.done=true;tr.t1=now;tr.s1=AR.S.length;p.i++;spawn(now)}}
    }
  }
  draw(now);
}
function proj(a,b,f){const v=camVec(a,b);return {x:AR.W/2+f*v.x/v.z,y:AR.H/2-f*v.y/v.z,z:v.z,v}}
function draw(now=performance.now()){
  const c=AR.ctx,W=AR.W,Hh=AR.H;if(!W)return;c.setTransform(AR.dpr,0,0,AR.dpr,0,0);
  const f=(W/2)/Math.tan((AR.fov||103)*Math.PI/360);
  const hz=proj(AR.yaw,0,f),hy=hz.z>0?hz.y:Hh/2;
  let gr=c.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,'#15101f');gr.addColorStop(clamp(hy/Hh,0,1),'#231a38');gr.addColorStop(clamp(hy/Hh,0,1),'#0d0a14');gr.addColorStop(1,'#07060b');c.fillStyle=gr;c.fillRect(0,0,W,Hh);
  c.lineWidth=1;
  const seg=(pts,col)=>{c.strokeStyle=col;c.beginPath();let st=false;for(const [a,b] of pts){const q=proj(a,b,f);if(q.z<=.05){st=false;continue}st?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);st=true}c.stroke()};
  const y0=Math.floor((AR.yaw-90)/15)*15;
  for(let a=y0;a<=AR.yaw+90;a+=15){const pts=[];for(let b=-40;b<=50;b+=10)pts.push([a,b]);seg(pts,(((a%90)+90)%90===0)?'#4a3a75':'#2a2140')}
  for(const b of [-30,-15,0,15,30]){const pts=[];for(let a=AR.yaw-100;a<=AR.yaw+100;a+=5)pts.push([a,b]);seg(pts,b===0?'#6a55a8':'#2a2140')}
  c.font='600 12px Inter';c.textAlign='center';c.fillStyle='#7d6ca8';
  for(let a=Math.ceil((AR.yaw-90)/90)*90;a<=AR.yaw+90;a+=90){const q=proj(a,22,f);if(q.z>.1)c.fillText((((a%360)+360)%360)+'°',q.x,q.y)}
  if(AR.running&&AR.active&&AR.tg){const q=proj(AR.tg.a,AR.tg.b,f);
    if(q.z>.05){const rp=f*Math.tan(AR.tg.r*Math.PI/180)/q.z,g2=c.createRadialGradient(q.x-rp*.35,q.y-rp*.35,rp*.1,q.x,q.y,rp);g2.addColorStop(0,'#e9ddff');g2.addColorStop(.5,'#a173ff');g2.addColorStop(1,'#5b2fd6');
      c.fillStyle=g2;c.beginPath();c.arc(q.x,q.y,Math.max(2,rp),0,7);c.fill();c.strokeStyle='#ffffff55';c.lineWidth=1.5;c.stroke()}
    if(q.z<.2||q.x<0||q.x>W||q.y<0||q.y>Hh){const ang=Math.atan2(-q.v.y,q.v.x),R=Math.min(W,Hh)*.38,x=W/2+Math.cos(ang)*R,y=Hh/2+Math.sin(ang)*R;
      c.save();c.translate(x,y);c.rotate(ang);c.fillStyle='#a173ff';c.beginPath();c.moveTo(14,0);c.lineTo(-8,-9);c.lineTo(-8,9);c.closePath();c.fill();c.restore()}}
  const k=now-AR.flash;if(k<220){c.strokeStyle=`rgba(196,181,253,${1-k/220})`;c.lineWidth=3;c.beginPath();c.arc(W/2,Hh/2,10+k/6,0,7);c.stroke()}
  c.strokeStyle='#ffffff';c.lineWidth=2;c.beginPath();c.moveTo(W/2-11,Hh/2);c.lineTo(W/2-4,Hh/2);c.moveTo(W/2+4,Hh/2);c.lineTo(W/2+11,Hh/2);c.moveTo(W/2,Hh/2-11);c.lineTo(W/2,Hh/2-4);c.moveTo(W/2,Hh/2+4);c.lineTo(W/2,Hh/2+11);c.stroke();
  c.fillStyle='#fff';c.fillRect(W/2-1,Hh/2-1,2,2);
  if(AR.running){c.textAlign='left';c.font='600 14px Inter';c.fillStyle='#e9e5f5';
    if(!AR.active){c.textAlign='center';c.font='800 40px "Inter Tight",Inter';c.fillText(Math.max(1,Math.ceil((AR.startAt-now)/400)),W/2,Hh/2-40)}
    else if(AR.ph){const p=AR.ph,lab=t('ph_'+p.type)+(p.type==='track'?' · '+Math.max(0,Math.ceil(p.dur-(now-p.start)/1000))+' s':' · '+Math.min(p.n,p.i+1)+'/'+p.n);c.fillText(lab,16,26);
      if(AR.cfg.label){c.textAlign='right';c.fillText(AR.cfg.label,W-16,26)}
      const tot=AR.cfg.script.length,pr=(AR.pi+(p.type==='track'?(now-p.start)/(p.dur*1000):p.i/p.n))/tot;c.fillStyle='#2d2640';c.fillRect(0,Hh-4,W,4);c.fillStyle='#8b5cf6';c.fillRect(0,Hh-4,W*clamp(pr,0,1),4)}}
}
function finish(){AR.running=false;AR.active=false;AR.tg=null;if(document.pointerLockElement)document.exitPointerLock();
  const res=analyze();const cb=AR.cfg.onDone;AR.cfg=Object.assign({},AR.cfg,{title:AR.cfg.again||t('t_start')});overlay(AR.cfg.title,AR.cfg.sub||t('t_start2'));cb&&cb(res)}

/* ---------- ANALISI ---------- */
function analyze(){
  const S=AR.S,deg=AR.deg,dpi=AR.dpi,cpc=2.54/dpi;
  const dts=[];for(let i=1;i<Math.min(S.length,600);i++){const d=S[i][0]-S[i-1][0];if(d>.2)dts.push(d)}
  const B=clamp(median(dts)||8,4,20);
  const bins=(i0,i1)=>{if(i1-i0<3)return [];const t0=S[i0][0],n=Math.ceil((S[i1-1][0]-t0)/B)+1,vx=new Float64Array(n),vy=new Float64Array(n);
    for(let i=i0;i<i1;i++){const k=Math.floor((S[i][0]-t0)/B);vx[k]+=S[i][1];vy[k]+=S[i][2]}return {t0,vx,vy,n}};
  const ma=(a,k)=>{const o=new Float64Array(a.length);let s=0;for(let i=0;i<a.length;i++){s+=a[i];if(i>=k)s-=a[i-k];o[i]=s/Math.min(i+1,k)}const h=k>>1,r=new Float64Array(a.length);for(let i=0;i<a.length;i++)r[i]=o[Math.min(a.length-1,i+h)];return r};
  const trials=AR.trials.filter(x=>x.done&&x.ph!=='track').map(tr=>{
    const i0=tr.s0,i1=tr.s1;let da=tr.ta-tr.y0;const db=tr.tb-tr.p0;
    const ye=i1>i0?S[i1-1][3]:tr.y0;if(Math.sign(ye-tr.y0)!==Math.sign(da)&&Math.abs(ye-tr.y0)>90)da-=360*Math.sign(da);
    const D2=da*da+db*db,Dd=Math.sqrt(D2);const pr=i=>((S[i][3]-tr.y0)*da+(S[i][4]-tr.p0)*db)/D2;
    let react=NaN;for(let i=i0;i<i1;i++){if(Math.hypot(S[i][3]-tr.y0,S[i][4]-tr.p0)>.5){react=S[i][0]-tr.t0;break}}
    let trav=0;for(let i=i0;i<i1;i++)trav+=Math.hypot(S[i][1],S[i][2]);
    let overs=NaN,corr=NaN,peak=0;const bb=bins(i0,i1);
    if(bb.n>4){const sp=new Float64Array(bb.n);for(let k=0;k<bb.n;k++)sp[k]=Math.hypot(bb.vx[k],bb.vy[k])/(B/1000);const sm=ma(sp,3);
      let pk=0;for(let k=1;k<bb.n;k++)if(sm[k]>sm[pk])pk=k;peak=sm[pk];
      let e=pk;while(e<bb.n-1&&sm[e]>=.2*peak)e++;
      const te=bb.t0+(e+1)*B;let j=i0;while(j<i1-1&&S[j+1][0]<=te)j++;overs=(pr(j)-1)*100;
      corr=0;for(let k=e+1;k<bb.n-1;k++)if(sm[k]>.15*peak&&sm[k]>=sm[k-1]&&sm[k]>sm[k+1])corr++}
    const tth=tr.hit?tr.t1-tr.t0:NaN,id=Math.log2(Dd/(2*tr.r)+1),tp=tr.hit?id/(tth/1000):0;
    const dir=Math.abs(da)>=Math.abs(db)?(da>0?'R':'L'):(db>0?'U':'D');
    const trace=[];const st=Math.max(1,Math.floor((i1-i0)/60));for(let i=i0;i<i1;i+=st)trace.push([S[i][0]-tr.t0,pr(i)]);
    return {ph:tr.ph,turn:tr.turn,hit:tr.hit,miss:tr.miss,react,tth,tp,overs,corr,cm:trav*cpc,peak:peak*cpc,dir,trace,t0:tr.t0,s0:i0,s1:i1}});
  const fl=trials.filter(x=>x.ph==='flick'),mi=trials.filter(x=>x.ph==='micro'),all=trials;
  const nShots=all.reduce((s,x)=>s+x.miss+(x.hit?1:0),0),hits=all.filter(x=>x.hit).length;
  const acc=all.length?hits/Math.max(all.length,nShots+all.filter(x=>!x.hit).length):NaN;
  const hitF=fl.filter(x=>x.hit),norm_=fl.filter(x=>!x.turn);
  const tp=median(hitF.concat(mi.filter(x=>x.hit)).map(x=>x.tp));
  const overs=median(norm_.map(x=>x.overs)),corr=mean(norm_.map(x=>x.corr)),react=median(fl.map(x=>x.react)),trv=median(norm_.map(x=>x.cm));
  const tk=AR.track,on=tk.length?tk.filter(x=>x[1]<=x[2]).length/tk.length:NaN,half=tk.length>>1;
  const onA=half?tk.slice(0,half).filter(x=>x[1]<=x[2]).length/half:NaN,onB=half?tk.slice(half).filter(x=>x[1]<=x[2]).length/(tk.length-half):NaN;
  /* tremolio */
  const wins=[];if(tk.length>30){const a=tk.find(x=>x[0]>tk[0][0]+800);if(a)wins.push([a[3],tk[tk.length-1][3]])}
  mi.forEach(x=>{if(x.s1-x.s0>10)wins.push([x.s0,x.s1])});
  let rs=0,rn=0;wins.forEach(([i0,i1])=>{const bb=bins(i0,i1);if(bb.n<12)return;const k=Math.max(3,Math.round(100/B)),mx=ma(bb.vx,k),my=ma(bb.vy,k);
    for(let i=k;i<bb.n-k;i++){const ex=(bb.vx[i]-mx[i])/(B/1000),ey=(bb.vy[i]-my[i])/(B/1000);rs+=ex*ex+ey*ey;rn++}});
  const ampC=rn>20?Math.sqrt(rs/rn)/(2*Math.PI*10):NaN,trem=ampC*deg*60,tremMm=ampC*25.4/dpi;
  /* fatica */
  const fh=hitF.length>>1;const tpA=fh>=3?median(hitF.slice(0,fh).map(x=>x.tp)):NaN,tpB=fh>=3?median(hitF.slice(fh).map(x=>x.tp)):NaN;
  const decl=[isFinite(tpA)?(tpA-tpB)/tpA:NaN,isFinite(onA)&&onA>0?(onA-onB)/onA:NaN].filter(isFinite);const fat=decl.length?Math.max(0,Math.max(...decl))*100:NaN;
  /* destra / sinistra */
  const R=median(hitF.filter(x=>!x.turn&&x.dir==='R').map(x=>x.tp)),Lf=median(hitF.filter(x=>!x.turn&&x.dir==='L').map(x=>x.tp));
  let lr=null;if(isFinite(R)&&isFinite(Lf)){const hi=Math.max(R,Lf),lo=Math.min(R,Lf);lr={slow:R<Lf?'right':'left',v:(hi-lo)/hi*100}}
  /* punteggio */
  const parts=[];if(isFinite(tp))parts.push([.4,clamp((tp-2)/8,0,1)]);if(isFinite(acc)&&all.length)parts.push([.25,acc]);if(isFinite(on))parts.push([.35,on]);
  const ws=parts.reduce((s,x)=>s+x[0],0),score=ws?Math.round(100*parts.reduce((s,x)=>s+x[0]*x[1],0)/ws):0;
  return {score,tp,acc,on,trem,tremMm,overs,corr,react,fat,lr,trv,trials,track:tk.map(x=>[x[0]-tk[0][0],x[1]]),hits,n:all.length};
}
const lvl=v=>v<1.5?'low':v<4?'mid':'high';
function recsFor(r){const o=[];
  if(isFinite(r.overs)&&r.overs>8&&!(r.corr>2.2))o.push(t('rec_over',{v:fmt(r.overs,0)}));
  if(isFinite(r.overs)&&r.overs<-12&&r.corr>=1.2)o.push(t('rec_under',{v:fmt(r.overs,0)}));
  if(isFinite(r.trem)&&lvl(r.trem)==='high')o.push(t('rec_trem'));
  if(isFinite(r.fat)&&r.fat>12)o.push(t('rec_fat',{v:fmt(r.fat,0)}));
  if(r.lr&&r.lr.v>18)o.push(t('rec_lr',{s:t(r.lr.slow),v:fmt(r.lr.v,0)}));
  if(isFinite(r.react)&&r.react>380)o.push(t('rec_react',{v:fmt(r.react,0)}));
  if(isFinite(r.on)&&r.on<.35)o.push(t('rec_track'));
  if(!o.length)o.push(t('rec_good'));return o}

/* ---------- TEST ---------- */
const SCRIPTS={
  full:[{type:'flick',n:20,min:15,max:80,r:1.5,turnAt:[5,11,17]},{type:'track',dur:15,r:1.6},{type:'micro',n:10,r:.6}],
  flick:[{type:'flick',n:25,min:15,max:85,r:1.5,turnAt:[6,13,20]}],
  track:[{type:'track',dur:25,r:1.6}],
  micro:[{type:'micro',n:18,r:.55}],
  mini:[{type:'flick',n:8,min:20,max:70,r:1.6,turnAt:[4]},{type:'track',dur:8,r:1.6}]};
let TC=LS.get('testcfg',null);let lastRes=null;
function testGame(){const g=TC&&byId(TC.gid);return g&&g.ok?g:G(P.game)}
function renderTestCtl(){const g=testGame();gameBtn($('tGame'),g.n);
  let s=TC&&TC.gid===g.id&&TC.sens>0?TC.sens:(g.id===P.game&&P.sens?P.sens:roundS(g,sensFor(g,isFinite(curCm())?curCm():40)));
  if(document.activeElement!==$('tSens'))$('tSens').value=s||'';}
function prepTest(){const g=testGame(),s=+$('tSens').value;if(!(s>0))return;mountArena($('tHost'));
  prepArena({g,sens:s,script:SCRIPTS[$('tMode').value],again:t('t_start'),onDone:res=>{
    const cm=cm360(g,s);lastRes=Object.assign(res,{gid:g.id,sens:s,cm,mode:$('tMode').value,ts:Date.now()});
    TS.push({ts:lastRes.ts,gid:g.id,sens:s,dpi:P.dpi,cm:+cm.toFixed(2),mode:lastRes.mode,score:res.score,tp:res.tp,acc:res.acc,on:res.on,trem:isFinite(res.trem)?+res.trem.toFixed(2):null,overs:isFinite(res.overs)?+res.overs.toFixed(1):null,corr:res.corr,react:res.react,fat:isFinite(res.fat)?+res.fat.toFixed(1):null});saveT();
    renderReport();$('tRes').scrollIntoView({behavior:'smooth',block:'start'})}})}
$('tGame').addEventListener('click',()=>openPick({},id=>{const g=G(id);TC={gid:id,sens:roundS(g,sensFor(g,isFinite(curCm())?curCm():40))};if(id===P.game&&P.sens)TC.sens=P.sens;LS.set('testcfg',TC);renderTestCtl();prepTest()}));
$('tSens').addEventListener('input',e=>{TC={gid:testGame().id,sens:+e.target.value};LS.set('testcfg',TC);prepTest()});
$('tMode').addEventListener('change',prepTest);
$('tFs').addEventListener('click',async()=>{try{await AR.el.requestFullscreen()}catch(e){toast(t('t_nolock'))}});
function tile(v,l,hl,badge){return `<div class="tile${hl?' hl':''}"><b>${v}${badge||''}</b><i>${esc(l)}</i></div>`}
function renderReport(){
  const r=lastRes;if(!r){$('tRes').innerHTML='';return}const g=byId(r.gid)||G(P.game);
  const bd=(v,inv)=>{if(!isFinite(v))return '';const L=lvl(v);return `<span class="badge ${L==='low'?'g':L==='high'?'w':''}">${esc(t('lvl_'+L))}</span>`};
  const T_=[tile(r.score,t('r_score'),1)];
  if(isFinite(r.tp))T_.push(tile(fmt(r.tp,2),t('r_tp')+' ('+t('r_tp_u')+')'));
  if(r.n)T_.push(tile(fmt(r.acc*100,0)+'%',t('r_acc')));
  if(isFinite(r.on))T_.push(tile(fmt(r.on*100,0)+'%',t('r_track')));
  if(isFinite(r.trem))T_.push(tile(fmt(r.trem,1)+'′',t('r_trem')+' · '+fmt(r.tremMm,2)+' mm',0,bd(r.trem)));
  if(isFinite(r.overs))T_.push(tile((r.overs>0?'+':'')+fmt(r.overs,0)+'%',t('r_over')));
  if(isFinite(r.corr))T_.push(tile(fmt(r.corr,1),t('r_corr')));
  if(isFinite(r.react))T_.push(tile(fmt(r.react,0)+' ms',t('r_react')));
  if(isFinite(r.trv))T_.push(tile(fmt(r.trv,1)+' cm',t('r_travel')));
  if(isFinite(r.fat))T_.push(tile(fmt(r.fat,0)+'%',t('r_fat')));
  if(r.lr)T_.push(tile(fmt(r.lr.v,0)+'%',t('r_lr')+' · '+t(r.lr.slow)+' ↓'));
  const hasF=r.trials.some(x=>x.ph==='flick'&&x.trace.length>2),hasT=r.track.length>10;
  $('tRes').innerHTML=`<div class="card"><h2>${esc(t('r_title'))}</h2><p class="hint">${esc(g.n)} · ${fmt(r.sens,D(g,r.sens))} · ${fmt(r.cm,1)} cm/360 · ${P.dpi} DPI</p>
   <div class="tiles">${T_.join('')}</div>
   <h3 style="margin-top:22px">${esc(t('recs'))}</h3><ul class="li recs">${recsFor(r).map(s=>`<li>${esc(s)}</li>`).join('')}</ul><p class="hint">${esc(t('r_save'))}</p></div>
   ${hasF?`<div class="card"><h3>${esc(t('c_traj'))}</h3><p class="hint">${esc(t('c_traj_s'))}</p><div class="fig chart" id="cTraj"><svg role="img"></svg></div></div>
   <div class="card"><h3>${esc(t('c_time'))}</h3><p class="hint">${esc(t('c_time_s'))}</p><div class="fig chart" id="cTime" style="min-height:220px"><svg role="img"></svg><div class="tip"></div></div></div>`:''}
   ${hasT?`<div class="card"><h3>${esc(t('c_trk'))}</h3><p class="hint">${esc(t('c_trk_s'))}</p><div class="fig chart" id="cTrk" style="min-height:200px"><svg role="img"></svg></div></div>`:''}`;
  $('tRes').className='stack';
  const ro=new ResizeObserver(drawReport);['cTraj','cTime','cTrk'].forEach(i=>{if($(i))ro.observe($(i))});
}
function drawReport(){const r=lastRes;if(!r)return;
  const tj=$('cTraj');if(tj){const s=tj.querySelector('svg'),W=s.clientWidth,Hh=s.clientHeight;if(W){const m={l:40,r:14,t:16,b:32},w=W-m.l-m.r,h=Hh-m.t-m.b,TM=1200,xs=v=>m.l+v/TM*w,ys=v=>m.t+(1.5-v)/1.7*h;
    let o='';[0,.5,1,1.5].forEach(v=>{o+=`<line x1="${m.l}" x2="${m.l+w}" y1="${ys(v)}" y2="${ys(v)}" stroke="${v===1?'#a39db3':'#2d2640'}" ${v===1?'stroke-dasharray="4 4"':''}/>`+svgT(m.l-8,ys(v)+4,v,{a:'end'})});
    for(let ms=0;ms<=TM;ms+=300)o+=svgT(xs(ms),Hh-10,ms+(ms===TM?' ms':''),{a:ms===TM?'end':ms===0?'start':'middle'});
    r.trials.filter(x=>x.ph==='flick'&&!x.turn).forEach(x=>{let d='';x.trace.forEach(([tt,p])=>{if(tt<=TM)d+=(d?'L':'M')+xs(tt).toFixed(1)+','+ys(clamp(p,-.2,1.5)).toFixed(1)});o+=`<path d="${d}" fill="none" stroke="#a173ff" stroke-width="1.5" opacity=".55"/>`});
    o+=svgT(m.l+w-4,ys(1)-6,'target',{a:'end',c:'#d6d2e2'});s.innerHTML=o}}
  const tm=$('cTime');if(tm){const s=tm.querySelector('svg'),W=s.clientWidth,Hh=s.clientHeight;if(W){const d=r.trials.filter(x=>x.hit),m={l:40,r:14,t:16,b:30},w=W-m.l-m.r,h=Hh-m.t-m.b,mx=Math.max(1,...d.map(x=>x.tp))*1.1,xs=i=>m.l+(d.length<2?w/2:i/(d.length-1)*w),ys=v=>m.t+(mx-v)/mx*h;
    let o='';for(let k=0;k<=3;k++){const v=mx*k/3;o+=`<line x1="${m.l}" x2="${m.l+w}" y1="${ys(v)}" y2="${ys(v)}" stroke="#2d2640"/>`+svgT(m.l-8,ys(v)+4,fmt(v,1),{a:'end'})}
    d.forEach((x,i)=>{o+=`<circle cx="${xs(i)}" cy="${ys(x.tp)}" r="4" fill="#a173ff"/>`});
    let p='';d.forEach((x,i)=>{const a=d.slice(Math.max(0,i-3),i+4).map(z=>z.tp);p+=(p?'L':'M')+xs(i)+','+ys(mean(a))});o+=`<path d="${p}" fill="none" stroke="#f3f1f8" stroke-width="2"/>`;
    o+=svgT(m.l,Hh-8,'1',{a:'start'})+svgT(m.l+w,Hh-8,String(d.length),{a:'end'});s.innerHTML=o;
    hoverTip(s,tm.querySelector('.tip'),W,px=>{if(!d.length)return null;const i=clamp(Math.round((px-m.l)/w*(d.length-1)),0,d.length-1),x=d[i];return `#${i+1} · <b>${fmt(x.tp,2)}</b> bit/s · ${fmt(x.tth,0)} ms`})}}
  const tk=$('cTrk');if(tk){const s=tk.querySelector('svg'),W=s.clientWidth,Hh=s.clientHeight;if(W){const d=r.track,m={l:40,r:14,t:14,b:30},w=W-m.l-m.r,h=Hh-m.t-m.b,T1=d[d.length-1][0],mx=8,xs=v=>m.l+v/T1*w,ys=v=>m.t+(mx-Math.min(v,mx))/mx*h;
    let o='';[0,2,4,6,8].forEach(v=>{o+=`<line x1="${m.l}" x2="${m.l+w}" y1="${ys(v)}" y2="${ys(v)}" stroke="#2d2640"/>`+svgT(m.l-8,ys(v)+4,v+'°',{a:'end'})});
    o+=`<rect x="${m.l}" y="${ys(1.6)}" width="${w}" height="${ys(0)-ys(1.6)}" fill="#2aa58a" opacity=".12"/>`;
    let p='';const st=Math.max(1,Math.floor(d.length/400));for(let i=0;i<d.length;i+=st)p+=(p?'L':'M')+xs(d[i][0]).toFixed(1)+','+ys(d[i][1]).toFixed(1);o+=`<path d="${p}" fill="none" stroke="#a173ff" stroke-width="1.5"/>`;
    o+=svgT(m.l,Hh-8,'0 s',{a:'start'})+svgT(m.l+w,Hh-8,fmt(T1/1000,0)+' s',{a:'end'});s.innerHTML=o}}
}

/* ---------- TROVA LA SENS ---------- */
let FZ=LS.get('find',null),fMode=(FZ&&FZ.mode)||'app';
const saveFZ=()=>LS.set('find',FZ);
const fGame=()=>{const g=FZ&&byId(FZ.gid);return g&&g.ok?g:G(P.game)};
let fGid=P.game;
function renderFindCtl(){qa('#fMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===fMode));
  const g=FZ?fGame():G(fGid);gameBtn($('fGame'),g.n);if(document.activeElement!==$('fBase')&&!$('fBase').value)$('fBase').value=g.id===P.game&&P.sens?P.sens:roundS(g,sensFor(g,isFinite(curCm())?curCm():40))||'';
  $('fTx').textContent=t(fMode==='app'?'f_app_tx':'f_game_tx')}
$('fMode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;fMode=b.dataset.m;if(FZ&&FZ.mode!==fMode){FZ=null;saveFZ()}renderFind()});
$('fGame').addEventListener('click',()=>openPick({},id=>{fGid=id;const g=G(id);$('fBase').value=id===P.game&&P.sens?P.sens:roundS(g,sensFor(g,isFinite(curCm())?curCm():40))||'';if(FZ){FZ=null;saveFZ()}renderFind()}));
$('fStart').addEventListener('click',()=>{const g=FZ?fGame():G(fGid),b=+$('fBase').value;if(!(b>0)){toast(t('f_need'));return}
  FZ={mode:fMode,gid:g.id,lo:b*.5,hi:b*1.5,round:0,n:fMode==='app'?6:7,hist:[],k:0,sc:{}};saveFZ();renderFind()});
$('fReset').addEventListener('click',()=>{FZ=null;saveFZ();renderFind()});
function fOrder(){return FZ.round%2?['b','a']:['a','b']}
function renderFind(){
  renderFindCtl();const p=$('fPanel');
  if(!FZ){p.innerHTML=`<div class="empty"><h3 style="color:var(--ink)">${esc(t('f_ready'))}</h3><p style="margin:auto">${esc(t('f_ready_tx'))}</p></div>`;return}
  const g=fGame(),mid=(FZ.lo+FZ.hi)/2,histH=FZ.hist.length?`<h3 style="margin-top:22px">${esc(t('f_hist'))}</h3><ul class="tl">${FZ.hist.map((h,i)=>`<li><span class="dot"></span><div>${esc(t('round',{r:i+1,n:FZ.n}))}: A ${fmt(h.a,D(g,h.a)+1)} · B ${fmt(h.b,D(g,h.b)+1)}${h.sa!=null?` <span class="tt">(${h.sa} / ${h.sb})</span>`:''}</div><b>${h.p==='eq'?esc(t('same')):h.p.toUpperCase()}</b></li>`).join('')}</ul>`:'';
  if(FZ.round>=FZ.n){const fin=roundS(g,mid),c=cm360(g,fin);
    p.innerHTML=`<div class="lbl">${esc(t('f_final'))}</div><div class="big" style="color:var(--acc2)">${fmt(fin,D(g,fin))}<span style="color:var(--mut)">${esc(g.n)}</span></div><p style="margin-top:10px">${esc(t('f_final_tx',{c:fmt(c,1),e:fmt(fin*P.dpi,0)}))}</p><div class="btns"><button class="pri" id="fUse">${esc(t('f_use'))}</button></div>${histH}`;
    $('fUse').onclick=()=>{setMain(g.id,fin,FZ.mode==='app'?'psa_app':'psa_game');toast(t('f_used'));location.hash='home'};return}
  const A=roundS(g,FZ.lo),Bv=roundS(g,FZ.hi),sc=FZ.sc||{};
  const opt=(x,v,l)=>`<div class="opt${FZ.rec===x?' win':''}"><div class="ol">${x.toUpperCase()} · ${esc(t(l))}</div><div class="num">${fmt(v,D(g,v))}</div><div class="hint">${fmt(cm360(g,v),1)} cm/360${sc[x]!=null?' · <b>'+sc[x]+'</b>/100':''}</div></div>`;
  const choose=`<div class="btns"><button class="pri" data-pk="a">${esc(t('f_better',{x:'A'}))}</button><button class="pri" data-pk="b">${esc(t('f_better',{x:'B'}))}</button><button data-pk="eq">${esc(t('f_same'))}</button>${FZ.hist.length?`<button data-pk="undo">${esc(t('f_undo'))}</button>`:''}</div>`;
  let body='';
  if(FZ.mode==='app'){
    const done=sc.a!=null&&sc.b!=null;
    if(done){const d=sc.a-sc.b;FZ.rec=Math.abs(d)<3?null:d>0?'a':'b';body=`<p><b>${esc(FZ.rec?t('f_app_res',{x:FZ.rec.toUpperCase(),a:sc[FZ.rec],b:sc[FZ.rec==='a'?'b':'a']}):t('f_tie',{a:sc.a,b:sc.b}))}</b></p>${choose}`}
    else{FZ.rec=null;const x=fOrder()[FZ.k||0],v=x==='a'?A:Bv;body=`<p><b>${esc(t('f_play',{x:x.toUpperCase(),s:fmt(v,D(g,v))}))}</b></p><div id="fHost"></div>`}
    p.innerHTML=`<div class="hint">${esc(t('round',{r:FZ.round+1,n:FZ.n}))}</div><div class="prog"><i style="width:${FZ.round/FZ.n*100}%"></i></div><div class="vs">${opt('a',A,'slower')}${opt('b',Bv,'faster')}</div>${body}${histH}`;
    if(!done){const x=fOrder()[FZ.k||0],v=x==='a'?A:Bv;mountArena($('fHost'));
      prepArena({g,sens:v,script:SCRIPTS.mini,label:x.toUpperCase()+' · '+fmt(v,D(g,v)),title:t('f_play',{x:x.toUpperCase(),s:fmt(v,D(g,v))}),onDone:res=>{FZ.sc=Object.assign({},FZ.sc,{[x]:res.score});FZ.k=(FZ.k||0)+1;saveFZ();renderFind()}})}
  }else{
    p.innerHTML=`<div class="hint">${esc(t('round',{r:FZ.round+1,n:FZ.n}))}</div><div class="prog"><i style="width:${FZ.round/FZ.n*100}%"></i></div><div class="vs">${opt('a',A,'slower')}${opt('b',Bv,'faster')}</div>${choose}${histH}`}
}
$('fPanel').addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(!b||!FZ)return;const k=b.dataset.pk,sc=FZ.sc||{};
  if(k==='undo'){const h=FZ.hist.pop();FZ.lo=h.lo;FZ.hi=h.hi;FZ.round--}
  else{const mid=(FZ.lo+FZ.hi)/2;FZ.hist.push({lo:FZ.lo,hi:FZ.hi,a:FZ.lo,b:FZ.hi,p:k,sa:sc.a,sb:sc.b});
    if(k==='a')FZ.hi=mid;else if(k==='b')FZ.lo=mid;else{const q=(FZ.hi-FZ.lo)/4;FZ.lo+=q;FZ.hi-=q}FZ.round++}
  FZ.sc={};FZ.k=0;saveFZ();renderFind()});

/* ---------- NAVIGAZIONE ---------- */
const VIEWS=['home','test','find','profile','guide'];let view='home';
function route(){
  view=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'home';
  if(AR.running&&document.pointerLockElement)document.exitPointerLock();
  VIEWS.forEach(x=>{$('v-'+x).hidden=x!==view});
  qa('#nav a').forEach(a=>{if(a.getAttribute('href')==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(view==='home')renderHome();if(view==='profile')renderProfile();if(view==='guide')renderGuide();
  if(view==='test'){renderTestCtl();prepTest();renderReport()}if(view==='find')renderFind();
}
function renderAll(){applyLang();renderHome();if(view==='profile')renderProfile();if(view==='guide')renderGuide();if(view==='test'){renderTestCtl();prepTest();renderReport()}if(view==='find')renderFind()}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
applyLang();route();
}

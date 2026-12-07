/* 전자교과서 공통 엔진 — 각 단원 페이지에서 VIDEOS, SECS, PAGE_NO, (선택) OXSETS 를 먼저 정의한 뒤 불러온다.
   <body data-unit="12"> 값으로 이미지 폴더(img/12/)와 '마지막에 본 장' 기억 키가 정해진다. */
/* ================= 유틸 ================= */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const isWeb = location.protocol.startsWith('http');
const UNIT = document.body.dataset.unit||'x';
const IMG = 'img/'+UNIT+'/';
const MAXPAGE = PAGE_NO.length-1;
function openModal(id){$('#'+id).classList.add('show')}
function closeModal(m){m.classList.remove('show'); if(m.id==='mVideo') $('#vframe').src='about:blank'}
$$('.modal').forEach(m=>{m.addEventListener('click',e=>{if(e.target===m||e.target.classList.contains('close'))closeModal(m)})});

/* ================= 영상 ================= */
if(typeof VIDEOS!=='undefined')$$('[data-videos]').forEach(box=>{
  const list=VIDEOS[box.dataset.videos]; if(!list)return;
  box.innerHTML=`<h3><span class="tag" style="background:#ff0000;color:#fff">▶ 관련 영상</span><span class="small">${isWeb?'누르면 바로 재생돼요':'누르면 유튜브가 새 창으로 열려요'}</span></h3><div class="vgrid">${list.map(v=>`
   <button class="vcard" data-id="${v.id}" data-t="${v.t.replace(/"/g,'&quot;')}"><div class="th" style="background-image:url(https://i.ytimg.com/vi/${v.id}/hqdefault.jpg)"><span class="len">${v.l}</span></div>
   <div class="meta"><b>${v.t}</b><span>${v.c}</span></div></button>`).join('')}</div>`;
});
document.addEventListener('click',e=>{
  const v=e.target.closest('.vcard'); if(!v)return;
  const url='https://www.youtube.com/watch?v='+v.dataset.id;
  if(!isWeb){window.open(url,'_blank');return;}
  $('#vTitle').textContent=v.dataset.t; $('#vLink').href=url;
  $('#vframe').src='https://www.youtube-nocookie.com/embed/'+v.dataset.id+'?autoplay=1&rel=0';
  openModal('mVideo');
});

/* ================= 인터랙션 ================= */
document.addEventListener('click',e=>{
  const b=e.target.closest('.blank'); if(b){b.classList.toggle('show');return;}
  const ra=e.target.closest('.reveal-all'); if(ra){const bl=$$('.blank',ra.closest('.slide'));const show=!bl.every(x=>x.classList.contains('show'));bl.forEach(x=>x.classList.toggle('show',show));ra.textContent=show?'빈칸 모두 가리기':'빈칸 모두 보기';return;}
  const f=e.target.closest('.flip'); if(f){f.classList.toggle('open');return;}
  const tg=e.target.closest('[data-toggle]'); if(tg){$('#'+tg.dataset.toggle).classList.toggle('show');return;}
  const ch=e.target.closest('.match .choice'); if(ch){
    const m=ch.closest('.match'), fb=$('.feedback',m);
    $$('.choice',m).forEach(c=>c.classList.remove('ok','no'));
    if(ch.textContent.trim()===m.dataset.answer){ch.classList.add('ok');fb.className='feedback ok';fb.textContent='⭕ '+fb.dataset.ok;const lp=$('.lawpop',m);if(lp)lp.classList.add('show');}
    else{ch.classList.add('no');fb.className='feedback no';fb.textContent='다시 생각해 보세요!';}
    return;}
  const mc=e.target.closest('.multi .choice'); if(mc){mc.classList.toggle('sel');return;}
  const cm=e.target.closest('.checkmulti'); if(cm){
    const m=cm.closest('.multi'), fb=$('.feedback',m), want=m.dataset.answers.split(',').sort().join(',');
    const got=$$('.choice.sel',m).map(c=>c.textContent.trim()).sort().join(',');
    $$('.choice',m).forEach(c=>{c.classList.remove('ok','no');});
    if(got===want){$$('.choice.sel',m).forEach(c=>c.classList.add('ok'));fb.className='feedback ok';fb.textContent='⭕ '+fb.dataset.ok;}
    else{fb.className='feedback no';fb.textContent=got?'아직 아니에요. 다시 골라 보세요!':'먼저 V표를 해 보세요.';}
    return;}
  const sa=e.target.closest('.show-all-ans'); if(sa){$$('.match',sa.closest('.slide')).forEach(m=>{const c=$$('.choice',m).find(x=>x.textContent.trim()===m.dataset.answer);if(c)c.click();});return;}
  const hb=e.target.closest('[data-hl]'); if(hb){const h=$('#'+hb.dataset.hl);const on=h.style.textDecoration;h.style.textDecoration=on?'':'underline 4px #e03131';h.style.textUnderlineOffset='6px';h.style.background=on?'':'#fff4b8';return;}
  const po1=e.target.closest('.pickone .art'); if(po1){$$('.art',po1.parentNode).forEach(a=>{a.style.outline=a===po1?'5px solid var(--orange)':'';});return;}
  const jl=e.target.closest('[data-jump]'); if(jl){const k=slides.findIndex(s=>(s.dataset.sec||'01')===jl.dataset.jump);if(k>=0)go(k===0?1:k);return;}
  const tm=e.target.closest('[data-timer]'); if(tm){setTimer(+tm.dataset.timer);openModal('mTimer');startTimer();return;}
  if(e.target.closest('[data-pick]')){openModal('mPick');return;}
  const po=e.target.closest('[data-page-open]'); if(po){showOrig(+po.dataset.pageOpen);return;}
});

// O/X
// OX
if(typeof OXSETS!=='undefined')$$('.oxlist').forEach(box=>{
 const list=OXSETS[box.dataset.set||'1']; if(!list)return;
 box.innerHTML=list.map((o,i)=>`
 <div class="oxq" data-i="${i}" style="display:flex;gap:16px;align-items:center;padding:12px 0;border-bottom:2px dashed var(--line);flex-wrap:wrap">
  <div style="flex:1;min-width:300px"><b>${i+1}.</b> ${o.q}<div class="feedback"></div></div>
  <div class="ox"><button>O</button><button>X</button></div>
 </div>`).join('');
});
document.addEventListener('click',e=>{
  const b=e.target.closest('.ox button'); if(!b)return;
  const row=b.closest('.oxq'), o=OXSETS[row.parentNode.dataset.set||'1'][+row.dataset.i], fb=$('.feedback',row);
  $$('.ox button',row).forEach(x=>{x.style.borderColor='';x.style.background='';});
  const ok=b.textContent===o.a;
  b.style.borderColor=ok?'var(--green)':'var(--red)'; b.style.background=ok?'var(--green-soft)':'var(--red-soft)';
  fb.className='feedback '+(ok?'ok':'no'); fb.textContent=(ok?'⭕ 정답! ':'❌ 정답은 '+o.a+' — ')+o.e;
});

// 카드 모두 뒤집기 (.flip-all) / 자기 평가 표 (table.eval)
document.addEventListener('click',e=>{const b=e.target.closest('.flip-all');if(!b)return;const fs=$$('.flip',b.closest('.slide'));const open=!fs.every(f=>f.classList.contains('open'));fs.forEach(f=>f.classList.toggle('open',open));});
$$('table.eval tr').forEach(tr=>{if(!tr.querySelector('td'))return;const td=document.createElement('td');td.style.whiteSpace='nowrap';td.innerHTML='<button>매우 잘함</button> <button>잘함</button> <button>보통</button>';tr.appendChild(td);
  td.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',td).forEach(x=>x.classList.toggle('on',x===b));});});

/* ================= 슬라이드 이동 ================= */
const slides=$$('.slide'); let cur=0;
let lastSec=null;
$('#toc').innerHTML=slides.map((s,i)=>{const sec=s.dataset.sec||'01';const head=(i>0&&sec!==lastSec)?`<div class="grp">${SECS[sec]}</div>`:(i===1?`<div class="grp">${SECS['01']}</div>`:'');lastSec=sec;
  return head+`<a href="#" data-go="${i}"><b style="color:var(--purple);min-width:34px">${i+1}</b>${s.dataset.title}<span class="p">${typeof PAGE_NO[s.dataset.page]==='number'?PAGE_NO[s.dataset.page]+'쪽':''}</span></a>`}).join('');
$('#toc').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();go(+a.dataset.go);closeModal($('#mToc'));});
function go(i){
  if(i<0||i>=slides.length)return;
  slides[cur].classList.remove('active'); cur=i; slides[cur].classList.add('active');
  $('#slideTitle').textContent=slides[cur].dataset.title;
  $('#secName').textContent=SECS[slides[cur].dataset.sec||'01'];
  $('#pageNo').textContent=(cur+1)+' / '+slides.length;
  $('#progress').style.width=((cur+1)/slides.length*100)+'%';
  $$('#toc a').forEach((a,k)=>a.classList.toggle('cur',k===cur));
  try{localStorage.setItem('etb-slide-'+UNIT,cur)}catch(e){}
  if(document.body.classList.contains('pen')) ensureCanvas(slides[cur]);
}
$('#prev').onclick=()=>go(cur-1); $('#next').onclick=()=>go(cur+1);
$('#btnToc').onclick=()=>openModal('mToc');
document.addEventListener('keydown',e=>{
  if($('.modal.show')){if(e.key==='Escape')$$('.modal.show').forEach(closeModal);return;}
  if(['ArrowRight','PageDown'].includes(e.key))go(cur+1);
  if(['ArrowLeft','PageUp'].includes(e.key))go(cur-1);
});
let start0=0; try{start0=+localStorage.getItem('etb-slide-'+UNIT)||0}catch(e){}
// 첫 화면에서 '12.html#02'처럼 들어오면 그 소단원 첫 장으로 이동
const hsec=decodeURIComponent(location.hash.slice(1));
const hk=hsec?slides.findIndex(s=>(s.dataset.sec||'01')===hsec):-1;
if(hsec==='start'){go(0);history.replaceState(null,'',location.pathname);}
else if(hk>=0){go(hk===0?1:hk);history.replaceState(null,'',location.pathname);} else go(Math.min(start0,slides.length-1));

/* ================= 판서 ================= */
let penColor='#1f2330', mode='pen';
function ensureCanvas(slide){
  const inner=$('.inner',slide); let cv=$('canvas.draw',inner);
  const w=inner.scrollWidth, h=Math.max(inner.scrollHeight, slide.clientHeight-80);
  if(!cv){cv=document.createElement('canvas');cv.className='draw';inner.appendChild(cv);bindCanvas(cv);}
  if(cv.width!==Math.round(w*devicePixelRatio)||cv.height!==Math.round(h*devicePixelRatio)){
    const old=document.createElement('canvas');old.width=cv.width;old.height=cv.height;if(cv.width)old.getContext('2d').drawImage(cv,0,0);
    cv.width=Math.round(w*devicePixelRatio);cv.height=Math.round(h*devicePixelRatio);cv.style.width=w+'px';cv.style.height=h+'px';
    if(old.width)cv.getContext('2d').drawImage(old,0,0);
  }
  return cv;
}
function bindCanvas(cv){
  let drawing=false,last=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*devicePixelRatio,y:(e.clientY-r.top)*devicePixelRatio}};
  cv.addEventListener('pointerdown',e=>{drawing=true;last=pos(e);cv.setPointerCapture(e.pointerId);dot(last)});
  cv.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e);line(last,p);last=p});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>cv.addEventListener(t,()=>drawing=false));
  function style(ctx){
    ctx.lineCap='round';ctx.lineJoin='round';
    if(mode==='erase'){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=46*devicePixelRatio;ctx.strokeStyle='#000';ctx.globalAlpha=1}
    else if(penColor==='hl'){ctx.globalCompositeOperation='multiply';ctx.lineWidth=26*devicePixelRatio;ctx.strokeStyle='#ffe14d';ctx.globalAlpha=.55}
    else{ctx.globalCompositeOperation='source-over';ctx.lineWidth=5*devicePixelRatio;ctx.strokeStyle=penColor;ctx.globalAlpha=1}
  }
  function line(a,b){const c=cv.getContext('2d');style(c);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
  function dot(a){line(a,{x:a.x+.1,y:a.y+.1})}
}
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(document.body.classList.contains('pen'))ensureCanvas(slides[cur])});$$('.inner').forEach(n=>ro.observe(n));}
$('#tPen').onclick=()=>{const on=document.body.classList.toggle('pen');$('#tPen').classList.toggle('on',on);if(on){mode='pen';$('#tErase').classList.remove('on');ensureCanvas(slides[cur]);}};
$$('.sw').forEach(s=>s.onclick=()=>{$$('.sw').forEach(x=>x.classList.toggle('on',x===s));penColor=s.dataset.c;mode='pen';$('#tErase').classList.remove('on')});
$('#tErase').onclick=()=>{mode=mode==='erase'?'pen':'erase';$('#tErase').classList.toggle('on',mode==='erase')};
$('#tClear').onclick=()=>{const cv=$('canvas.draw',slides[cur]);if(cv)cv.getContext('2d').clearRect(0,0,cv.width,cv.height)};

/* ================= 타이머 ================= */
let tLeft=180,tTot=180,tInt=null;
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function setTimer(s){stopTimer();tLeft=tTot=s;$('#timerbig').textContent=fmt(s);$('#timerbig').classList.remove('end');}
function stopTimer(){clearInterval(tInt);tInt=null;$('#tStart').textContent='▶ 시작'}
function startTimer(){if(tInt){stopTimer();return;}if(tLeft<=0)setTimer(tTot);$('#tStart').textContent='⏸ 멈춤';
  tInt=setInterval(()=>{tLeft--;$('#timerbig').textContent=fmt(Math.max(tLeft,0));if(tLeft<=0){stopTimer();$('#timerbig').classList.add('end');beep();}},1000);}
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.3,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t+.3);o.start(a.currentTime+t);o.stop(a.currentTime+t+.3)})}catch(e){}}
$('#tTimer').onclick=()=>openModal('mTimer');
$$('#mTimer [data-t]').forEach(b=>b.onclick=()=>setTimer(+b.dataset.t));
$$('#mTimer [data-add]').forEach(b=>b.onclick=()=>{tLeft+=30;tTot=Math.max(tTot,tLeft);$('#timerbig').textContent=fmt(tLeft);$('#timerbig').classList.remove('end')});
$('#tStart').onclick=startTimer; $('#tReset').onclick=()=>setTimer(tTot);

/* ================= 번호 뽑기 ================= */
let pN=30,picked=[];
try{pN=+localStorage.getItem('etb-n')||30}catch(e){}
$('#pN').textContent=pN;
const setN=n=>{pN=Math.max(2,Math.min(60,n));$('#pN').textContent=pN;try{localStorage.setItem('etb-n',pN)}catch(e){}};
$('#pMinus').onclick=()=>setN(pN-1); $('#pPlus').onclick=()=>setN(pN+1);
$('#tPick').onclick=()=>openModal('mPick');
$('#pReset').onclick=()=>{picked=[];$('#pHist').textContent='';$('#pickbig').textContent='?'};
$('#pGo').onclick=()=>{
  let pool=[...Array(pN)].map((_,i)=>i+1); if($('#pNoRep').checked)pool=pool.filter(n=>!picked.includes(n));
  if(!pool.length){$('#pickbig').textContent='끝!';return;}
  let k=0;const spin=setInterval(()=>{$('#pickbig').textContent=pool[Math.floor(Math.random()*pool.length)];if(++k>14){clearInterval(spin);
    const n=pool[Math.floor(Math.random()*pool.length)];$('#pickbig').textContent=n;picked.push(n);$('#pHist').textContent='뽑힌 번호: '+picked.join(', ');}},60);
};

/* ================= 원본 쪽 보기 ================= */
let oPage=1;
function showOrig(p){oPage=Math.max(1,Math.min(MAXPAGE,p));$('#pageimg').src=IMG+'pages/p'+String(oPage).padStart(2,'0')+'.jpg';
  $('#oNo').textContent=typeof PAGE_NO[oPage]==='number'?PAGE_NO[oPage]+'쪽':PAGE_NO[oPage];openModal('mOrig');}
$('#tOrig').onclick=()=>showOrig(+slides[cur].dataset.page);
$('#oPrev').onclick=()=>showOrig(oPage-1); $('#oNext').onclick=()=>showOrig(oPage+1);

/* ================= 글자 크기 / 전체 화면 ================= */
let fs=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs'))||22;
const setFs=v=>{fs=Math.max(14,Math.min(34,v));document.documentElement.style.setProperty('--fs',fs+'px');try{localStorage.setItem('etb-fs',fs)}catch(e){}};
try{const s=+localStorage.getItem('etb-fs');if(s)setFs(s)}catch(e){}
$('#tSmall').onclick=()=>setFs(fs-2); $('#tBig').onclick=()=>setFs(fs+2);
$('#tFull').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})};

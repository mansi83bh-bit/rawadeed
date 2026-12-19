const grid=document.getElementById('grid'),q=document.getElementById('q'),sort=document.getElementById('sort'),
poetSel=document.getElementById('poet'),yearSel=document.getElementById('year'),kindSel=document.getElementById('kind'),
count=document.getElementById('count'),empty=document.getElementById('empty'),moreBtn=document.getElementById('more'),
playerCard=document.getElementById('playerCard'),yt=document.getElementById('yt'),
nowTitle=document.getElementById('nowTitle'),nowMeta=document.getElementById('nowMeta');
let poems=[],shown=60,current=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const year=p=>p.hijriYear||0;
function play(p){
  nowTitle.textContent=p.title;
  nowMeta.textContent=`الشاعر: ${p.poet||''} • التاريخ الفعلي: ${p.actualDate||''}${p.duration?` • المدة: ${p.duration}`:''}`;
  yt.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(p.youtubeId)}?autoplay=1&rel=0`;
  playerCard.hidden=false;
  playerCard.scrollIntoView({behavior:'smooth',block:'start'});
}
document.getElementById('closePlayer').onclick=()=>{yt.src='';playerCard.hidden=true;};
function render(reset=true){
  if(reset)shown=60;
  const term=q.value.trim(),poet=poetSel.value,yr=yearSel.value,kind=kindSel.value;
  current=poems.filter(p=>(!poet||p.poet===poet)&&(!yr||String(p.hijriYear||'')===yr)&&(!kind||p.kind===kind)&&(!term||`${p.title} ${p.poet||''} ${p.actualDate||''} ${p.hijriYear||''} ${p.occasion||''}`.includes(term)));
  current.sort((a,b)=>sort.value==='asc'?(year(a)||9999)-(year(b)||9999)||a.title.localeCompare(b.title,'ar')
    :sort.value==='title'?a.title.localeCompare(b.title,'ar')
    :year(b)-year(a)||a.title.localeCompare(b.title,'ar'));
  count.textContent=`${current.length} قصيدة${current.length>shown?` — يعرض أول ${shown}`:''}`;
  empty.hidden=current.length>0;
  grid.innerHTML=current.slice(0,shown).map(p=>`<article class="card">
    <img loading="lazy" src="https://i.ytimg.com/vi/${encodeURIComponent(p.youtubeId)}/hqdefault.jpg" alt="">
    <div class="body">
      <span class="badge">${esc(p.actualDate||'')}</span>
      <h3>${esc(p.title)}</h3>
      <p class="meta">الشاعر: <b>${esc(p.poet||'')}</b>${p.occasion?`<br>المناسبة: ${esc(p.occasion)}`:''}${p.duration?`<br>المدة: ${esc(p.duration)}${p.kind==='مقطع قصير'?' • مقطع قصير':''}`:''}</p>
      <button class="play" type="button" data-id="${esc(p.youtubeId)}">▶ استمع داخل الموقع</button>
    </div></article>`).join('');
  grid.querySelectorAll('.play').forEach(b=>b.onclick=()=>play(poems.find(p=>p.youtubeId===b.dataset.id)));
  moreBtn.hidden=current.length<=shown;
}
moreBtn.onclick=()=>{shown+=60;render(false);};
fetch('poems.json?v=2').then(r=>r.json()).then(data=>{
  poems=data.poems||data;
  const poets=[...new Set(poems.map(p=>p.poet).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
  poets.forEach(p=>{const o=document.createElement('option');o.value=o.textContent=p;poetSel.appendChild(o);});
  const years=[...new Set(poems.map(p=>p.hijriYear).filter(Boolean))].sort((a,b)=>b-a);
  years.forEach(y=>{const o=document.createElement('option');o.value=y;o.textContent=y+'هـ';yearSel.appendChild(o);});
  document.getElementById('stats').innerHTML=
    `<span class="stat"><b>${poems.length}</b> قصيدة</span>`+
    `<span class="stat"><b>${poems.filter(p=>p.actualDate).length}</b> بتاريخ فعلي</span>`+
    `<span class="stat"><b>${poems.filter(p=>p.poet).length}</b> ثبت شاعرها</span>`+
    (years.length?`<span class="stat">من <b>${Math.min(...years)}هـ</b> إلى <b>${Math.max(...years)}هـ</b></span>`:'');
  render();
}).catch(()=>{count.textContent='تعذّر تحميل قائمة القصائد.';});
[q,sort,poetSel,yearSel,kindSel].forEach(el=>el.addEventListener('input',()=>render()));

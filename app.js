const grid=document.getElementById('grid'),q=document.getElementById('q'),sort=document.getElementById('sort'),
poetSel=document.getElementById('poet'),count=document.getElementById('count'),empty=document.getElementById('empty'),
playerCard=document.getElementById('playerCard'),yt=document.getElementById('yt'),
nowTitle=document.getElementById('nowTitle'),nowMeta=document.getElementById('nowMeta');
let poems=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const year=p=>p.hijriYear||0;
function play(p){
  nowTitle.textContent=p.title;
  nowMeta.textContent=`الشاعر: ${p.poet||''} • التاريخ الفعلي: ${p.actualDate||''}`;
  yt.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(p.youtubeId)}?autoplay=1&rel=0`;
  playerCard.hidden=false;
  playerCard.scrollIntoView({behavior:'smooth',block:'start'});
}
document.getElementById('closePlayer').onclick=()=>{yt.src='';playerCard.hidden=true;};
function render(){
  const term=q.value.trim(),poet=poetSel.value;
  let list=poems.filter(p=>(!poet||p.poet===poet)&&(!term||`${p.title} ${p.poet||''} ${p.actualDate||''} ${p.hijriYear||''}`.includes(term)));
  list.sort((a,b)=>sort.value==='asc'?year(a)-year(b)||a.title.localeCompare(b.title,'ar')
    :sort.value==='title'?a.title.localeCompare(b.title,'ar')
    :year(b)-year(a)||a.title.localeCompare(b.title,'ar'));
  count.textContent=`${list.length} قصيدة`;
  empty.hidden=list.length>0;
  grid.innerHTML=list.map((p,i)=>`<article class="card">
    <img loading="lazy" src="https://i.ytimg.com/vi/${encodeURIComponent(p.youtubeId)}/hqdefault.jpg" alt="">
    <div class="body">
      <span class="badge">${esc(p.actualDate||'')}</span>
      <h3>${esc(p.title)}</h3>
      <p class="meta">الشاعر: <b>${esc(p.poet||'')}</b>${p.occasion?`<br>المناسبة: ${esc(p.occasion)}`:''}</p>
      <button class="play" type="button" data-i="${poems.indexOf(p)}">▶ استمع داخل الموقع</button>
    </div></article>`).join('');
  grid.querySelectorAll('.play').forEach(b=>b.onclick=()=>play(poems[+b.dataset.i]));
}
fetch('poems.json').then(r=>r.json()).then(data=>{
  poems=data.poems||data;
  const poets=[...new Set(poems.map(p=>p.poet).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
  poets.forEach(p=>{const o=document.createElement('option');o.value=o.textContent=p;poetSel.appendChild(o);});
  const years=poems.map(year).filter(Boolean);
  document.getElementById('stats').innerHTML=
    `<span class="stat"><b>${poems.length}</b> قصيدة</span>`+
    `<span class="stat"><b>${poems.filter(p=>p.poet).length}</b> ثبت شاعرها</span>`+
    (years.length?`<span class="stat">من <b>${Math.min(...years)}هـ</b> إلى <b>${Math.max(...years)}هـ</b></span>`:'');
  render();
}).catch(()=>{count.textContent='تعذّر تحميل قائمة القصائد.';});
[q,sort,poetSel].forEach(el=>el.addEventListener('input',render));

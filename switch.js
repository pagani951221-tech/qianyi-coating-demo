// 換風格：五個頁面互相切換。放在頁面最上面一條細細的列，不浮在內容上。
{
  const S=[['index.html','水珠'],['s-flagship.html','旗艦'],['s-classic.html','招牌'],['s-street.html','平順街'],['s-polish.html','拋光'],['s-diary.html','日誌'],['s-opening.html','喬遷']];
  const here=(location.pathname.split('/').pop()||'index.html');
  const bar=document.createElement('nav');
  bar.setAttribute('aria-label','換風格');
  bar.style.cssText='display:flex;align-items:center;gap:4px;overflow-x:auto;padding:0 max(12px,calc((100vw - 1280px)/2 + 18px));background:#17324E;color:#CBD7E4;font:500 14px/1 "Noto Sans TC",system-ui,sans-serif;letter-spacing:.04em;white-space:nowrap;scrollbar-width:none';
  bar.innerHTML='<span style="flex:none;padding-right:10px">示範・換風格</span>'+S.map(([f,n])=>
    `<a href="${f}" style="flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 10px;color:${f===here?'#fff':'#CBD7E4'};text-decoration:${f===here?'underline':'none'};text-underline-offset:6px;text-decoration-thickness:2px"${f===here?' aria-current="page"':''}>${n}</a>`).join('');
  document.body.prepend(bar);
  const on=bar.querySelector('[aria-current]');
  if(on)bar.scrollLeft=on.offsetLeft-(bar.clientWidth-on.offsetWidth)/2; // 手機一次放不下，先捲到目前這個風格
}
// 往下捲時，每段內容淡入滑上來（首屏不動；減少動態或舊瀏覽器就直接顯示）
if(!document.documentElement.hasAttribute('data-flag')&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const st=document.createElement('style');
  st.textContent='.rv{opacity:0;transform:translateY(18px);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1)}.rv.rv-in{opacity:1;transform:none}';
  document.head.append(st);
  const show=el=>{el.classList.add('rv-in');io.unobserve(el);setTimeout(()=>{el.classList.remove('rv','rv-in');el.style.transitionDelay=''},1100)};
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)show(e.target)}),{rootMargin:'0px 0px -6% 0px'});
  // 捲很快時 observer 可能漏掉：已經捲過的區塊直接顯示
  let tk=0;addEventListener('scroll',()=>{if(tk)return;tk=requestAnimationFrame(()=>{tk=0;document.querySelectorAll('.rv:not(.rv-in)').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight)show(el)})})},{passive:true});
  document.querySelectorAll('main section').forEach(sec=>{
    let k=[...sec.children];if(k.length===1)k=[...k[0].children];
    k.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight)return;el.classList.add('rv');el.style.transitionDelay=Math.min(i,3)*80+'ms';io.observe(el)});
  });
}
// 點選單（價目、設計師…）時順順捲過去，不要直接跳
{
  const st=document.createElement('style');
  st.textContent='@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}[id]{scroll-margin-top:16px}';
  document.head.append(st);
}
// 手機版：把頁首的選單複製成一條黏在畫面上方的列，捲到哪一段就標出那一段
{
  const src=document.querySelector('header nav');
  if(src){
    const bar=src.cloneNode(true);bar.className='mnav';bar.setAttribute('aria-label','主選單');
    let bg=getComputedStyle(document.body).backgroundColor;
    if(bg==='rgba(0, 0, 0, 0)'||bg==='transparent')bg=getComputedStyle(document.documentElement).backgroundColor;
    const st=document.createElement('style');
    st.textContent='.mnav{display:none}@media (max-width:860px){.mnav{display:flex;justify-content:space-around;position:sticky;top:0;z-index:4;background:'+bg+';border-bottom:1px solid rgba(0,0,0,.12);padding:0 4px}.mnav a{display:flex;align-items:center;min-height:48px;padding:0 8px;font-size:16px;color:inherit;text-decoration:none;border-bottom:2px solid transparent;transition:border-color 200ms}.mnav a[aria-current]{border-bottom-color:currentColor;font-weight:700}[id]{scroll-margin-top:60px}}';
    document.head.append(st);src.closest('header').after(bar);
    const links=[...bar.querySelectorAll('a')],secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;links.forEach(a=>a.getAttribute('href')==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-30% 0px -60% 0px'});
    secs.forEach(s=>io.observe(s));
  }
}

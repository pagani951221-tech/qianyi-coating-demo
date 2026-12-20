// 精品感的動態：開場、標題逐行浮出、按鈕磁吸、數字滾動、照片視差、作品點開放大。
// 用法（都是選用的）：<html data-intro="店標圖">、標題加 data-lines（用 <br> 分行）、數字加 data-count、
// 照片外框加 data-par（框要 overflow:hidden）、作品區加 data-zoom-group。開了「減少動態」就全部不動。
{
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const bg=getComputedStyle(document.body).backgroundColor;
  const st=document.createElement('style');
  st.textContent=`
.lx-intro{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:${bg};clip-path:inset(0 0 0 0);transition:clip-path .95s cubic-bezier(.76,0,.24,1)}
.lx-intro.out{clip-path:inset(0 0 100% 0)}
.lx-intro img{width:min(240px,46vw);height:auto;opacity:0;transform:translateY(14px) scale(.96);animation:lx-in .9s cubic-bezier(.16,1,.3,1) .1s forwards}
.lx-intro i{position:absolute;left:50%;top:calc(50% + min(130px,24vw));width:min(220px,40vw);height:1px;translate:-50% 0;background:currentColor;opacity:.25;transform:scaleX(0);transform-origin:left;animation:lx-bar 1s cubic-bezier(.65,0,.35,1) .2s forwards}
@keyframes lx-in{to{opacity:1;transform:none}}
@keyframes lx-bar{to{transform:none}}
.lx-line{display:block;overflow:hidden;padding:0 .04em .08em;margin:0 -.04em -.08em}
.lx-line>span{display:block;transform:translateY(108%);transition:transform 1.05s cubic-bezier(.16,1,.3,1)}
.lx-on .lx-line>span{transform:none}
.btn{transition:background-color 150ms,translate .45s cubic-bezier(.16,1,.3,1)}
[data-par]{overflow:hidden}
@supports (animation-timeline:view()){[data-par]>img{animation:lx-par linear both;animation-timeline:view();animation-range:cover 0% cover 100%}}
@keyframes lx-par{from{transform:translateY(-5%) scale(1.12)}to{transform:translateY(5%) scale(1.12)}}
[data-zoom-group] img{cursor:zoom-in;clip-path:inset(2.5% round 6px);transition:clip-path .7s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)}
@media (hover:hover){[data-zoom-group] figure:hover img,[data-zoom-group] img:focus-visible{clip-path:inset(0 round 6px);transform:scale(1.015)}}
[data-zoom-group] img:focus-visible{outline:2px solid currentColor;outline-offset:4px}
.lx-lb{position:fixed;inset:0;z-index:55;display:grid;place-items:center;padding:4vh 4vw;background:rgba(20,18,16,.82);cursor:zoom-out;border:0;width:100%;height:100%}
.lx-lb img{max-width:100%;max-height:92vh;width:auto;height:auto;border-radius:6px;box-shadow:0 30px 80px -30px rgba(0,0,0,.6)}
.lx-lb span{position:absolute;right:20px;top:16px;color:#fff;font:500 15px "Noto Sans TC",sans-serif;padding:12px}
html.lx-z::view-transition-old(root),html.lx-z::view-transition-new(root){animation:none}
::view-transition-group(lx-z){animation-duration:.55s;animation-timing-function:cubic-bezier(.16,1,.3,1)}
@media (prefers-reduced-motion:reduce){[data-par]>img{animation:none!important}.lx-line>span{transform:none!important;transition:none!important}[data-zoom-group] img{clip-path:none;transition:none}}`;
  document.head.append(st);

  // 標題逐行：把 <br> 分開的每一行包起來，進畫面時一行一行從下面浮出
  const lines=[...document.querySelectorAll('[data-lines]')];
  lines.forEach(h=>{if(RM)return;h.innerHTML=h.innerHTML.split(/<br\s*\/?>/i).map((t,i)=>`<span class="lx-line"><span style="transition-delay:${i*110}ms">${t}</span></span>`).join('')});

  // 開場：同一次瀏覽只出現一次，回訪或換風格都跳過
  let ready=Promise.resolve();
  const logo=document.documentElement.dataset.intro;
  if(logo&&!RM&&!sessionStorage.getItem('lx-seen')){
    sessionStorage.setItem('lx-seen','1');
    const o=document.createElement('div');o.className='lx-intro';o.setAttribute('aria-hidden','true');
    o.innerHTML=`<img src="${logo}" alt=""><i></i>`;document.body.append(o);
    document.documentElement.style.overflow='hidden';
    ready=new Promise(r=>setTimeout(()=>{o.classList.add('out');document.documentElement.style.overflow='';setTimeout(r,250);setTimeout(()=>o.remove(),1000)},1250));
  }

  // 進畫面時：標題浮出、數字滾到目標值
  const roll=el=>{const tn=[...el.childNodes].find(n=>n.nodeType===3&&/\d/.test(n.textContent));if(!tn)return;
    const to=+tn.textContent.replace(/[^\d]/g,''),t0=performance.now(),D=900;
    const f=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);tn.textContent=Math.round(to*e).toLocaleString();if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
    ready.then(()=>{if(e.target.hasAttribute('data-lines'))e.target.classList.add('lx-on');else roll(e.target)})}),{rootMargin:'0px 0px -8% 0px'});
  lines.forEach(h=>io.observe(h));
  if(!RM)document.querySelectorAll('[data-count]').forEach(n=>io.observe(n));

  // 按鈕磁吸：滑鼠靠近時按鈕被輕輕吸過去
  if(FINE&&!RM)document.querySelectorAll('.btn').forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.22}px ${(e.clientY-r.top-r.height/2)*.35}px`});
    b.addEventListener('pointerleave',()=>{b.style.translate=''});
  });

  // 作品點開放大：照片從原本的位置放大到整個畫面
  document.querySelectorAll('[data-zoom-group] img').forEach(img=>{
    img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label',(img.alt||'作品')+'，點開放大');
    const open=()=>{
      const lb=document.createElement('button');lb.type='button';lb.className='lx-lb';lb.setAttribute('aria-label','關閉放大的照片');
      lb.innerHTML=`<img src="${img.currentSrc||img.src}" alt="${img.alt}"><span>關閉</span>`;
      const close=()=>{const go=()=>{lb.remove();img.style.viewTransitionName='lx-z';img.focus()};
        if(document.startViewTransition&&!RM){document.documentElement.classList.add('lx-z');document.startViewTransition(go).finished.then(()=>{img.style.viewTransitionName='';document.documentElement.classList.remove('lx-z')})}else go()};
      lb.addEventListener('click',close);lb.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
      const show=()=>{img.style.viewTransitionName='';lb.querySelector('img').style.viewTransitionName='lx-z';document.body.append(lb);lb.focus()};
      if(document.startViewTransition&&!RM){img.style.viewTransitionName='lx-z';document.documentElement.classList.add('lx-z');document.startViewTransition(show).finished.then(()=>document.documentElement.classList.remove('lx-z'))}else show();
    };
    img.addEventListener('click',open);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
  });
}

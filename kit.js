const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
// 捲動進度 0–1：給 .tall 裡釘住的畫面用
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))};
// 畫布：看得到才跑，捲出畫面就停；開了「減少動態」只在操作時重畫
function stage(c,{draw,size,max=1.75}){
  const x=c.getContext('2d');let w=0,h=0,raf=0,on=false,last=0;
  const paint=dt=>w&&draw(x,w,h,last/1000,dt);
  const fit=()=>{const d=Math.min(devicePixelRatio||1,max);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);size?.(w,h);paint(0)};
  const tick=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;paint(dt);raf=on?requestAnimationFrame(tick):0};
  new ResizeObserver(fit).observe(c);
  if(!RM)new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}).observe(c);
  return{redraw:()=>{if(!raf)paint(0)}}}
// 詢問內容：選項一改就重寫，按一下複製
function slip(make){let t='';const go=()=>{t=make();$('#slip').textContent=t};go();
  $('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(t);$('#ok').textContent='已複製，貼到訊息裡就可以傳。'}catch{getSelection().selectAllChildren($('#slip'));$('#ok').textContent='請按住選取的文字複製。'}});return go}
const picked=n=>$$(`[name=${n}]:checked`).map(i=>i.value);
const chips=(name,list,type='radio',on=0)=>`<div class="seg">${list.map((v,i)=>`<label><input type="${type}" name="${name}" value="${v}"${type=='radio'&&i==on?' checked':''}>${v}</label>`).join('')}</div>`;
// 說明文字只在標點後面換行：十二個字以內的短句包成一組，瀏覽器就不會把詞拆開
addEventListener('DOMContentLoaded',()=>{for(const p of $$('p,li,dd,figcaption,.d,p>span:only-child')){const t=p.textContent;if(p.children.length||p.closest('[aria-live],.slip,#slip')||t.length<13||t.length>90||!/[，。]/.test(t))continue;p.replaceChildren(...t.match(/[^，。：；]+[，。：；]?/g).flatMap(s=>s.length>12&&s.includes('、')?s.match(/[^、]+、?/g):s).map(s=>{if(s.length>12)return s;const e=document.createElement('span');e.style.display='inline-block';e.textContent=s;return e}))}});

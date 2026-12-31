// 畫面是 Blender 先算好的（原始檔 ../_src/blender），這裡只負責播放
const SM=innerWidth<=900?'-s':'',play=v=>v.play().catch(()=>{});
const clip=(src,o={})=>Object.assign(document.createElement('video'),{muted:true,playsInline:true,preload:'none',poster:src+SM+'.webp',...o,_s:src+SM+'.mp4'});
const load=v=>{if(v&&!v.src){v.src=v._s;v.preload='auto'}};
// 看得到才播，捲出畫面就停
const seen=(el,f,m='0px')=>new IntersectionObserver(([e])=>f(e.isIntersecting),{rootMargin:m}).observe(el);
const near=(el,f,m='900px')=>new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();f()}},{rootMargin:m}).observe(el);
// 裁切填滿時，畫面座標（0–1）換算成元素裡的位置：ar＝原圖寬／高，ox oy＝object-position
const cover=(el,ar,ox=.5,oy=.5)=>{const w=el.clientWidth,h=el.clientHeight,W=Math.max(w,h*ar),H=W/ar;return{W,H,x:(w-W)*ox,y:(h-H)*oy}};
// 一段一段的步驟：捲到哪一步就播哪一段，播完停在最後一格；點影片重播；減少動態時直接顯示最後一格
function steps(sec,box,L,src,{loop=[],on}={}){
  box.style.isolation='isolate'; // 影片彼此疊的順序只在框裡算，不會蓋到說明文字
  const n=L.length,V=L.map((_,i)=>{const v=clip(src(i),{loop:!!loop[i]});v.setAttribute('aria-hidden','true');box.append(v);return v});let k=-1,nr=false;
  const show=i=>{if(i==k)return;k=i;L.forEach((e,j)=>{e.classList.toggle('on',j==i);$('button',e)?.setAttribute('aria-current',j==i?'step':'false')});on?.(i);load(V[i]);load(V[i+1]);const v=V[i];V.forEach(o=>o.style.zIndex=o==v?2:o.classList.contains('on')?1:0);
    // 影片真的有畫面了才蓋上去，不會閃一下空白
    const ok=()=>{if(k!=i)return;v.classList.add('on');setTimeout(()=>{if(k==i)V.forEach(o=>{if(o!=v){o.classList.remove('on');o.pause()}})},420)};
    if(RM){const end=()=>{v.currentTime=1e3};v.readyState?end():v.addEventListener('loadedmetadata',end,{once:true});ok();return}
    v.currentTime=0;v.play().then(ok,ok)};
  const at=()=>{const r=sec.getBoundingClientRect();if(!nr&&r.top<innerHeight*2){nr=true;load(V[0]);load(V[1]);V[0].classList.add('on')} // 還沒捲到就先擺好第一格，不會一塊空白
    if(r.top<innerHeight*.55&&r.bottom>0)show(Math.min(n-1,Math.floor(prog(sec)*n)));else if(k>=0&&(r.top>innerHeight||r.bottom<0)){V[k].pause();k=-1}};
  addEventListener('scroll',at,{passive:true});addEventListener('resize',at);at();
  L.forEach((e,i)=>$('button',e)?.addEventListener('click',()=>{const y=sec.offsetTop+(sec.offsetHeight-innerHeight)*(i+.35)/n;window.lenis?lenis.scrollTo(y):scrollTo({top:y,behavior:RM?'auto':'smooth'})}));
  box.addEventListener('click',()=>{if(k>=0&&!RM){V[k].currentTime=0;play(V[k])}});return V}
// 拖的時候換成每一格都能直接跳的輕影片（src-d），放手換回原片
const scrub=(V,src)=>{const D=clip(src,{poster:''});let want=null,on=false;D.style.visibility='hidden';D.setAttribute('aria-hidden','true');V.after(D);V.parentElement.addEventListener('pointerenter',()=>load(D),{once:true});
  const show=v=>{on=v;D.style.visibility=v?'':'hidden'},go=()=>{if(want==null)return;const x=D.readyState>1?D:V;if(!x.seeking&&(x==D&&!on||Math.abs(x.currentTime-want)>.003))x.currentTime=want};
  D.addEventListener('seeked',()=>{if(want!=null)show(true);go()});V.addEventListener('seeked',()=>{if(want==null)show(false);else go()});
  return{get t(){return on?D.currentTime:V.currentTime},to(t){want=t;go()},end(){if(want!=null){V.currentTime=want;want=null}}}};

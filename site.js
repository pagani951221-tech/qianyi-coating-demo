// 首屏影片：拋光機走一趟、淋水，播完停在水珠那一格；可以再看一次
const H=clip('m/h',{preload:'auto'}),film=$('#film'),ag=$('#again');film.prepend(H);load(H);
const last=()=>H.currentTime=1e3;H.addEventListener('ended',()=>ag.hidden=false);
if(RM){H.readyState?last():H.addEventListener('loadedmetadata',last,{once:true})}else seen(film,on=>{if(on&&!H.ended)play(H);else H.pause()});
ag.addEventListener('click',()=>{ag.hidden=true;H.currentTime=0;play(H)});
// 招牌捲出去以後，上面換成小招牌
seen($('.sign'),on=>$('.bar').classList.toggle('on',!on));
// 檢查燈：影片自己來回走；滑鼠移過去或手指左右拖，燈就跟著走（影片前半段＝燈從左到右）
const D=clip('m/d',{loop:true}),view=$('#view');view.append(D);H.addEventListener('ended',()=>load(D),{once:true});near(view,()=>load(D),'200px');let hold=false,on=false,tg=0,k=0;
const A=SM?.17:0,B=SM?.66:1,seek=()=>{if(!D.seeking&&D.duration&&Math.abs(D.currentTime-tg)>.008)D.currentTime=tg};D.addEventListener('seeked',()=>hold&&seek());
const put=q=>{k=clamp(q);tg=k*(D.duration/2-.03||0);view.setAttribute('aria-valuenow',Math.round(k*100));seek()},at=e=>{const r=view.getBoundingClientRect();put((A+B*(e.clientX-r.left)/r.width-.26)/.48)};
const free=()=>{hold=false;if(on&&!RM)play(D)};seen(view,v=>{on=v;if(v&&!hold&&!RM)play(D);else D.pause()});
const take=e=>{hold=true;D.pause();at(e)};
view.addEventListener('pointerdown',e=>{view.setPointerCapture(e.pointerId);take(e)});view.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'||hold)take(e)});
for(const n of['pointerup','pointercancel'])view.addEventListener(n,e=>{if(e.pointerType!='mouse')free()});view.addEventListener('pointerleave',free);
view.addEventListener('keydown',e=>{const s={ArrowRight:.05,ArrowUp:.05,ArrowLeft:-.05,ArrowDown:-.05}[e.key];if(s){e.preventDefault();hold=true;D.pause();put(k+s)}});view.addEventListener('blur',free);
// 詢問內容
const f=$('#f'),go=slip(()=>{const s=picked('s'),m=f.m.value.trim(),t=`您好，想問報價。\n想做：${s.length?s.join('、'):'還沒決定，想先問問'}\n車型：${picked('c')[0]}${m?`（${m}）`:''}${f.p.checked?'\n我在南區，想請店家到府牽車。':''}\n請問大概多少錢、什麼時候可以進場？謝謝！`;$('#sms').href='sms:0971229518?body='+encodeURIComponent(t);return t});
f.addEventListener('input',go);f.addEventListener('submit',e=>e.preventDefault());

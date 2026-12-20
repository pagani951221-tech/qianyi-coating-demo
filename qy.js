// 估價訊息：勾服務、選車型 → 組成一段訊息 → 打電話、複製、或用簡訊傳。
// 頁面只要有 <form data-est>，裡面放 name=svc（多選）、name=car（單選）、name=model、name=pick，
// 和 [data-msg]、[data-copy]、[data-sms]。店家沒有公開價格，所以這裡不算錢。
{
  const TEL='0971229518';
  document.querySelectorAll('form[data-est]').forEach(f=>{
    const out=f.querySelector('[data-msg]'),sms=f.querySelector('[data-sms]'),cp=f.querySelector('[data-copy]');
    const msg=()=>{
      const svc=[...f.querySelectorAll('[name=svc]:checked')].map(x=>x.value);
      const car=(f.querySelector('[name=car]:checked')||{}).value;
      const model=(f.querySelector('[name=model]')||{}).value?.trim();
      const pick=f.querySelector('[name=pick]')?.checked;
      return ['您好，我想詢問千逸汽車美容的報價。',
        '想做：'+(svc.length?svc.join('、'):'（還沒選）'),
        '車型：'+(car||'（還沒選）')+(model?`，${model}`:''),
        pick?'想請店家到府牽車（我在南區）':'',
        '方便的時間：'].filter(Boolean).join('\n');
    };
    const upd=()=>{const t=msg();out.textContent=t;if(sms)sms.href=`sms:${TEL}?&body=${encodeURIComponent(t)}`};
    f.addEventListener('input',upd);f.addEventListener('change',upd);
    f.addEventListener('submit',e=>e.preventDefault());
    cp&&cp.addEventListener('click',()=>{
      const t=msg(),done=()=>{const o=cp.textContent;cp.textContent='已複製，可以貼到簡訊';setTimeout(()=>cp.textContent=o,1800)};
      if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(t).then(done,()=>fallback(t,done));else fallback(t,done);
    });
    upd();
  });
  function fallback(t,done){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{document.execCommand('copy');done()}catch(e){}a.remove()}
}

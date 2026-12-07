(() => {
  const mobile=matchMedia('(max-width:600px)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const vp=document.querySelector('meta[name="viewport"]');
  const original=vp.content;
  function syncViewport(){
    const next=mobile.matches ? original+',maximum-scale=1,user-scalable=no' : original;
    if(vp.content!==next)vp.content=next;
  }
  syncViewport();
  mobile.addEventListener('change',syncViewport);
  const runs=new WeakMap();
  function replaceMotion(node,frames,opts){
    const old=runs.get(node);
    old?.cancel();
    const a=node.animate(frames,opts);
    runs.set(node,a);
    a.finished.catch(()=>{}).then(()=>{if(runs.get(node)===a)runs.delete(node)});
  }
  const soft='cubic-bezier(.2,.72,.25,1)';
  const micro=['.j-compare-reading','.j-bh-detail','.j-photo-caption'];
  const bridges=new WeakMap();
  const selectors=[...micro,'.jc-proposal','.j-photo-slide'].join(',');
  function start(){
    const app=document.getElementById('jorlan-veiculos-app');
    if(!app)return;
    const observer=new MutationObserver(records=>{
      const changed=new Set();
      const photos=new Map();
      let review;
      for(const r of records){
        const target=r.target.nodeType===1?r.target:r.target.parentElement;
        const node=target?.closest(selectors);
        if(!node)continue;
        if(node.matches('.j-photo-slide')){
          if(r.type==='attributes' && r.attributeName==='data-active'){
            const screen=node.parentElement;
            if(!photos.has(screen))photos.set(screen,[]);
            if(node.dataset.active==='false')photos.get(screen).push(node);
          }
        } else if(node.matches(micro.join(',')))changed.add(node);
        else if(r.type==='attributes' && r.attributeName==='data-review')review=node;
      }
      if(!mobile.matches||reduce.matches)return;
      for(const node of changed){
        if(!node.getClientRects().length)continue;
        replaceMotion(node,[{opacity:.82,translate:'0 3px'},{opacity:1,translate:'none'}],{duration:185,easing:soft});
      }
      for(const [screen,outgoing] of photos){
        const active=screen.querySelector('.j-photo-slide[data-active=true]');
        const previous=outgoing.at(-1);
        if(!active||!previous)continue;
        const pending=bridges.get(screen);
        if(pending){clearTimeout(pending.timer);pending.previous.removeAttribute('data-motion-previous');}
        previous.setAttribute('data-motion-previous','');
        const timer=setTimeout(()=>{previous.removeAttribute('data-motion-previous');bridges.delete(screen)},310);
        bridges.set(screen,{timer,previous});
      }
      if(review){
        const body=review.querySelector('.jc-review,.jc-form');
        if(body)replaceMotion(body,[{opacity:.78,translate:'0 5px'},{opacity:1,translate:'none'}],{duration:205,easing:soft});
      }
    });
    observer.observe(app,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-active','data-review']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

(() => {
  const app=document.querySelector('#jorlan-veiculos-app');
  if (!app || !window.IntersectionObserver) return;
  // Scope only the continuous decorative animations, never menu/form transitions.
  const targets=new Map();
  function sync(el,visible){el.toggleAttribute('data-j-motion-off',!visible||document.hidden);}
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
    targets.set(e.target,e.isIntersecting);sync(e.target,e.isIntersecting);
  }));
  const selector='#inicio,#quem-ja-comprou,#lojas,.j-offer-tag';
  function visit(node, fn) {
    if (node.nodeType!==1) return;
    if (node.matches(selector)) fn(node);
    node.querySelectorAll(selector).forEach(fn);
  }
  function watch(el) {
    if(targets.has(el))return;
    targets.set(el,false);sync(el,false);observer.observe(el);
  }
  const inserted=new MutationObserver(records=>{
    for (const record of records) {
      record.removedNodes.forEach(node=>visit(node,el=>{
        if(!el.isConnected){observer.unobserve(el);targets.delete(el);}
      }));
      record.addedNodes.forEach(node=>visit(node,el=>{if(el.isConnected)watch(el);}));
    }
  });
  inserted.observe(app,{childList:true,subtree:true});
  visit(app,watch);
  document.addEventListener('visibilitychange',()=>targets.forEach((visible,el)=>sync(el,visible)));
})();

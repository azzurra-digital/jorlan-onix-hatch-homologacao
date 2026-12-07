// As miniaturas usam translação lateral no compositor. Todas mantêm a linha do chão.


export function revealVehicles(list, signal) {
  if (signal.aborted || !list.animate) return;
  const frames=[16,0].map(x=>({transform:'translate3d('+x+'px,0,0)'}));
  list.dataset.motion='three';
  const motion=[...list.querySelectorAll('.j-picker-thumb img')].map((img,i)=>
    img.animate(frames,{duration:470, delay:Math.min(i,5)*16, easing:'cubic-bezier(.22,.66,.28,1)', fill:'backwards'})
  );
  signal.addEventListener('abort',()=>motion.forEach(animation=>animation.cancel()),{once:true});
}

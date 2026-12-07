// As miniaturas usam translação lateral no compositor. Todas mantêm a linha do chão.
import { Matrix4 } from './vendor/three.core.min.js';

export function revealVehicles(list, signal) {
  if (signal.aborted || !list.animate) return;
  const matrix=new Matrix4();
  const frames=[16, 0].map(x=>({
    transform:'matrix3d('+matrix.makeTranslation(x,0,0).elements.join(',')+')'
  }));
  list.dataset.motion='three';
  const motion=[...list.querySelectorAll('.j-picker-thumb img')].map((img,i)=>
    img.animate(frames,{duration:470, delay:Math.min(i,5)*16, easing:'cubic-bezier(.22,.66,.28,1)', fill:'backwards'})
  );
  signal.addEventListener('abort',()=>motion.forEach(animation=>animation.cancel()),{once:true});
}

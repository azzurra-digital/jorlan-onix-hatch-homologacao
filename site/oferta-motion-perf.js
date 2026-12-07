// The original photograph moves as one piece. Only the wheel overlays rotate.
async function prepareOfferVehicle(card) {
  const photo=card.querySelector('.j-offer-car > img');
  await photo.decode();
  const element=document.createElement('div');
  element.className='j-motion-car';
  const wheels=await Promise.all([['roda-dianteira.webp','j-front'],['roda-traseira.webp','j-rear']].map(async ([file,position])=>{
    const img=new Image();
    img.alt='';img.className='j-motion-wheel '+position;img.src=new URL(file,photo.currentSrc||photo.src).href;
    await img.decode();return img;
  }));
  element.append(...wheels);
  return {element,photo,wheels};
}
const clamp = n => Math.max(0, Math.min(1, n));
const ease = t => 1 - (1 - t) ** 3;
const money = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
function reais(text) {
  const match = /^R\$\s*([\d.]+)$/.exec(text.trim());
  return match ? Number(match[1].replaceAll('.', '')) : NaN;
}

// The screen reader keeps the registered price throughout. Only this visual layer rolls.
function mountCounter(amount, previous, target) {
  const counter = document.createElement('span');
  counter.className = 'j-price-counter';
  counter.setAttribute('aria-hidden', 'true');
  const prefix = document.createElement('span');
  prefix.textContent = 'R$ ';
  counter.append(prefix);
  const slots = [];
  const length = money.format(previous).length;
  for (let i = 0; i < length; i++) {
    const cell = document.createElement('span');
    cell.className = 'j-digit-window';
    counter.append(cell);
    slots.push(cell);
  }
  amount.after(counter);
  let last;
  function draw(value) {
    if (value === last) return;
    const chars = money.format(value).padStart(length);
    slots.forEach((cell, i) => {
      const next = chars[i], old = cell.dataset.digit;
      if (next === old) return;
      cell.dataset.digit = next;
      cell.hidden = next === ' ';
      const strip = document.createElement('span');
      if (old && /\d/.test(old) && /\d/.test(next)) {
        strip.className = 'j-digit-roll';
        const outgoing = document.createElement('span');
        outgoing.textContent = old;
        strip.append(outgoing);
      }
      const incoming = document.createElement('span');
      incoming.textContent = next;
      strip.append(incoming);
      cell.replaceChildren(strip);
    });
    last = value;
    counter.dataset.value = String(value);
  }
  draw(previous);
  const badge = amount.closest('.j-offer-prices').querySelector('.j-mobile-campaign');
  const box = amount.parentElement.getBoundingClientRect();
  const boundary = badge?.offsetWidth ? badge.getBoundingClientRect().left - 5 : amount.closest('.j-offer-prices').getBoundingClientRect().right;
  counter.style.setProperty('--number-scale',Math.min(1,Math.max(1,boundary-box.left)/Math.max(1,counter.offsetWidth)));
  return {counter,draw,finish(){counter.remove();}};
}

function enter(card,vehicle,signal) {
  const stage=card.querySelector('.j-offer-car');
  const full=card.querySelector('.j-offer-prices del');
  const sale=card.querySelector('.j-offer-amount');
  const from=full ? reais(full.textContent) : NaN, to=sale ? reais(sale.textContent) : NaN;
  const discounted=Number.isFinite(from) && Number.isFinite(to) && from>to && !!card.querySelector('.j-offer-saving');
  const distance=card.getBoundingClientRect().right-stage.getBoundingClientRect().left+4;
  const radius=Math.max(1,stage.clientWidth*139/1942);
  const mobile=matchMedia("(max-width:600px)").matches;
  const driveMs=mobile?820:880;
  const total=discounted?(mobile?2100:2250):driveMs;
  const animations=[];
  let counter,frame;
  const animate=(node,keys,opts)=>animations.push(node.animate(keys,opts));
  stage.querySelector('.j-offer-car-layers').append(vehicle.element);

  card.dataset.offerEntrance='driving';
  if(discounted) {
    const box=full.getBoundingClientRect(),saleBox=sale.getBoundingClientRect();
    const scale=Math.min(1.9,parseFloat(getComputedStyle(sale).fontSize)/parseFloat(getComputedStyle(full).fontSize));
    const large='translateY('+Math.max(0,saleBox.top-box.top)+'px) scale('+scale+')';
    card.dataset.priceRunning='true';
    counter=mountCounter(sale,from,to);
    animate(full,[{transform:large,offset:0},{transform:large,offset:.27},{transform:'none',offset:.48},{transform:'none'}],{duration:total,easing:'linear',fill:'both'});
    animate(counter.counter,[{opacity:0,offset:0},{opacity:0,offset:.43},{opacity:1,offset:.52},{opacity:1}],{duration:total,fill:'both'});
  }
  function finish() {
    cancelAnimationFrame(frame);
    animations.forEach(a=>a.cancel());counter?.finish();vehicle.element.remove();vehicle.photo.style.removeProperty('transform');
    delete card.dataset.offerEntrance;delete card.dataset.priceRunning;card.style.removeProperty('--stroke');
    signal.removeEventListener('abort',finish);
  }
  signal.addEventListener('abort',finish,{once:true});
  const start=performance.now();
  function tick(now) {
    const ms=Math.max(0,now-start),t=clamp(ms/driveMs),x=distance*(1-t*t*(3-2*t));
    const translate='translate3d('+x+'px,0,0)';
    vehicle.photo.style.transform=translate;
    vehicle.element.style.transform=translate;
    for(const wheel of vehicle.wheels)wheel.style.transform='rotate('+(x/radius)+'rad)';
    if(counter) {
      const stroke=clamp((ms-190)/330);
      card.style.setProperty('--stroke',String(stroke*stroke*(3-2*stroke)));
      const steps=mobile?16:17;
      const n=Math.floor(clamp((ms-(mobile?890:955))/(mobile?1100:1180))*steps);
      counter.draw(Math.round(from-(from-to)*ease(n/steps)));
    }
    if(ms>=total)finish();else frame=requestAnimationFrame(tick);
  }
  tick(start);
}

export function observeOfferCards(region) {
  const cards=[...region.querySelectorAll('.j-offer-sample')];
  const seen=new Set(),visible=new Set(),requests=new Map(),prepared=new Map();
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let alive=true;
  function stop(card) {requests.get(card)?.abort();requests.delete(card);}
  function prepare(card) {
    if(!prepared.has(card))prepared.set(card,prepareOfferVehicle(card).catch(()=>null));
    return prepared.get(card);
  }
  function mark(card) {
    if(document.hidden || quiet.matches || seen.has(card))return;
    card.dataset.motionPending='true';
    prepare(card).then(vehicle=>{if(!vehicle)delete card.dataset.motionPending;});
  }
  function start(card) {
    if(!alive||document.hidden||quiet.matches||document.querySelector('dialog[open]')||seen.has(card)||requests.has(card))return;
    const request=new AbortController();requests.set(card,request);
    // Restore the registered price even if an image cannot be decoded promptly.
    const timeout=setTimeout(()=>{
      if(!seen.has(card)){seen.add(card);delete card.dataset.motionPending;stop(card);}
    },650);
    request.signal.addEventListener('abort',()=>clearTimeout(timeout),{once:true});
    prepare(card).then(vehicle=>{
      clearTimeout(timeout);
      if(!alive||request.signal.aborted||!visible.has(card)||!card.isConnected)return;
      if(document.querySelector('dialog[open]')){stop(card);return;}
      seen.add(card);delete card.dataset.motionPending;
      if(vehicle)enter(card,vehicle,request.signal);
    }).catch(()=>{delete card.dataset.motionPending;stop(card);});
  }
  const preload=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting && !document.hidden){mark(e.target);preload.unobserve(e.target);}
  },{rootMargin:'480px 0px'});
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      const card=e.target;
      if(e.isIntersecting && e.intersectionRatio>=.18){visible.add(card);start(card);}
      else {visible.delete(card);stop(card);}
    }
  },{rootMargin:'-72px 0px -16px',threshold:[0,.18]});
  for(const card of cards){preload.observe(card);observer.observe(card);}
  function sync(){
    if(document.hidden||quiet.matches){for(const c of requests.keys())stop(c);for(const c of cards)delete c.dataset.motionPending;}
    else {for(const card of cards)preload.observe(card);visible.forEach(start);}
  }
  document.addEventListener('visibilitychange',sync);document.addEventListener('close',sync,true);quiet.addEventListener('change',sync);
  return ()=>{alive=false;preload.disconnect();observer.disconnect();for(const card of requests.keys())stop(card);for(const card of cards)delete card.dataset.motionPending;quiet.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);document.removeEventListener('close',sync,true);};
}

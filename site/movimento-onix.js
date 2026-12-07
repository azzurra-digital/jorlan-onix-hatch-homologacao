// A arte foi registrada em uma prancheta de 1942 × 809, com raio de roda de 139 px.
import { Group, MathUtils } from './vendor/three.core.min.js';

export function assembleOnixCar(index, images) {
  const element = document.createElement('div');
  element.className = 'j-motion-car';
  const parts = images.map((source,i) => {
    const img = source.cloneNode();
    img.alt = '';
    img.className = ['j-motion-shadow','j-motion-wheel j-front','j-motion-wheel j-rear','j-motion-body'][i];
    element.append(img);
    return img;
  });
  const root = new Group(), body = new Group(), wheels = [new Group(),new Group()];
  root.add(body,...wheels);
  return {index,element,root,body,wheels,parts};
}

export function pose(car,x,y,travel,radius,dip=0) {
  car.root.position.set(x,y,0);
  car.body.position.y = dip;
  car.body.rotation.z = MathUtils.degToRad(-dip*.075);
  car.element.style.transform = 'translate3d('+car.root.position.x+'px,'+car.root.position.y+'px,0)';
  car.parts[3].style.transform = 'translateY('+car.body.position.y+'px) rotate('+car.body.rotation.z+'rad)';
  for (const [i,wheel] of car.wheels.entries()) {
    wheel.rotation.z = car.startAngle - travel/radius;
    car.parts[i+1].style.transform = 'rotate('+(-wheel.rotation.z)+'rad)';
  }
}

export function suspensionDip(radius, progress) {
  return radius*.19*Math.sin(progress*Math.PI*2)*Math.exp(-3.6*progress)*(1-progress);
}

export function createOnixMotion(host, profile, onPark, onError, onLead) {
  const {colors, onixMotion: base} = profile;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = host.closest('.j-scene').querySelector('.j-copy');
  const cache = new Map();
  let active = null, target = 0, running = false, destroyed = false, visible = false, cancelFrame = null;

  function image(url) {
    if (!cache.has(url)) {
      const img = new Image();
      img.src = url;
      cache.set(url, img.decode().then(() => img).catch(error => {
        cache.delete(url);
        throw error;
      }));
    }
    return cache.get(url);
  }
  async function build(index) {
    const files = [colors[index].gear,base+'roda-dianteira.webp',base+'roda-traseira.webp',colors[index].body];
    const images = await Promise.all(files.map(image));
    return assembleOnixCar(index, images);
  }
  function transition(previous, incoming) {
    host.append(incoming.element);
    host.parentElement.dataset.layers = 'on';
    if(previous) previous.startAngle = previous.wheels[0].rotation.z;
    const rect = host.getBoundingClientRect(), radius = Math.max(1,rect.width*139/1942);
    const from = Math.max(64, innerWidth-rect.left+28);
    // O giro acompanha o percurso e termina na posição fotografada, com a luz do aro no lugar.
    incoming.startAngle = -from/radius;
    const to = -(rect.right+28);
    const mobilePreview = profile.widePreview && matchMedia('(max-width:770px)').matches;
    const cta = !profile.widePreview && innerWidth<=770 && copy.querySelector('.j-actions').getBoundingClientRect();
    const lift = cta ? Math.max(0,rect.top+rect.height*.60-(cta.top+cta.height*.45)) : 0;
    const slowMobile = profile.widePreview && matchMedia('(max-width:600px)').matches;
    const brisk = Boolean(profile.heroColorCopy);
    const exitTime = brisk ? (slowMobile ? .90 : .55) : (slowMobile ? 1.48 : .86);
    const delay = previous ? (brisk ? (slowMobile ? .30 : .21) : (slowMobile ? .52 : .49)) : 0;
    const enterTime = brisk ? (slowMobile ? 1.24 : .88) : (slowMobile ? 1.91 : 1.08), settleTime = .04;
    const fadeCopy = previous && !mobilePreview && !profile.heroColorCopy;
    const fadeOut = fadeCopy ? .26 : 0, fadeIn = fadeCopy ? .34 : 0;
    const parkedAt = fadeOut+delay+enterTime+settleTime;
    const duration = parkedAt+fadeIn;
    const skip = quiet.matches || document.hidden || !visible;
    let frame = 0, leadSwitched = false, leadFading = false;
    const rotateLead = Boolean(previous && profile.heroColorCopy && onLead);
    const hero = host.closest('#inicio');
    function revealLead() {
      if(!rotateLead || leadSwitched) return;
      leadSwitched = true;
      onLead(incoming.index,false);
    }
    return new Promise(resolve => {
      const finish = () => {
        cancelAnimationFrame(frame);
        cancelFrame = null;
        previous?.element.remove();
        revealLead();
        pose(incoming,0,0,-from,radius,0);
        copy.style.removeProperty('opacity');
        if(rotateLead) hero?.removeAttribute('data-car-passing');
        host.dataset.phase='parado';
        resolve();
      };
      cancelFrame = finish;
      if(skip) {finish();return;}
      if(rotateLead) {
        hero?.setAttribute('data-car-passing','');
        if(!slowMobile){onLead(previous.index,true);leadFading=true;}
      }
      const start = performance.now();
      function draw(now) {
        const elapsed = Math.max(0,(now-start)/1000);
        if (elapsed>=duration || quiet.matches || document.hidden || !visible) {finish();return;}
        const t = Math.max(0,elapsed-fadeOut);
        if (previous) {
          if (fadeCopy) {
            const opacity = elapsed<fadeOut ? 1-MathUtils.smoothstep(elapsed,0,fadeOut)
              : MathUtils.smoothstep(elapsed,parkedAt,duration);
            copy.style.opacity=String(opacity);
          }
          const u = Math.min(1,t/exitTime);
          const exitX = v=>to*(v*v*(1.6-.6*v));
          const x = exitX(u);
          if(rotateLead && slowMobile && !leadFading && rect.right+exitX(Math.min(1,(t+.105)/exitTime))<=0) {
            leadFading=true;
            onLead(previous.index,true);
          }
          const y = -lift*MathUtils.smoothstep(u,0,.58);
          pose(previous,x,y,x,radius);
          if(rect.right+x<=0) revealLead();
        }
        const u = MathUtils.clamp((t-delay)/enterTime,0,1);
        const x = from*Math.pow(1-u,slowMobile ? 1.58 : 2.08);
        // A carroceria mergulha enquanto ainda está freando e já nivela antes de parar.
        const compress = MathUtils.smoothstep(u,.48,.80);
        const release = 1-MathUtils.smoothstep(u,.80,1);
        const dip = radius * .115 * compress * release;
        pose(incoming,x,0,x-from,radius,dip);
        host.dataset.phase = elapsed<fadeOut?'ocultando-texto':elapsed>=parkedAt?'mostrando-texto':t<delay?'saida':u<1?'entrada':'suspensao';
        frame=requestAnimationFrame(draw);
      }
      draw(start);
    });
  }
  async function process() {
    if(running || destroyed || !visible || document.hidden) return;
    running=true;
    try {
      while(!destroyed && visible && !document.hidden && active?.index!==target) {
        const index=target;
        let next;
        try { next=await build(index); }
        catch {
          if(!destroyed && index===target) {
            target=active?.index ?? 0;
            onError(target);
            break;
          }
          continue;
        }
        if(destroyed || index!==target || !visible || document.hidden) continue;
        if (!active) {
          // The initial poster is already parked. Swap it for decoded layers in place.
          // Animate only later changes, when there is a previous car to drive out.
          next.startAngle = 0;
          pose(next,0,0,0,1,0);
          host.append(next.element);
          host.dataset.phase = 'parado';
          host.parentElement.dataset.layers = 'on';
          onLead?.(index,false);
        } else {
          await transition(active,next);
        }
        if(destroyed) break;
        active=next;
        onPark(index);
      }
    } finally { running=false; }
  }
  function finishForPreference() {if(quiet.matches || document.hidden)cancelFrame?.(); if(!document.hidden)process();}
  quiet.addEventListener('change',finishForPreference);
  document.addEventListener('visibilitychange',finishForPreference);
  return {
    select(index) { target=index;process(); },
    setVisible(value) { visible=value; if(visible)process(); else cancelFrame?.(); },
    dispose() {
      destroyed=true;cancelFrame?.();host.replaceChildren();delete host.parentElement.dataset.layers;
      quiet.removeEventListener('change',finishForPreference);
      document.removeEventListener('visibilitychange',finishForPreference);
    }
  };
}

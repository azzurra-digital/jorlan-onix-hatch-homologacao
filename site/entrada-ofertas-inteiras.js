import { AnimationClip, AnimationMixer, LoopOnce, MathUtils, NumberKeyframeTrack, Object3D } from './vendor/three.core.min.js';
import { assembleOnixCar, pose, suspensionDip } from './movimento-onix.js';

const duration = 6.36;
const phases = {
  drive: [0, 0.80], settle: [0.70, 1.04], info: [0.56, 1.32],
  full: [0.86, 1.46], strike: [1.74, 2.43], lift: [2.56, 3.42],
  sale: [3.34, 3.96], count: [3.98, duration]
};
const quickDuration = 1.10;
const quickPhases = {
  drive: [0, .84], settle: [.67, 1.08], info: [0, .24]
};
const hoverExitMs = 1450;
const hoverEntryMs = 1620;

// Acelera no início e mantém a velocidade ao atravessar a borda do card.
function rollingDistance(t) {
  const ramp = 0.4;
  const distance = t < ramp ? t * t / (2 * ramp) : t - ramp / 2;
  return distance / (1 - ramp / 2);
}
const clip = new AnimationClip('Entrada das ofertas', duration, Object.entries(phases).map(
  ([name, times]) => new NumberKeyframeTrack('.userData[' + name + ']', times, [0, 1])
));

const quickClip = new AnimationClip('Entrada mobile das ofertas', quickDuration, Object.entries(quickPhases).map(
  ([name,times]) => new NumberKeyframeTrack('.userData['+name+']', times, [0,1])
));

function reais(text) {
  const value = text.replace(/^R\$\s*/, '').trim();
  if (!/^\d+(?:\.\d{3})*(?:,\d{2})?$/.test(value)) return NaN;
  return Number(value.replace(/\./g, '').replace(',', '.'));
}

async function loadLayer(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

const offerLayers = new Map();
async function buildOfferVehicle(stage) {
  const color = stage.dataset.profile;
  const source = stage.querySelector('img').src;
  const files = [color+'-rodagem.webp', 'roda-dianteira.webp', 'roda-traseira.webp', color+'-carroceria.webp'];
  const images = await Promise.all(files.map(file => {
    const url = new URL(file, source).href;
    if (!offerLayers.has(url)) {
      offerLayers.set(url, loadLayer(url).catch(error => {
        offerLayers.delete(url);
        throw error;
      }));
    }
    return offerLayers.get(url);
  }));
  return assembleOnixCar(0, images);
}

export async function playOfferHover(card, signal) {
  if (signal.aborted) return;
  const stage = card.querySelector('.j-offer-car');
  const photo = stage.querySelector(':scope > img');
  if (!photo || !photo.complete || !photo.naturalWidth || card.matches('[data-intro],[data-offer-entrance]') || card.querySelector('dialog[open]')) return;
  // Move only the complete photo, leaving space on both sides at every frame.
  const motion=photo.animate([
    {transform:'translateX(0%)'},
    {transform:'translateX(-1.5%) scale(.96)',offset:.42},
    {transform:'translateX(1.5%) scale(.96)',offset:.72},
    {transform:'translateX(0%)'}
  ],{duration:hoverExitMs+hoverEntryMs,easing:'cubic-bezier(.22,.66,.28,1)'});
  card.dataset.offerHover='photo';
  function clean(){delete card.dataset.offerHover;signal.removeEventListener('abort',abort);}
  function abort(){motion.cancel();clean();}
  motion.addEventListener('finish',()=>{clean();if(card.matches(':hover'))card.dataset.offerHover='shine';},{once:true});
  signal.addEventListener('abort',abort,{once:true});
}

export function prepareOfferVehicle(card) {
  return card.closest('.j-gallery') ? Promise.resolve(null) : buildOfferVehicle(card.querySelector('.j-offer-car'));
}

export function playOfferEntrance(card, signal, vehicle) {
  if (signal.aborted) return;
  const stage = card.querySelector('.j-offer-car');
  const full = card.querySelector('.j-offer-prices del');
  const sale = card.querySelector('.j-offer-amount');
  const finalText = sale?.textContent ?? '';
  const digits = finalText.includes(',') ? 2 : 0;
  const from = reais(full?.textContent ?? ''), to = reais(finalText);
  const money = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL',minimumFractionDigits:digits,maximumFractionDigits:digits});
  const clock = new Object3D();
  for (const name of Object.keys(phases)) clock.userData[name] = 0;
  const mixer = new AnimationMixer(clock);
  const quick = Boolean(card.closest('.j-gallery')) && matchMedia('(max-width:600px)').matches;
  const total = quick ? quickDuration : duration;
  const action = mixer.clipAction(quick ? quickClip : clip);
  action.setLoop(LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
  let frame;
  let startX, radius, priceZoom, priceOffset;
  function measure() {
    startX = card.getBoundingClientRect().right - stage.getBoundingClientRect().left + 2;
    radius = Math.max(1, stage.clientWidth * 139 / 1942);
    if (vehicle) vehicle.startAngle = -startX / radius;
    if (full && sale) {
      const large = sale.parentElement;
      priceZoom = parseFloat(getComputedStyle(large).fontSize) / parseFloat(getComputedStyle(full).fontSize);
      priceOffset = large.offsetTop - full.offsetTop;
    }
  }
  if (vehicle) stage.querySelector('.j-offer-car-layers').append(vehicle.element);
  const resize = new ResizeObserver(measure);
  resize.observe(card);
  measure();
  card.dataset.intro = 'playing';

  function finish() {
    cancelAnimationFrame(frame);
    resize.disconnect();
    signal.removeEventListener('abort', finish);
    mixer.stopAllAction();
    mixer.uncacheRoot(clock);
    vehicle?.element.remove();
    full?.style.removeProperty('transform');
    if (sale) sale.textContent = finalText;
    delete card.dataset.intro;
    for (const k of ['info','full','strike','lift','sale','visibility']) card.style.removeProperty('--intro-'+k);
  }
  signal.addEventListener('abort', finish, {once:true});
  const start = performance.now();
  let previous = 0;
  function draw(now) {
    // O timestamp do primeiro quadro pode preceder performance.now() no mesmo ciclo de pintura.
    const seconds = MathUtils.clamp((now-start)/1000, previous, total);
    mixer.update(seconds-previous);
    previous = seconds;
    const p = clock.userData;
    if (p.info > 0 && card.style.getPropertyValue('--intro-visibility') !== 'visible') {
      card.dispatchEvent(new Event('offer-benefits-visible'));
    }
    const lift = MathUtils.smootherstep(p.lift, 0, 1);
    for (const k of ['info','full','strike','sale']) card.style.setProperty('--intro-'+k, p[k]);
    card.style.setProperty('--intro-lift', lift);
    card.style.setProperty('--intro-visibility', p.info > 0 ? 'visible' : 'hidden');
    const x = startX * rollingDistance(1 - p.drive);
    if (vehicle) pose(vehicle, x, 0, x-startX, radius, suspensionDip(radius, p.settle));
    if (!quick && full && sale) full.style.transform = 'translateY('+priceOffset*(1-lift)+'px) scale('+MathUtils.lerp(priceZoom,1,lift)+')';
    if (!quick && Number.isFinite(from) && Number.isFinite(to)) {
      const formatted = money.format(MathUtils.lerp(from, to, 1-(1-p.count)**1.65));
      if (formatted !== sale.textContent) sale.textContent = formatted;
    }
    if (seconds < total) frame = requestAnimationFrame(draw);
    else finish();
  }
  draw(start);
}

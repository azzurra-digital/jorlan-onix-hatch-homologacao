// The SVG, Three.js ground plane and door sensors all use the same atlas coordinates.
export const elevation=Math.PI*.215;
export const groundDepth=Math.sin(elevation);
export const unit=7.95;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const format=p=>p.x.toFixed(2)+' '+p.y.toFixed(2);

function portal(kind,point,yaw,index) {
  const angle=yaw*Math.PI/180;
  return {...point,kind,index,angle,nx:Math.sin(angle),ny:Math.cos(angle)*groundDepth};
}
export function atDoor(node,metres) {
  return {x:node.x+node.nx*metres*unit,y:node.y+node.ny*metres*unit};
}
// Render and sample the same rounded centreline. Forks are endpoints, so curves
// on neighbouring pieces meet at precisely the same atlas coordinate.
function street(vertices) {
  const points=[vertices[0]],lengths=[0];
  let d='M'+format(vertices[0]);
  function append(p) {
    const step=distance(p,points.at(-1));
    if(step>.001){points.push(p);lengths.push(lengths.at(-1)+step);}
  }
  for(let i=1;i<vertices.length-1;i++){
    const a=vertices[i-1],p=vertices[i],b=vertices[i+1];
    const radius=i===1||i===vertices.length-2?4.5:2;
    const before=mix(p,a,Math.min(.42,radius/(distance(p,a)||1)));
    const after=mix(p,b,Math.min(.42,radius/(distance(p,b)||1)));
    d+='L'+format(before)+'Q'+format(p)+' '+format(after);
    append(before);
    for(let j=1;j<=5;j++){const t=j/5;append(mix(mix(before,p,t),mix(p,after,t),t));}
  }
  append(vertices.at(-1));d+='L'+format(vertices.at(-1));
  const length=lengths.at(-1);
  function pointAt(m) {
    if(m<=0)return points[0];if(m>=length)return points.at(-1);
    let lo=0,hi=lengths.length-1;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(lengths[mid]<m)lo=mid;else hi=mid;}
    return mix(points[lo],points[hi],(m-lengths[lo])/(lengths[hi]-lengths[lo]));
  }
  return {d,length,pointAt};
}
const reverse=part=>({length:part.length,pointAt:m=>part.pointAt(part.length-m)});
function trip(from,to,roads) {
  const entrance=street([atDoor(from,-3.25),from]),garage=street([to,atDoor(to,-3.25)]);
  const parts=[entrance,...roads,garage],length=parts.reduce((sum,p)=>sum+p.length,0);
  function pointAt(m) {
    for(const part of parts){
      if(m<=part.length)return part.pointAt(m);
      m-=part.length;
    }
    return garage.pointAt(garage.length);
  }
  return {length,pointAt,from,to,fromSill:entrance.length,toSill:length-garage.length};
}

export function createNeighborhood(routes,locations,connections=[]) {
  const stores=locations.map((p,i)=>portal('store',p,[44,-48,-48][i],i));
  const homes=[],branches=[],extent=[];
  const atlasPoints=coords=>coords.map(([x,y])=>({x,y}));
  for(const [i,entry] of routes.entries()){
    const lane=atlasPoints(entry.points),store=stores[i],home=portal(entry.home,lane.at(-1),[-42,48,48][i],3+i);
    Object.assign(home,atDoor(home,-4.8));homes.push(home);
    const link=connections.find(c=>c.store===entry.store);
    const junction=link?.junction??Math.floor(lane.length/2);
    const arm=link?atlasPoints(link.points):[];
    extent.push(...lane,...arm);
    branches.push({
      fromStore:street([store,atDoor(store,2.45),atDoor(store,3.65),...lane.slice(0,junction+1)]),
      toHome:street([...lane.slice(junction),atDoor(home,3.65),atDoor(home,2.45),home]),
      toHub:arm.length?street(arm):null
    });
  }
  function delivery(i,j) {
    const a=branches[i],b=branches[j],parts=[a.fromStore];
    if(i!==j)parts.push(a.toHub,reverse(b.toHub));
    parts.push(b.toHome);return trip(stores[i],homes[j],parts);
  }
  const network=branches.every(b=>b.toHub);
  const outbound=branches.map((b,i)=>delivery(i,i));
  const transfers=branches.map((b,i)=>network?delivery(i,(i+1)%branches.length):outbound[i]);
  const loops=network?[1,-1].map(step=>stores.map((_,i)=>{
    const from=(i*step+stores.length)%stores.length,j=(from+step+stores.length)%stores.length;
    return trip(stores[from],stores[j],[branches[from].fromStore,branches[from].toHub,
      reverse(branches[j].toHub),reverse(branches[j].fromStore)]);
  })):[];
  const nodes=[...stores,...homes];extent.push(...nodes);
  const xs=extent.map(p=>p.x),ys=extent.map(p=>p.y);
  const x=Math.floor(Math.min(...xs))-98,y=Math.floor(Math.min(...ys))-105;
  const ink=branches.flatMap(b=>[b.fromStore,b.toHome,b.toHub].filter(Boolean));
  return {nodes,outbound,transfers,loops,fleetSize:outbound.length+3*loops.length,d:ink.map(r=>r.d).join(' '),
    bounds:{x,y,width:Math.ceil(Math.max(...xs))-x+98,height:Math.ceil(Math.max(...ys))-y+80}};
}

function shuffle(values) {
  const result=values.slice();
  for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
function colorDeck(colors) {
  let bag=[],recent=[];
  return ()=>{
    if(!bag.length)bag=shuffle(colors);
    const n=bag.findIndex(c=>!recent.includes(c));
    const color=bag.splice(n<0?0:n,1)[0]; recent=[color,...recent].slice(0,Math.min(2,colors.length-1));
    return color;
  };
}
const reais=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:0,maximumFractionDigits:2});
const money=cents=>Number.isSafeInteger(cents) && cents>0 ? reais.format(cents/100) : '';
function phrasePicker(copy,model,offers) {
  let recent=[],turn=0;
  return ()=>{
    const active=offers.filter(o=>!o.expired && Number.isFinite(o.endsAt) && o.endsAt>Date.now());
    const fill=(s,fields)=>typeof s==='string' && !Array.from(s.matchAll(/\{(\w+)\}/g)).some(([,key])=>!fields[key])
      ? s.replace(/\{(\w+)\}/g,(_,key)=>fields[key]) : '';
    const generic=copy.gerais.map(s=>fill(s,{modelo:model})).filter(Boolean);
    let choices=[];
    if(turn++%3!==1) for(const o of active) {
      const equipment=(o.benefits||[]).find(s=>/^(chave presencial|\d+ airbags?|rodas? de liga(?: leve)?|câmera de ré)$/i.test(s));
      const plan=o.analysis?.plan;
      const fields={modelo:model,versao:o.name?.replace(/\s+20\d\d\s*$/,''),
        cambio:plan?.gearbox?.toLocaleLowerCase('pt-BR'),equipamento:equipment?.toLocaleLowerCase('pt-BR'),
        prazo:Number.isInteger(plan?.months) && plan.months>0 ? plan.months+' parcelas' : '',
        economia:money(o.savingCents),taxa:o.analysis?.zeroRate===true?'taxa zero':''};
      const custom=o.analysis?.deliveryMessages;
      const templates=Array.isArray(custom) && custom.length ? custom : copy.campanha;
      choices.push(...templates.map(s=>fill(s,fields)).filter(Boolean));
    }
    choices=[...new Set([...choices.filter(s=>!recent.includes(s))])];
    if(!choices.length)choices=generic.filter(s=>!recent.includes(s));
    const msg=shuffle(choices)[0]||generic[0]||('Comprei meu '+model+'!');
    recent=[msg,...recent].slice(0,12);return msg;
  };
}

// Smooth in distance, so bends remain rounded independently of display frame rate.
const steeringWeights=[1,4,7,9,7,4,1];
function roundPoint(route,m) {
  const step=Math.min(3.6,m/3,(route.length-m)/3);
  if(step<.08)return route.pointAt(m);
  let x=0,y=0;
  for(let i=0;i<steeringWeights.length;i++){
    const p=route.pointAt(m+(i-3)*step), weight=steeringWeights[i];
    x+=p.x*weight;y+=p.y*weight;
  }
  return {x:x/33,y:y/33};
}
function roundedPose(route,m) {
  const p=roundPoint(route,m),a=roundPoint(route,Math.max(0,m-4.3)),
    b=roundPoint(route,Math.min(route.length,m+4.3));
  return {p,dx:b.x-a.x,dy:b.y-a.y};
}
function smoothDirection(car,route,seconds,visible,dx,dy,x,y) {
  const target=Math.atan2(dy/groundDepth,dx);
  const previous=car.steering,dt=previous?seconds-previous.seconds:0;
  let yaw=target;
  if(visible&&previous?.visible&&previous.route===route&&dt>=0&&dt<.23){
    const delta=Math.atan2(Math.sin(target-previous.yaw),Math.cos(target-previous.yaw));
    const softened=delta*(1-Math.exp(-dt/.145));
    const limit=1.62*dt;
    yaw=previous.yaw+Math.max(-limit,Math.min(limit,softened));
    // Keep the sharpest junction or rejoin from looking like a positional jump.
    const speedLimit=42*dt, step=Math.hypot(x-previous.x,y-previous.y);
    if(step>speedLimit){
      x=previous.x+(x-previous.x)*speedLimit/step;
      y=previous.y+(y-previous.y)*speedLimit/step;
    }
  }
  car.steering={yaw,seconds,route,visible,x,y};
  return {x,y,dx:Math.cos(yaw),dy:Math.sin(yaw)*groundDepth};
}

export function createDeliveryFlow(map,copy,model,offers,colors) {
  const nextColor=colorDeck(colors.length?colors:['#e8f0f6','#377aa8','#747e87']);
  const fleetPaint=['#286fc1','#b93647','#dce7f2','#17836e','#d98b30','#694da2'];
  const traffic=map.loops.flatMap((routes,direction)=>{
    const segments=routes.map(r=>({r,travel:r.length/24}));
    const period=segments.reduce((sum,s)=>sum+s.travel+.5,0);
    return Array.from({length:3},(_,i)=>({segments,period,phase:period*(i/3+direction*.16)+1.9,
      color:fleetPaint[direction*3+i]}));
  });
  const nextPhrase=phrasePicker(copy,model,offers);
  // A car returns from its last destination before its next handover. Longer
  // inter-store trips get more travel time, keeping the speed on the map steady.
  const cars=map.outbound.map((local,i)=>{
    const across=map.transfers[i];
    const drives=[local,across,local].map((out,k,sequence)=>{
      const prior=sequence[(k+sequence.length-1)%sequence.length];
      const incoming={...reverse(prior),from:prior.to,to:prior.from,fromSill:prior.length-prior.toSill,toSill:prior.length-prior.fromSill};
      const arrive=1+incoming.length/20,depart=arrive+2.1,park=depart+out.length/20;
      return {incoming,outgoing:out,arrive,depart,park,duration:park+2.8};
    });
    return {drives,period:drives.reduce((s,d)=>s+d.duration,0),color:nextColor(),
      started:false,lastCycle:null,saleCycle:null,bubble:'',bubbleAt:-100};
  });
  function evaluate(seconds) {
    const doors=Array(6).fill(0),events=[];
    const poses=cars.map((car,i)=>{
      const clock=seconds+[12.8,25.45,.10][i];
      let t=clock%car.period,k=0;
      while(k<car.drives.length-1 && t>=car.drives[k].duration)t-=car.drives[k++].duration;
      const lap=Math.floor(clock/car.period)*car.drives.length+k;
      const {incoming,outgoing,arrive,depart,park}=car.drives[k];
      const exiting=t>=depart,route=exiting?outgoing:incoming;
      const travel=exiting?(t-depart)/(park-depart):(t-1)/(arrive-1);
      const u=clamp(travel);
      // A short ease at each end keeps the car moving while it crosses the doorway.
      const ramp=.14;
      const q=u<ramp?u*u/(2*ramp*(1-ramp)):u>1-ramp?1-(1-u)*(1-u)/(2*ramp*(1-ramp)):(u-ramp/2)/(1-ramp);
      const m=q*route.length,{p,dx,dy}=roundedPose(route,m);
      if(t<park+.10){
        const source=ease((route.fromSill+unit*4.8-m)/(unit*2.5));
        const dest=ease((m-route.toSill+unit*6.6)/(unit*3.6));
        doors[route.from.index]=Math.max(doors[route.from.index],source*(exiting?1:ease(t/1.0)));
        doors[route.to.index]=Math.max(doors[route.to.index],dest);
      }else{
        doors[outgoing.to.index]=Math.max(doors[outgoing.to.index],1-ease((t-park-.10)/1.15));
      }
      if(exiting && car.lastCycle!==lap){car.color=nextColor();car.lastCycle=lap;}
      if(exiting && m>=route.fromSill+2.3*unit && car.saleCycle!==lap){
        car.saleCycle=lap;
        if(car.started){car.bubble=nextPhrase();car.bubbleAt=seconds;}
      }
      car.started=true;
      events.push({index:i,text:car.bubble,age:seconds-car.bubbleAt});
      // Both the handover and the garage-to-garage reset happen under a roof.
      const visible=t>1 && t<park && !(t>=arrive && t<=depart);
      return {...smoothDirection(car,route,seconds,visible,dx,dy,p.x,p.y),visible,color:car.color};
    });
    for(const car of traffic){
      let time=(seconds+car.phase)%car.period,segment=car.segments[0];
      for(const s of car.segments){
        segment=s;
        if(time<s.travel+.5)break;
        time-=s.travel+.5;
      }
      const {r,travel}=segment,u=clamp((time-.25)/travel);
      const ramp=.05;
      const q=u<ramp?u*u/(2*ramp*(1-ramp)):u>1-ramp?1-(1-u)*(1-u)/(2*ramp*(1-ramp)):(u-ramp/2)/(1-ramp);
      const m=q*r.length,{p,dx,dy}=roundedPose(r,m);
      const side=Math.hypot(dx,dy)||1;
      const lane=2.15*ease((m-r.fromSill)/18)*ease((r.toSill-m)/18);
      doors[r.from.index]=Math.max(doors[r.from.index],ease((r.fromSill+unit*4.2-m)/(unit*2.6)));
      doors[r.to.index]=Math.max(doors[r.to.index],ease((m-r.toSill+unit*6.6)/(unit*3.6)));
      const visible=time>.25&&time<travel+.25;
      poses.push({...smoothDirection(car,r,seconds,visible,dx,dy,p.x-dy/side*lane,p.y+dx/side*lane),visible,
        color:car.color,transfer:[r.from.index,r.to.index]});
    }
    return {doors,poses,events};
  }
  return {evaluate};
}

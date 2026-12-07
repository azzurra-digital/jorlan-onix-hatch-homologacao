// Isometric showroom miniatures. The camera and ground projection are shared by all three cars.
import * as T from './vendor/three.module.min.js';

import { elevation,groundDepth,unit } from './mapa-entregas.js';
import { makeArchitecture } from './mapa-arquitetura.js';
const paintColors = ['#267fd7', '#e2edf6', '#175397'];

function material(color, metallic = 0) {
  return new T.MeshStandardMaterial({color, metalness: metallic, roughness: .43});
}

// Sections are perpendicular to the length of the car. A narrower top ring gives the
// coachwork a shoulder and rounds the bumper corners without a box-shaped silhouette.
function shell(sections) {
  const positions = [], indices = [];
  for (const [x, width, low, high] of sections) {
    const h = high - low;
    for (const [z,y] of [[-.78,0],[-1,.24],[-.98,.72],[-.83,1],[.83,1],[.98,.72],[1,.24],[.78,0]]) {
      positions.push(x, low+y*h, z*width);
    }
  }
  for (let i=0; i<sections.length-1; i++) {
    for (let j=0; j<8; j++) {
      const a=i*8+j, b=i*8+(j+1)%8;
      indices.push(a,b,a+8,b,b+8,a+8);
    }
  }
  const end=(sections.length-1)*8;
  for (let j=1;j<7;j++) indices.push(0,j+1,j,end,end+j,end+j+1);
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  shape.setIndex(indices); shape.computeVertexNormals();
  return shape;
}

function surface(points, mat) {
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  geo.setIndex([0,1,2,0,2,3]); geo.computeVertexNormals();
  return new T.Mesh(geo,mat);
}

function makeShadow() {
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=64;
  const ctx=stamp.getContext('2d');
  const gradient=ctx.createRadialGradient(32,32,6,32,32,32);
  gradient.addColorStop(0,'rgba(21,47,73,.36)');
  gradient.addColorStop(.62,'rgba(21,47,73,.23)');
  gradient.addColorStop(1,'rgba(21,47,73,0)');
  ctx.fillStyle=gradient; ctx.fillRect(0,0,64,64);
  return new T.CanvasTexture(stamp);
}

function hatchback(color, trim) {
  const car=new T.Group(), paint=material(color,.12);
  car.userData.paint=paint;
  function mesh(geo,mat,x=0,y=0,z=0) {
    const part=new T.Mesh(geo,mat); part.position.set(x,y,z);car.add(part);return part;
  }
  function bar(mat,x,y,z,l,h,w) { return mesh(new T.BoxGeometry(l,h,w),mat,x,y,z); }
  const shadow=mesh(trim.shadowGeometry,trim.shadowMaterial,-.08,.012,.05);
  shadow.rotation.x=-Math.PI/2;
  mesh(shell([[-2.07,.68,.37,.76],[-1.89,.90,.30,1.00],[-1.25,.94,.27,1.04],
    [.48,.93,.27,1.00],[1.53,.89,.29,.88],[2.04,.70,.37,.71]]),paint);
  mesh(shell([[-1.69,.74,.89,1.04],[-1.16,.70,.93,1.56],[-.84,.69,.94,1.61],
    [.23,.67,.93,1.58],[1.04,.77,.90,1.01]]),paint);
  const windshield=surface([[.29,1.552,-.52],[.29,1.552,.52],[.94,1.093,.60],[.94,1.093,-.60]],trim.glass);
  car.add(windshield);
  car.add(surface([[-1.62,1.12,-.57],[-1.62,1.12,.57],[-1.19,1.545,.53],[-1.19,1.545,-.53]],trim.glass));
  for(const side of [-1,1]) {
    // The side windows sit just proud of the outer shoulder, with a painted B pillar.
    function windowPanel(coords) {
      car.add(surface(coords.map(([x,y,w])=>[x,y,side*w]),trim.glass));
    }
    windowPanel([[-1.48,1.06,.761],[-1.10,1.49,.728],[-.56,1.49,.714],[-.52,1.07,.759]]);
    windowPanel([[-.44,1.07,.761],[-.48,1.50,.712],[.17,1.49,.707],[.83,1.05,.774]]);
    bar(trim.grille,-.27,.40,side*.915,2.3,.10,.04);
    bar(paint,.42,1.07,side*.86,.20,.13,.20);
    const light=bar(trim.light,1.94,.73,side*.57,.21,.10,.34);
    light.rotation.z=-.13;
    bar(trim.red,-1.95,.79,side*.64,.17,.13,.23);
    for(const axle of [-1.31,1.29]) {
      const tire=mesh(trim.tireGeometry,trim.tire,axle,.36,side*.87);
      tire.rotation.x=Math.PI/2;
      const hub=mesh(trim.hubGeometry,trim.alloy,axle,.36,side*.982);
      hub.rotation.x=Math.PI/2;
      for(let n=0;n<3;n++){
        const spoke=bar(trim.metal,axle,.36,side*.998,.33,.033,.015);
        spoke.rotation.z=n*Math.PI/3;
      }
    }
  }
  bar(trim.grille,2.031,.56,0,.044,.20,.96);
  bar(trim.gold,2.062,.638,0,.018,.047,.28);
  bar(trim.gold,2.065,.638,0,.019,.093,.12);
  bar(trim.grille,-2.062,.52,0,.03,.09,.72);
  return car;
}

export function createMapFleet(canvas,map,onReady) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0); renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,12000);
  camera.position.set(0,4000*groundDepth,4000*Math.cos(elevation)); camera.lookAt(0,0,0);
  const sky=new T.HemisphereLight('#f5faff','#acc2d4',2.1);
  const sun=new T.DirectionalLight('#fffbef',2.4); sun.position.set(-3,7,4);
  scene.add(sky,sun);
  const trim={
    tire:material('#182533'), alloy:material('#465566'), metal:material('#c0d5e3',.3),
    glass:material('#24475f',.22), grille:material('#183246'), gold:material('#e7b44d'),
    light:new T.MeshBasicMaterial({color:'#ecfcff'}), red:material('#a8424b'),
    tireGeometry:new T.CylinderGeometry(.36,.36,.20,18),hubGeometry:new T.CylinderGeometry(.23,.23,.030,16),
    shadowMaterial:new T.MeshBasicMaterial({map:makeShadow(),transparent:true,depthWrite:false}),
    shadowGeometry:new T.PlaneGeometry(4.9,2.35)
  };
  trim.glass.side=T.DoubleSide;
  const model=hatchback(paintColors[0],trim), basePaint=model.userData.paint;
  const cars=[model,...Array.from({length:Math.max(0,map.fleetSize-1)},(_,i)=>{
    const car=model.clone(), paint=basePaint.clone();
    paint.color.set(paintColors[(i+1)%paintColors.length]);car.userData.paint=paint;
    car.traverse(part=>{if(part.isMesh && part.material===basePaint)part.material=paint});
    return car;
  })];
  scene.add(...cars);
  const buildings=makeArchitecture(map.nodes,onReady);
  const bounds=map.bounds;
  buildings.forEach(({root},i)=>{
    const node=map.nodes[i];
    root.position.set(node.x-bounds.x-bounds.width/2,0,(node.y-bounds.y-bounds.height/2)/groundDepth);
    const shop=node.kind==='store';
    const footprint=new T.Mesh(trim.shadowGeometry,trim.shadowMaterial);
    footprint.rotation.x=-Math.PI/2;
    footprint.position.set(.12,-.008,shop?-3.0:-2.7);
    footprint.scale.set(shop?2.8:2.2,shop?4.9:4.25,1);
    root.add(footprint);
    root.rotation.y=node.angle;root.scale.setScalar(unit);scene.add(root);
  });
  let width=0,height=0,density=0;
  return {
    render({poses,doors},scale) {
      const w=Math.max(1,Math.round(bounds.width*scale)),h=Math.max(1,Math.round(bounds.height*scale));
      const dpr=Math.min(window.devicePixelRatio||1,2.5);
      if(w!==width || h!==height || dpr!==density) {
        width=w;height=h;density=dpr;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
        camera.left=-bounds.width/2;camera.right=bounds.width/2;
        camera.top=bounds.height/2;camera.bottom=-bounds.height/2;camera.updateProjectionMatrix();
      }
      buildings.forEach((b,i)=>b.setDoor(doors[i]));
      cars.forEach((car,i)=>{
        const pose=poses[i];
        car.visible=!!pose?.visible;
        if(!pose)return;
        if(car.userData.hex!==pose.color){car.userData.paint.color.set(pose.color);car.userData.hex=pose.color;}
        car.position.set(pose.x-bounds.x-bounds.width/2,0,(pose.y-bounds.y-bounds.height/2)/groundDepth);
        car.rotation.y=-Math.atan2(pose.dy/groundDepth,pose.dx);
        car.scale.setScalar(unit);
      });
      renderer.render(scene,camera);
    },
    dispose() {
      const geos=new Set(),mats=new Set();
      scene.traverse(obj=>{if(obj.isMesh){geos.add(obj.geometry);mats.add(obj.material);}});
      geos.forEach(g=>g.dispose());mats.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});
      renderer.dispose();
    }
  };
}

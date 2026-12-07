import * as T from './vendor/three.module.min.js';

const paint=color=>new T.MeshStandardMaterial({color,roughness:.78});
const cube=()=>new T.BoxGeometry(1,1,1);

// Local +Z is the street-facing entrance. The sign, door rails, interior and vehicle
// all share the same threshold. A pair of leaves retreats behind two fixed window bays.
export function makeArchitecture(nodes,onReady) {
  const masonry=paint('#e0e7ed'), chalk=paint('#fcfcf7'), metal=paint('#8da3b2');
  const navy=paint('#17446b'),azure=paint('#1168ac'),glass=paint('#76adbf'),glassLight=paint('#bedaeb');
  const inner=paint('#445667'),amber=paint('#d4a855'),wood=paint('#b48c72');
  const slate=paint('#56748f'),brick=paint('#e3c8b2'),sage=paint('#a7bdb5');
  const logoMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false});
  const logo=new T.TextureLoader().load(new URL('./assets/jorlan.png',import.meta.url).href,onReady);
  logo.colorSpace=T.SRGBColorSpace;logo.anisotropy=4;logoMat.map=logo;
  const box=cube(),dummy=new T.Object3D();
  const add=(parent,geo,mat,x,y,z)=>{
    const mesh=new T.Mesh(geo,mat); mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  };
  function facade(node) {
    const root=new T.Group(),groups=new Map(),leaves=[];
    const shop=node.kind==='store',apt=node.kind==='apartments',row=node.kind==='townhouse';
    const W=shop?8.6:apt?6.8:5.8,D=shop?6.8:6.2,H=shop?3.25:2.55;
    const opening=shop?3.85:3.32,doorH=shop?2.25:2.08,pier=(W-opening)/2;
    function block(mat,x,y,z,w,h,d) {
      if(!groups.has(mat))groups.set(mat,[]);groups.get(mat).push([x,y,z,w,h,d]);
    }
    const wall=shop?chalk:apt?masonry:row?sage:brick;
    block(metal,0,.035,-D/2+.17,W+.38,.07,D+.75);
    block(inner,0,.08,-D/2,W-.16,.05,D-.18);
    block(wall,0,H/2,-D,W,H,.18);
    for(const side of [-1,1]) {
      block(wall,side*(W/2-.08),H/2,-D/2,.16,H,D);
      block(wall,side*(opening/2+pier/2),H/2,-.11,pier,H,.26);
      if(shop){
        block(navy,side*(opening/2+pier/2),1.1,.035,pier-.14,1.88,.075);
        block(glass,side*(opening/2+pier/2),1.1,.09,pier-.24,1.70,.065);
        block(metal,side*(opening/2+pier/2),1.1,.13,.07,1.74,.04);
        for(let j=0;j<3;j++){
          block(azure,side*(W/2+.015),1.2,-1.15-j*1.83,.09,1.9,1.61);
          block(glassLight,side*(W/2+.066),1.22,-1.15-j*1.83,.025,1.65,1.42);
        }
      }else{
        block(wood,side*(W/2-.22),1.20,.07,.16,2.32,.12);
        block(chalk,side*(opening/2+.25),2,.11,.19,.23,.12);
      }
      const leaf=new T.Group();root.add(leaf);
      const leafPart=(mat,x,y,z,w,h,d)=>{const m=add(leaf,box,mat,x,y,z);m.scale.set(w,h,d);};
      leafPart(shop?glass:slate,0,doorH/2,-.12,opening/2-.035,doorH-.10,.095);
      leafPart(shop?navy:metal,-side*(opening/4-.041),doorH/2,-.054,.075,doorH,.035);
      if(shop){
        leafPart(glassLight,0,doorH*.65,-.058,opening/2-.12,.065,.025);
        leafPart(amber,0,doorH*.40,-.055,opening/2-.10,.047,.03);
      }else{
        for(let r=1;r<=4;r++)leafPart(metal,0,r*.40,-.06,opening/2-.08,.028,.028);
      }
      leaves.push({side,leaf});
    }
    block(inner,0,(H+doorH)/2,-.12,opening+.12,H-doorH,.33);
    block(metal,0,doorH+.025,-.09,opening+.22,.10,.35);
    if(!shop)block(wall,0,H-.065,-D/2,W,.14,D);
    if(shop){
      block(navy,0,2.9,-D/2,W+.18,.64,D+.30);
      block(chalk,0,2.99,.27,W+.18,1.05,.44);
      block(azure,0,2.46,.35,W+.18,.10,.33);
      // The approved, full-colour Jorlan / Chevrolet lockup faces the driveway.
      add(root,new T.PlaneGeometry(6.35,1.20),logoMat,0,2.99,.51);
      block(masonry,0,H+.06,-D/2,W+.24,.14,D+.32);
      block(chalk,0,H+.18,-D+.08,W+.10,.19,.18);
      for(const side of [-1,1])block(chalk,side*W/2,H+.18,-D/2,.16,.19,D+.14);
      block(metal,W*.26,H+.23,-D*.69,1.22,.30,.76);
    }else if(apt){
      block(masonry,0,4.1,-D*.58,W-.35,3.1,D*.82);
      for(let floor=0;floor<2;floor++){
        block(chalk,0,3.0+floor*1.38,-D*.58,W+.03,.16,D*.86);
        for(const x of [-1.85,0,1.85])block(navy,x,3.63+floor*1.38,-D*.16,1.10,.72,.085);
        for(const side of [-1,1])for(const z of [-2.3,-4.4])block(glass,side*(W/2-.13),3.66+floor*1.38,z,.08,.74,1.06);
      }
      block(slate,0,5.72,-D*.58,W+.10,.21,D*.89);
    }else if(row){
      block(sage,-.34,3.32,-D*.61,W-.72,1.65,D*.77);
      for(const x of [-1.46,.72])block(navy,x,3.38,-D*.21,1.3,.8,.11);
      block(chalk,-.34,4.2,-D*.6,W-.39,.20,D*.83);
      block(slate,0,2.59,-.20,W+.22,.16,1.07);
    }else{
      const gable=new T.Shape();
      gable.moveTo(-W*.55,0);gable.lineTo(0,1.42);gable.lineTo(W*.55,0);gable.closePath();
      add(root,new T.ExtrudeGeometry(gable,{depth:D+.55,bevelEnabled:false}),slate,0,H,-D-.32);
      block(brick,W*.27,H+.85,-D*.67,.60,1.37,.59);
      block(chalk,W*.27,H+1.57,-D*.67,.69,.12,.68);
    }
    for(const [mat,parts] of groups){
      const mesh=new T.InstancedMesh(box,mat,parts.length);
      parts.forEach(([x,y,z,w,h,d],i)=>{
        dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      });
      root.add(mesh);
    }
    let previous=-1;
    function setDoor(fraction){
      if(fraction===previous)return;previous=fraction;
      for(const {side,leaf} of leaves)leaf.position.x=side*(opening*.25+fraction*(opening*.5+.04));
    }
    setDoor(0);return {root,setDoor};
  }
  return nodes.map(facade);
}

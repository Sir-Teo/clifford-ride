import {fieldGate,fieldApproachY} from './school-garage.js';

// Reuse the track ramp and the long court portico in academy-hall.
// Only the west turn needs new paving. Blend its two existing finishes.
const west=334.73,north=-394.25,join=-390.15;
export function northGalleryLift(x,z,g){
  if(z<north||z>join||x<west||x>fieldGate.l)return 0;
  return .044+.041*Math.max(0,x-339.53)/(fieldGate.l-339.53);
}

export function fieldGalleryNorth(W){
  const {box,ground,lin}=W,white='#f6f4eb',stone='#b6b5aa';
  const cap=(W.tops?.find(t=>t.academy===5773)?.lo??30.89)+3.373;
  const tile=W.buf('pave',342,-392),tone=lin('#cfc5b4');
  const floor=(x,z)=>[x,ground(x,z)+northGalleryLift(x,z,ground),z];
  for(const [l,r] of [[west,339.53],[339.53,fieldGate.l]]){
    const q=[floor(r,north),floor(l,north),floor(l,join),floor(r,join)];
    const dx=(q[1][1]-q[0][1])/(r-l),dz=(q[1][1]-q[2][1])/(join-north);
    const n=1/Math.hypot(dx,1,dz);
    tile.quad(...q,[dx*n,n,dz*n],q.map(([x,,z])=>[x*.46,z*.46]),tone);
  }

  // The ramp climbs much faster after the low rail ends. Fold the
  // roof there, then meet the existing gym fascia and the south walk.
  const X=(fieldGate.l+fieldGate.r)/2,gate=fieldGate.z;
  const low=fieldApproachY(X,gate,ground)+3.54,fold=fieldApproachY(X,-398,ground)+3.54;
  const level=z=>z>=-337?cap+(33.7-cap)*(z+337)/10:
    z<=-398?low+(fold-low)*(z-gate)/6:fold+(cap-fold)*(z+398)/(join+398);
  const uv=[[0,0],[1,0],[1,1],[0,1]],ink=lin(white),soffit=lin('#e4e1d5'),top=lin('#acaea9');
  function roof(l,r,a,b){
    const B=W.buf('white',(l+r)/2,(a+b)/2);
    const p=(x,z,h=0)=>[x,level(z)+h,z];
    const k=(level(b)-level(a))/(b-a),n=1/Math.hypot(1,k);
    B.quad(p(l,a),p(r,a),p(r,b),p(l,b),[0,-n,k*n],uv,soffit);
    B.quad(p(l,a,.34),p(l,b,.34),p(r,b,.34),p(r,a,.34),[0,n,-k*n],uv,top);
    for(const x of [l,r])
      B.quad(p(x,a),p(x,b),p(x,b,.34),p(x,a,.34),[x===l?-1:1,0,0],uv,ink);
    if(a===gate||a===north){
      const end=a===gate?r:350.25;
      B.quad(p(l,a),p(end,a),p(end,a,.34),p(l,a,.34),[0,0,-1],uv,ink);
    }
    if(b===join&&r>339.37)
      B.quad(p(339.37,b),p(r,b),p(r,b,.34),p(339.37,b,.34),[0,0,1],uv,ink);
  }
  roof(350.25,354.75,gate,-398);
  roof(350.25,354.75,-398,north);
  roof(west,354.75,north,join);
  roof(335.05,338.45,-337,-327);

  function post(x,z,y){
    const h=level(z);
    box('white',x,y-.04,z,.27,h-y+.04,.27,white);
    box('plain',x,y-.01,z,.35,.178,.35,stone);
    box('white',x,h-.17,z,.41,.237,.41,'#dddace');
    W.solid(x,z,.35,.35);
  }
  for(const x of [350.56,354.44])for(const z of [-403.5,-398.31,-393.91,-390.52])
    post(x,z,fieldApproachY(x,z,ground));
  for(const x of [339.05,344.86])for(const z of [-393.91,-390.52])
    post(x,z,floor(x,z)[1]);
  for(const z of [-332.2,-327.3])post(338.16,z,ground(338.16,z)+.044);
}

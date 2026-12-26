import {isWonderland,shoppingCentre} from './architecture.js';
// Horizontal outlines of the outermost slab edges in world.js. Test a
// vertical stack once, then reuse its first unobstructed floor for all bays,
// glazing, fittings and trim. Distances are in metres and floors start at 0.
const storey=3.1;
const clearance=.23; // lowest slab face sits 22 cm below its floor

function bounds(p){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [x,z] of p){
    left=Math.min(left,x);right=Math.max(right,x);
    top=Math.min(top,z);bottom=Math.max(bottom,z);
  }
  return {p,left,right,top,bottom};
}

function nearby(a,b,gap=0){
  return a.left<=b.right+gap&&a.right>=b.left-gap&&
    a.top<=b.bottom+gap&&a.bottom>=b.top-gap;
}

function contains(p,x,z){
  let inside=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
  }
  return inside;
}

// A tower may wrap around its own bay. Clip each wall segment against
// the clockwise convex slab, including segments that pierce it halfway.
function overlaps(slab,obstacle){
  if(!nearby(slab,obstacle))return false;
  const p=slab.p,q=obstacle.p;
  if(contains(q,...p[0]))return true;
  for(let i=0,j=q.length-1;i<q.length;j=i++){
    const [x,z]=q[j],[u,v]=q[i];
    let lo=0,hi=1;
    for(let a=0,b=p.length-1;a<p.length;b=a++){
      const [s,t]=p[b],dx=p[a][0]-s,dz=p[a][1]-t;
      const start=dx*(z-t)-dz*(x-s),end=dx*(v-t)-dz*(u-s);
      if(start>0&&end>0){lo=2;break}
      if(start>0)lo=Math.max(lo,start/(start-end));
      if(end>0)hi=Math.min(hi,start/(start-end));
    }
    if(lo<=hi)return true;
  }
  return false;
}

function outline(p,i,nb,q,kind){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z);
  const dx=(u-x)/length,dz=(v-z)/length,w=length/nb;
  // Start 1 mm off the host wall so its shared edge doesn't count as a clash.
  const point=(s,d=.001)=>[x+(q*w+s)*dx-d*dz,z+(q*w+s)*dz+d*dx];
  if(kind==='bay'){
    const e=w*.08-.08,c=w*.30-.05;
    return bounds([point(e),point(c,.98),point(w-c,.98),point(w-e)]);
  }
  const a=.18,b=w-.18;
  if(kind==='straight')return bounds([point(a),point(a,1.5),point(b,1.5),point(b)]);
  const rim=[point(a)];
  for(let j=0;j<=3;j++){
    const t=j/3;
    rim.push(point(a+t*(b-a),1.56*(.42+.58*Math.sqrt(1-(2*t-1)**2))));
  }
  rim.push(point(b));
  return bounds(rim);
}

// Same perimeter sampling, floor spacing and parapet as the tower and
// retail shells. Only evaluate heights for intersecting footprints.
function roof(building,ground){
  let base=-Infinity;
  const {p,style,levels}=building;
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let j=0;j<n;j++)base=Math.max(base,ground(x+(u-x)*j/n,z+(v-z)*j/n));
  }
  if(building.mall)return base+.25+shoppingCentre.height;
  if(building.deck)return building.deck+(levels-shoppingCentre.floors)*storey+1.4;
  const step=style===3||style===9?4.2:style===4?4.5:style===7?3.6:storey;
  return base+.25+levels*step+(style===2?1.4:1);
}

export function towerStackIndex(buildings,ground){
  const shells=buildings.map(b=>{
    const [style,levels,,name,ring]=b;
    const p=[];
    for(let j=0;j<ring.length;j+=2)p.push([ring[j]/10,ring[j+1]/10]);
    return {...bounds(p),style,levels,name,mall:isWonderland(b)};
  });
  const centre=shells.find(s=>s.mall);
  if(centre){
    centre.roof=roof(centre,ground);
    for(const s of shells){
      if(s.style!==2||s.levels!==33||!nearby(centre,s))continue;
      const [x,z]=[0,1].map(k=>s.p.reduce((n,q)=>n+q[k],0)/s.p.length);
      if(contains(centre.p,x,z))
        s.deck=centre.roof-shoppingCentre.parapet+shoppingCentre.finish+shoppingCentre.threshold;
    }
  }
  const placed=[];
  return (index,p,hi)=>{
    const owner=shells[index],mall=owner.deck?centre:null;
    const floors=owner.levels-(mall?shoppingCentre.floors:0);
    // Start the residential storeys at the shared deck, even for neighbours
    // visited before their own geometry is emitted.
    if(mall)hi=owner.deck;
    const obstacles=shells.filter(s=>nearby(owner,s,2));
    const stacks=placed.filter(s=>nearby(owner,s,2));
    const above=y=>Math.max(0,Math.ceil((y+clearance-hi)/storey));
    const podiumHeight=mall?(mall.roof??=roof(mall,ground)):null;
    const podiumFloor=mall?above(podiumHeight):0;
    // Reserve in mesh emission order. Give earlier projections precedence
    // without advancing any of the procedural facade's random streams.
    function reserve(slab,first){
      first=Math.max(first,podiumFloor);
      for(const b of obstacles){
        if(b===mall||!overlaps(slab,b))continue;
        if(b===owner)return Infinity;
        first=Math.max(first,above(b.roof??=roof(b,ground)));
      }
      for(const s of stacks)if(overlaps(slab,s))first=Math.max(first,above(s.roof));
      if(first>=floors)return Infinity;
      slab.roof=hi+floors*storey+1.4;
      stacks.push(slab);
      placed.push(slab);
      return first;
    }
    return {
      podiumHeight,podiumFloor,base:hi,floors,
      bays(i,nb,u0,k){
        const [x,z]=p[i],[u,v]=p[(i+1)%p.length],length=Math.hypot(u-x,v-z);
        const first=Array(nb).fill(Infinity);
        if(length>3)for(let q=0;q<nb;q++){
          const cell=(u0+q)%4;
          if(cell===2||(cell===3&&length>6&&length<=13))
            first[q]=reserve(outline(p,i,nb,q,'bay'),k);
        }
        return first;
      },
      balcony(i,nb,q,bowed){
        return reserve(outline(p,i,nb,q,bowed?'bowed':'straight'),1);
      }
    };
  };
}

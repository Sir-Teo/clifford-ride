import {medianNose} from './hujing-median.js';
import {northboundBays,northboundLift,northboundVerge} from './northbound-bays.js';
// 祈福大道 southbound below the palm circle. The west bays stay on
// x −159.4 while the first segment of 18 gradually bends away from them.
const west=-162.24,grade=.138;
const slope=5.6/180.8;
const edge=z=>-146.9-(z-133.3)*slope-5.3*Math.hypot(1,slope);
export function southAvenueLift(x,z){
  if(x> -138)return northboundLift(x,z);
  return x>=west&&x< -152&&z>=150&&z<=240&&x<=edge(z)?grade:0;
}

// Keep the original instance order. Two lamps farther south occur in
// the same reversing envelope, between the marked bays and the lane.
export function southAvenueVerge(items){
  northboundVerge(items);
  for(const t of items){
    const {x,z,k}=t;
    if(k===4&&x===-134.9&&z===840.2)t.z=828.6;
    // May 2017, the west row beyond the circle and beside the painted table.
    if(k===4&&x===-159.4&&(z===164.5||z===245.7)){
      t.parkModel=2;
      t.silverCover='orange';
    }
    if(k===3&&(x===-154.1&&z===181||x===-156.1&&z===245||x===-156.4&&z===821.1))t.x=-162.89;
    if(k===1&&x> -158&&x< -154&&z>=148&&z<209){
      t.x=-163.33;
      if(z===175.4)t.z=175.1;
    }
    if(k===2&&x>=west&&x< -155&&z>=150&&z<=240)t.x=-163.97;
    if(k===1&&z===242&&(x===-142||x===-138)){
      t.z=238.23;
      t.x=x===-142?-141.36:-138.72;
      t.s*=.72;
    }
  }
}

function apron({buf,ground}){
  const at=(x,z,h=grade)=>[x,ground(x,z)+h,z];
  function strip(m,points,col,n=[0,1,0]){
    buf(m,west,points[0][2]).quad(...points,n,points.map(([x,,z])=>[x*.21,z*.21]),col);
  }
  // Fit both ends to the same road line, at most 1.5 m per slab.
  for(let z=150;z<240;z+=1.5){
    const Z=z+1.5,q=(u,v)=>at(west+u*(edge(v)-west+.04),v);
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6;
      strip('lane',[q(a,z),q(a,Z),q(b,Z),q(b,z)],[.78,.757,.72]);
    }
    strip('plain',[at(west,z,-.07),at(west,Z,-.07),at(west,Z),at(west,z)],[.46,.43,.39],[-1,0,0]);
  }
  for(const z of [150,240])for(let i=0;i<6;i++){
    const p=(j,h)=>at(west+j*(edge(z)-west+.04)/6,z,h);
    strip('plain',[p(i,-.07),p(i+1,-.07),p(i+1),p(i)],[.46,.43,.39],[0,0,z===150?-1:1]);
  }
  // Diagonal dividers beside the houses stop before the through lane.
  for(let i=0;i<30;i++){
    const line=151.45+i*2.9;
    const mark=(u,v)=>at(-159.4+u,line+v-.394*u,grade+.011);
    for(let j=-2;j<2;j++){
      const a=j*1.29,b=a+1.29;
      strip('paint',[mark(a,-.05),mark(a,.05),mark(b,.05),mark(b,-.05)],[.87,.854,.82]);
    }
  }
}

export function southAvenue(W){
  apron(W);
  northboundBays(W);
  if(W.D?.avenueApproach&&W.roads?.[647]?.p[1]?.[0]===-121.6)medianNose(W);
  // The two adjacent views resolve an open ring cage above a tapered
  // shaft and a cabinet on the south side. No service or operator assumed.
  const {cyl,box,solid,ground}=W,x=-140.12,z=241.55,y=ground(x,z);
  const pale='#cecfc9',steel='#777f80',rim='#919693';
  box('hedge',x,y-.12,z+.55,3.34,.56,4.76,[.55,.74,.35]);
  box('kerb',x,y+.32,z,1.91,.34,1.84,rim);
  solid(x,z+.55,3.34,4.76);
  cyl('metal',x,y+.66,z,.813,.14,steel,12);
  cyl('white',x,y+.8,z,.655,23,pale,12,.32);
  for(const h of [6,12,18])cyl('metal',x,y+h,z,.7-(h-.8)*.335/23,.061,rim,12);
  box('metal',x,y+.38,z+1.84,1.42,1.68,.89,rim);
  for(const side of [-1,1]){
    box('metal',x+side*.34,y+.48,z+2.29,.648,1.5,.04,pale);
    box('metal',x+side*.15,y+1.13,z+2.32,.05,.25,.04,steel);
  }
  cyl('metal',x,y+23.77,z,.21,3.58,rim,8);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,s=Math.sin(a),c=Math.cos(a);
    box('metal',x+1.1*s,y+23.1,z+1.1*c,.048,3.11,.052,rim,a);
    for(let j=0;j<=5;j++)
      box('metal',x+1.089*s,y+23.1+j*.61,z+1.089*c,.593,.064,.05,rim,a);
    if(i%2)continue;
    box('metal',x+.73*s,y+24.23,z+.73*c,.37,1.98,.16,pale,a);
    box('metal',x+1.38*s,y+26.194,z+1.38*c,.046,.077,2.84,steel,a);
    box('metal',x+2.83*s,y+26.18,z+2.83*c,.274,.13,.51,steel,a);
  }
}

// Flat roof on the outside of the north bend of road 14.
// The footprint and roof returns are visible overhead. See docs/breeze-annex.md.
import {breezeAnnexSite} from './estate-annexes.js';

const [x,z,w,d]=breezeAnnexSite,front=z+d/2,left=x-w/2;
// Offset both edges of road 14 at their shared bend.
const lip=(x,k)=>253.9+(x+960.7)*k-5.87*Math.hypot(1,k);
const walk=x=>Math.max(lip(x,10.5/14.1),lip(x,12.1/13.5));
const grade=(x,z)=>.105+.13*Math.max(0,1-(walk(x)-z)/2.7);
const end=-947.4;
export function annexLift(X,Z){
  if(X< -970||X> -944||Z<224||Z>259)return 0;
  if(X<=end&&(X<=left||Z>=front)&&Z<=walk(X)+1e-7)return grade(X,Z);
  return 0;
}
export function annexClears(X,Z){
  return X>=-970&&X<=-943.8&&Z>=224&&Z<=259&&
    (Z<=241.1||X<=end+.6&&Z<=walk(X)+.45);
}
export function breezeAnnex({ground,box,solid,lin,buf}){
  const wall='#e6ddc9',trim='#f6eedc',steel='#4f595b',base='#b19e8b';
  const y=ground(x,z),top=y+7.38;
  // Recess the weathered roof inside the raised rim, retaining the
  // short projections midway along all four edges.
  box('plain',x,y-4.1,z,w,10.89,d,wall);
  box('plain',x,top-.59,z,w-.34,.06,d-.34,'#736e60');
  solid(x,z,w,d);
  for(const side of [-1,1]){
    const X=x+side*(w/2-.1),Z=z+side*(d/2-.1);
    box('plain',X,top-.59,z,.2,.59,d,trim);
    box('plain',x,top-.59,Z,w,.59,.2,trim);
    box('plain',X+side*.36,top-.9,z,1,.9,5.4,wall);
    box('plain',x,top-.9,Z,4.8,.9,1,wall);
    // Muted vertical returns and dark inset high lights. The slope
    // exposes more of the south and east walls than the north.
    box('plain',X+side*.135,top-1.15,z,.12,.19,d,base);
    box('plain',x,top-1.15,Z+side*.135,w,.19,.12,base);
    for(const s of [-1,1]){
      box('plain',X+side*.13,y-4,z+s*2.56,.24,10.55,.5,trim);
      box('plain',x+s*2.21,y-3,Z+side*.13,.42,9.55,.24,trim);
      box('plain',x+s*8.43,y-4,Z+side*.13,.58,10.55,.24,trim);
      const u=x+s*5.27;
      box('plain',u,top-3,Z+side*.113,4.24,1.25,.08,steel);
      for(let i=-1;i<=1;i++)box('metal',u+i*1.06,top-3,Z+side*.17,.071,1.25,.062,trim);
      box('plain',u,top-3.12,Z+side*.2,4.48,.12,.31,base);
    }
  }
  const h=ground(x,front)+.105;
  box('plain',x,h-.61,front+.055,3.87,4.18,.12,steel);
  box('metal',x,h-.56,front+.142,.057,4.13,.07,base);
  box('plain',x,h+3.57,front+.45,4.76,.17,1.5,trim);
  for(const side of [-1,1]){
    box('metal',x+side*.18,h+.81,front+.18,.055,.69,.08,trim);
    box('plain',x+side*5.28,y-4.1,front+.025,5.61,3.73,.09,base);
  }

  // Split only at a change of slope. The 12 m terrain grid starts
  // here at (-970,224), with diagonals running southwest to northeast.
  const cuts=[([u])=>u+958,([,v])=>v-236,([,v])=>v-248,
    ...[-734,-722,-710,-698].map(sum=>([u,v])=>u+v-sum)];
  const c=lin('#b8b2a6'),batch=buf('pave',x,z);
  function pave(poly,j=0){
    for(;j<cuts.length;j++){
      const offsets=poly.map(cuts[j]);
      if(Math.min(...offsets)>=-1e-7||Math.max(...offsets)<=1e-7)continue;
      const low=[],high=[];
      for(let i=0;i<poly.length;i++){
        const k=(i+1)%poly.length,a=poly[i],b=poly[k],u=offsets[i],v=offsets[k];
        if(u<=1e-7)low.push(a);
        if(u>=-1e-7)high.push(a);
        if(u*v<0&&Math.min(Math.abs(u),Math.abs(v))>1e-7){
          const p=a.map((t,n)=>t+(b[n]-t)*u/(u-v));
          low.push(p);high.push(p);
        }
      }
      pave(low,j+1);pave(high,j+1);
      return;
    }
    const points=poly.map(([u,v])=>[u,ground(u,v)+grade(u,v),v]);
    for(let i=2;i<points.length;i+=2){
      const q=[points[0],points[i-1],points[i],points[i+1]??points[i]];
      batch.quad(...q,[0,1,0],q.map(([u,,v])=>[u*.4,v*.4]),c);
    }
  }
  // A continuous outer walk follows both offsets of road 14. Its last
  // 2.7 m rise gently to the pavement, including beside the west wall.
  const bend=-960.7+(lip(-960.7,10.5/14.1)-lip(-960.7,12.1/13.5))/(12.1/13.5-10.5/14.1);
  for(const [a,b,v] of [[-970,left,224],[left,bend,front],[bend,end,front]]){
    const p=[a,walk(a)-2.7],q=[b,walk(b)-2.7];
    pave([[a,v],p,q,[b,v]]);
    pave([p,[a,walk(a)],[b,walk(b)],q]);
  }
}

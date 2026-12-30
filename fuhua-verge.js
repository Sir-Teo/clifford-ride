// The two palm rows beside the illuminated truss are outside the
// carriageway. The existing club lane is a separate, narrower road.
import {fuhuaGate,atFuhuaGate} from './fuhua-gate.js';
import {fuhuaEdges,fuhuaKerb} from './fuhua-paving.js';

// The 2.09 m verge includes the kerb and a continuous walking strip.
export const bedCentre=1.63,bedWidth=.9;
const starts=[[-877,-857.8],[-850.6,-837.3],[-826.4,-804]];
const stand=[-874.2,-866.9,-860.1,-847.7,-839.6,-824.7,-816.4,-807.7];

export function inFuhuaVerge({x,z,k},road){
  if(road&&atFuhuaGate(x,z,k)&&fuhuaKerb(road,-832))return true;
  if(z<=-890||z>=-790||x<584||x>614||!road||!fuhuaKerb(road,z))return false;
  const [left,right]=fuhuaEdges(z);
  return x>=left-3.35&&x<=right+3.1&&!(k===4&&x>right+1.1);
}

export function fuhuaVerge(site){
  const {roads,box,ground,rng}=site;
  if(!roads[245]||!fuhuaKerb(roads[245],-832))return [];
  const r=rng(832),items=[];

  for(let side=0;side<=1;side++){
    const dir=side===0?-1:1;
    for(const [a,b] of starts){
      const count=Math.ceil((b-a)/1.12);
      for(let i=0;i<count;i++){
        const d=(b-a)/count,z=a+(i+.5)*d,x=fuhuaEdges(z)[side]+dir*bedCentre;
        const y=ground(x,z);
        box('plain',x,y+.174,z,bedWidth,.29,d+.014,'#b6ad9b',.0305);
        box('plain',x,y+.455,z,bedWidth-.12,.039,d+.014,'#4d462f',.0305);
        for(const s of [-1,1]){
          const u=x+s*.19;
          const c=r()<.093?[3.4,.65,1.18]:r()<.52?[.82,1.02,.66]:[1.18,1.34,.97];
          items.push({x:u,z:z+s*.21,k:2,y:y+.48,s:.45+r()*.1,c,azimuth:6.28*r()});
        }
      }
    }
    for(const z0 of stand){
      const z=z0+r()-.5,x=fuhuaEdges(z)[side]+dir*bedCentre;
      const short=Math.abs(z+832)<12;
      items.push({x,z,k:1,y:ground(x,z)+.44,s:(short?.68:.8)+r()*.13,
        c:[.94+r()*.2,1.11+r()*.18,.88+r()*.12],azimuth:r()*6.28});
    }
    for(const z of [-869.8,-844.3,-813.1]){
      const x=fuhuaEdges(z)[side]+dir*1.4;
      items.push({x,z,k:3,y:ground(x,z)+.38,s:dir<0?0:Math.PI});
    }
  }
  // Five generic parked cars used to sit in moving traffic. Follow the
  // small angled group visible south of the span on the service side.
  for(const [x,z,s] of [[585.6,-858.6,3.17],[586.8,-823.47,.04],
    [613.36,-820.4,1.03],[613.39,-815.3,1.03],[613.42,-809.7,4.17]]){
    items.push({x,z,s,k:4});
  }
  if(site.solid&&site.sign&&site.cyl)items.push(...fuhuaGate(site));
  return items;
}

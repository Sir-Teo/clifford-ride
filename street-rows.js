// The planted rows of 学院路 and 福荫路, and the two great figs of 学院路.
// The imported survey spaces the school row evenly, every six or seven
// metres. The circles of May 2017 show spreading figs about ten metres
// apart, one in each island between the nose-in bays, with smaller mangoes
// along the fence behind them. See docs/street-canopy.md.
import {schoolBeds,besideBays} from './academy-front.js';

const figX=247.9,fenceX=254.04;     // in the beds, and just inside the fence

// Trunks measured by their bearings from two circles each where possible.
export const figSpots=[-391.2,-381.7,-351.5,-342,-331,-321.7,-312.2,
  -291.9,-281.8,-271.1,-261.5,-252,-242.5,-232,-221,-211.7,-202,-192,-181.2,
  -116.5,-105.7,-96.7,-88,-80.6,-71,-61.1,-52.6,
  -36.1,-27,-17,-7,4,12.3,20,25.1,32.8,42,50.3,56.8,64.8];
// Fence mangoes that a picture shows. The rest stand halfway between figs.
const fenceSeen=[-386,-356.6,-337,-326.5,-287,-277,-112];
const openings=[[-378,-358],[-309,-295],[-178,-119],[-50,-38]];
const open=z=>openings.some(([a,b])=>z>a&&z<b);

export const greatFig={x:248.1,z:-381.7};
export const banyan={x:249.9,z:-572.2};

export function fenceSpots(n){
  const halves=[];
  for(let i=1;i<figSpots.length;i++){
    const a=figSpots[i-1],b=figSpots[i],z=(a+b)/2;
    if(b-a<12&&b-a>7&&!open(z)&&!fenceSeen.some(s=>Math.abs(s-z)<4))halves.push(z);
  }
  const k=Math.min(halves.length,n-fenceSeen.length);
  const picked=Array.from({length:Math.max(0,k)},(_,i)=>halves[Math.floor((i+.5)*halves.length/k)]);
  return [...fenceSeen.slice(0,n),...picked].sort((a,b)=>a-b);
}

// The second row behind the fence of 福荫路, north of the garden that
// academy-back.js plants. It stands halfway between the surveyed trees of
// the front row, which the survey leaves alone there. Spots are inferred
// from the unbroken foliage in the circles of 2 May 2017.
export const fuyinSecond=[-540,-533.8,-514.7,-508.5,-502.9,-493.1,-482.1,-474.1,-467.6,-461.5,-455.1,-448.3,
  -441.2,-434.6,-427.8,-421.3,-414.6,-407.5,-400.1,-393.1,-353.1,-333.1,-320.5,-313.6];

// Bearings are good to a metre or two, the beds are fixed. Each fig goes to
// the nearest bed between the bays, and two share one only if it is long.
export function bedSpots(beds=schoolBeds(),beside=besideBays){
  const out=[];
  for(const z of figSpots){
    if(!beside(z)){
      if(out.every(o=>Math.abs(o-z)>4.4))out.push(z);
      continue;
    }
    let best;
    for(const [a,b] of beds){
      const m=Math.min(.8,(b-a)/2),v=Math.max(a+m,Math.min(b-m,z));
      if(out.every(o=>Math.abs(o-v)>4.4)&&(best===undefined||Math.abs(v-z)<Math.abs(best-z)))best=v;
    }
    if(best!==undefined&&Math.abs(best-z)<5)out.push(best);
  }
  return out.sort((a,b)=>a-b);
}

// Move the imported row to the pictured spots. No imported tree is
// dropped. Added ones bring their own turn, height and tint, so the draws of
// the seeded planting stay in step.
export function plantRows(items,roads){
  if(!roads.some(r=>r.n==='学院路'))return;
  for(const [i,z] of fuyinSecond.entries())items.push({k:0,x:403.6+.7*Math.sin(i*2.1),z,
    s:.95,stretch:1,azimuth:i*2.4%6.28,crown:1,c:[.58,.6,.54]});
  const front=items.filter(t=>t.k===0&&t.z>-397&&t.z<70&&(t.x>246.4&&t.x<251||t.x===254.04)&&t.y==null)
    .sort((a,b)=>a.z-b.z);
  const figs=bedSpots(),back=fenceSpots(Math.max(0,front.length-figs.length));
  for(let i=front.length;i<figs.length;i++){
    const t={k:0,s:1,stretch:1,azimuth:i*2.4%6.28};
    items.push(t);front.push(t);
  }
  const spots=[...figs.map(z=>({z,fig:true})),...back.map(z=>({z}))].sort((a,b)=>a.z-b.z);
  front.forEach((t,i)=>{
    const p=spots[i];
    if(!p)return;
    t.x=p.fig?p.z===-181.2?249.6:figX+.15*Math.sin(p.z*5):fenceX+.1*Math.sin(p.z*3);
    t.z=p.z;t.lift=0;delete t.crownPose;
    if(p.fig){
      t.crown=Math.abs(p.z-greatFig.z)<1.5?5:4;
      t.trunk=t.crown===5?.6:.4;
      if(t.crown===5)t.x=greatFig.x;
    }else{t.crown=1;t.s=.95}
  });
  // The banyan takes the place of the nearest surveyed tree.
  let near,far=4.5;
  for(const t of items)if(t.k===0){
    const d=Math.hypot(t.x-banyan.x,t.z-banyan.z);
    if(d<far){far=d;near=t}
  }
  if(!near)items.push(near={k:0,azimuth:0,stretch:1,c:[.58,.6,.54]});
  Object.assign(near,{...banyan,s:1.68,crown:5,lift:0,trunk:1.2,c:[.58,.6,.54]});
  near.crownPose={stretch:.9,azimuth:2.6};
  near.posed=true;                  // sized here, not by the row
}

// The stem of the banyan is a bundle of hanging roots that reached the soil
// and grew together, two to three metres through, with a second pillar to
// the north-west. Number and order of the roots are inferred.
export function banyanRoots({buf,ground}){
  const {x,z}=banyan,tau=Math.PI*2,bark=[[.155,.105,.078],[.2,.14,.1],[.115,.08,.06],[.17,.13,.095]];
  const root=(points,tint,sides=6)=>{
    const B=buf('plain',x,z),rings=points.map(([u,h,v,r],i)=>Array.from({length:sides+1},(_,k)=>{
      // The foot of a root widens and sinks into the bed.
      const a=k*tau/sides+.35*i*.3;
      return [x+u+r*Math.cos(a),ground(x+u,z+v)+h,z+v+r*Math.sin(a)];
    }));
    for(let i=1;i<points.length;i++)for(let k=0;k<sides;k++){
      const a=(k+.5)*tau/sides,wet=points[i-1][1]<.9?.62:1;
      B.quad(rings[i-1][k],rings[i][k],rings[i][k+1],rings[i-1][k+1],[Math.cos(a),0,Math.sin(a)],
        [[0,0],[0,1],[1,1],[1,0]],tint,undefined,[wet,1,1,wet]);
    }
  };
  for(let i=0;i<17;i++){
    const a=i*2.4,inner=i<7,R=inner?.5:.78+.2*Math.sin(i*5),c=Math.cos(a),s=Math.sin(a),r=inner?.3:.13+.07*Math.abs(Math.sin(i*3));
    const top=inner?4.6:3.6+.5*(i%4),out=inner?.42:.5+.25*Math.sin(i*1.7),turn=.25*Math.sin(i*2.3);
    root([[c*R*1.25,-.3,s*R*1.25,r*1.7],[c*R*1.06,.35,s*R*1.06,r*1.1],[c*R*.94,1.5,s*R*.94,r],
      [Math.cos(a+turn)*R*.86,2.7,Math.sin(a+turn)*R*.86,r*.86],[Math.cos(a+turn)*out,top,Math.sin(a+turn)*out,r*.55]],bark[i%4]);
  }
  for(let i=0;i<6;i++){
    const a=i*1.05,u=-.65+.24*Math.cos(a),v=-1.9+.24*Math.sin(a),r=.15+.05*(i%3);
    root([[u*1.03,-.3,v*1.06,r*1.6],[u,.4,v,r*1.05],[u+.06,2.2,v+.1,r*.9],[u+.1,4,v+.35,r*.75],[u-.1,5.8,v+.55,r*.5]],bark[(i+1)%4],5);
  }
}

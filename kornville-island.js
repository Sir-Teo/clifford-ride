// The south-east return in 康怡雅园. See docs/kornville-island.md.
import {bendFloor,bendHeight,bendPlant,bendGarden} from './kornville-bend.js';
import {gardenGate} from './kornville-gate.js';
import {kornvillePanel,kornvillePier} from './kangyi-stone.js';
import {border} from './huoli-greens.js';
import {straightAhead,speed20} from './aqu-corner.js';
import {trafficDisc} from './garden-traffic.js';

const X=-502.74,Z=730.49,gate=2.68,cover=[-499.64,734.29];

export function islandPlan(D){
  if(!D.kornvilleEntry?.innerCars||D.kornvilleEntry.islandCars||
    D.roads[1099]?.[5]?.slice(-4).join()!=='-5516,7112,-5153,7107'||
    D.roads[1104]?.[5]?.slice(-4).join()!=='-5477,7271,-5142,7459'||
    D.kangyi?.sites[173]?.row!=='M'||D.kangyi.sites[213]?.row!=='outer')return D;
  const paint=new Map(D.qiBays.paint);
  const islandCars=[[-5059,7316,4,157],[-5067,7356,4,123]];
  for(const [i,t] of islandCars.entries())
    paint.set(t,{parkModel:i?2:0,c:i?[.055,.054,.066]:[.042,.048,.054]});
  const items=D.items.map(t=>{
    const [x,z,k,s]=t;
    if(k===1&&x===-5051&&z===7368)return [-5053,7417,k,s];
    if(k===0&&x===-5009&&z===7332)return [-5006,7348,k,s];
    if(k===2&&x===-5015&&z===7277)return [x,7235,k,s];
    // Two trunks south of the gate sit back from the pavement. The
    // second is against the exposed plinth in the break in the hedge.
    if(k===0&&x===-4984&&z===7391)return [-5002,z,k,s];
    if(k===0&&x===-4983&&z===7467)return [-5016,z,k,s];
    if(k===2&&x===-4994&&z===7451)return [-5015,7419,k,s];
    if(k===2&&x>=-4995&&x<=-4994&&z>=7366&&z<=7553)return [-5015,z,k,Math.min(s,91)];
    return bendPlant(t);
  });
  return {...D,items:items.concat(islandCars),qiBays:{...D.qiBays,paint},
    kornvilleEntry:{...D.kornvilleEntry,islandCars}};
}

// Concrete between two existing drive ends. Each row gives z, outside
// edges, then the edges of the planted island. Keep the court clear of
// villa walls and private garage aprons on the diagonal return.
const rows=[
  [708.69,-515.47,-514.23],[709.18,-518,-511.7],[710.75,-532.94,-509.63],
  [712.72,-533.84,-507.96],[715.15,-534.24,-506.88,-517,-517],
  [715.7,-534.26,-506.73,-522.3,-514.55],[717.13,-534.09,-506.02,-525.72,-513.42],
  [719.65,-532.79,-505.57,-526.82,-512.76],[721.78,-530.83,-505.22,-526.13,-512.57],
  [724.48,-527.13,-504.98,-521.87,-512.72],[726.24,-524.72,-504.52,-517,-513.53],
  [726.71,-524.11,-503.57,-515.1,-515.1],[727.64,-522.73,X],[730.5,-519,X],
  [734.71,-515.66,X],[738.27,-515.02,-503.65],[739.37,-515.12,-506.43],
  [741.32,-516.57,-508.18],[743.34,-518.21,-510.84],[745.94,-514.37,-513.83]
];
// The outside paving widens into the pavement on 福怡路. Match the
// compact ribbon stations on both sides of the kerb cut.
const apron=[[725.97,-499.66,-497.52],[726.84,-499.83,-497.04],
  [727.58,-500.39,-496.65],[728.1,X,-496.36],[728.97,X,-495.86],
  [732.87,X,-495.86],[733.02,-499.78,-495.86],[733.23,-499.06,-495.86],
  [733.73,-498.52,-495.86],[734.36,-498.13,-495.86],[734.96,-497.97,-495.86]];

function spans(rows){
  const list=[];
  for(let i=1;i<rows.length;i++){
    const [a,l,r,m,n]=rows[i-1],[b,L,R,M,N]=rows[i];
    if(m==null||M==null)list.push([a,l,r,b,L,R]);
    else list.push([a,l,m,b,L,M],[a,n,r,b,N,R]);
  }
  return list;
}
const court=spans(rows),mouth=spans(apron);
const mix=(a,b,t)=>a+(b-a)*t;
export function islandLift(x,z){
  if(z>757)return bendHeight(x,z);
  if(z<708.69||z>745.94||x< -534.26||x> -495.86)return 0;
  if(x>X&&Math.hypot(x-cover[0],z-cover[1])<=.354)return .042;
  for(const [a,l,r,b,L,R] of x>X?mouth:court)if(z>=a&&z<=b){
    const v=(z-a)/(b-a);
    if(x>=mix(l,L,v)&&x<=mix(r,R,v))return x>X?.148:.115;
  }
  return 0;
}
export function islandCut(i,x,z,g){
  if(i===649)return g<.8&&x< -495&&z>727.1&&z<733.85;
  if(i===1099)return x> -534.32&&z>711;
  return i===1104&&x> -518.41&&z<745;
}
export function islandFloor({buf,ground}){
  bendFloor({buf,ground});
  const out=buf('lane',X,Z),stone=[.74,.733,.704];
  const slab=(q,n,c)=>out.quad(...q,n,q.map(([x,,z])=>[x*.22,z*.22]),c);
  for(const band of [court,mouth])for(const [a,l,r,b,L,R] of band){
    const across=Math.ceil(Math.max(r-l,R-L)/1.1);
    const along=Math.ceil(Math.hypot(b-a,Math.max(Math.abs(l-L),Math.abs(r-R)))/1.25);
    const p=(u,v,under=0)=>{
      const t=v/along,x=mix(mix(l,L,t),mix(r,R,t),u/across),z=mix(a,b,t);
      return [x,ground(x,z)+(band===court?.115:.148)-under,z];
    };
    for(let v=0;v<along;v++){
      for(let u=0;u<across;u++)
        slab([p(u,v),p(u,v+1),p(u+1,v+1),p(u+1,v)],[0,1,0],stone);
      for(const u of [0,across])
        slab([p(u,v),p(u,v+1),p(u,v+1,.24),p(u,v,.24)],[u?1:-1,0,0],[.4,.4,.37]);
    }
  }
}

function discs(W){
  const {box,cyl,solid,ground,sign}=W;
  const x=-514.88,z=716.07,y=ground(x,z),turn=Math.PI/2;
  const post=(x,y,z)=>{
    cyl('metal',x,y-.11,z,.035,3.04,'#364343',9);
    solid(x,z,.13,.13);
  };
  post(x,y,z);
  for(const [h,w,draw] of [[2.59,.72,straightAhead],[1.874,.68,speed20]]){
    trafficDisc(W,x+.049,y+h,z,turn,w*.5,'#777f7c');
    sign('',x+.074,y+h,z,turn,w,w,{draw,streetPlate:true,pixelsPerMetre:190,day:.05,glow:.16});
    for(const d of [-.14,.14])box('metal',x+.023,y+h+d,z,.043,.043,.435,'#626866');
  }
  // A red disc behind the bench. Its inscription cannot be resolved.
  const u=-520.77,v=724.04,b=ground(u,v);
  post(u,b,v);
  trafficDisc(W,u+.06,b+2.54,v,turn,.376,'#923447');
}

export function islandGarden(W){
  const {box,solid,ground}=W;
  kornvillePier(W,X,Z+gate);
  for(let i=1;i<=5;i++)kornvillePanel(W,X,Z+gate+i*4.08,0,4.08);
  gardenGate(W,X,Z,gate,.126,true);
  // Narrow drop bolt below the paired plates and the cast cover in
  // the grass outside the southern pier. Omit the loose bags beside it.
  box('metal',X+.062,ground(X,Z)+.105,Z-.061,.042,.97,.037,'#26262a');
  const [a,b]=cover,h=ground(a,b);
  W.cyl('metal',a,h-.073,b,.354,.111,'#806d5c',20);
  W.cyl('metal',a,h+.038,b,.316,.006,'#544b40',20);
  for(const side of [-1,1])box('metal',a,h+.044,b+side*.21,.12,.005,.032,'#372e28');
  border(W,[[X+.73,Z+gate+.18],[X+.73,742.22]],.84,.389);
  border(W,[[X+.73,747.63],[X+.73,753.57]],.84,.389);
  for(const [z,c] of [[720.11,'#1e5280'],[720.79,'#224a65']]){
    const x=-503.64,y=ground(x,z);
    box('metal',x,y-.03,z,.57,.83,.558,c);
    box('metal',x,y+.8,z,.59,.074,.58,'#34424b');
    solid(x,z,.57,.59);
  }

  // The low oval dark edge inside the white fence returns behind
  // the slatted seat. Keep the north and south drives unmarked.
  const rim=[[-524.86,717.51],[-521.53,716.25],[-515.64,716.06],[-514.19,717.84],
    [-513.54,720.21],[-513.61,723.8],[-514.62,725.69],[-516.54,725.41],[-521.41,723.47],
    [-525.51,721.13],[-525.87,719.92],[-524.86,717.51]];
  border(W,rim,1.11,.617,[.64,.87,.43]);
  // Round off the clipped corners, covering the mitres between panels.
  for(const [x,z] of rim.slice(1))box('hedge',x,ground(x,z)-.08,z,1.04,.768,1.04,[.686,.941,.443]);
  for(let j=1;j<rim.length;j++){
    const [x,z]=rim[j-1],[u,v]=rim[j];
    solid((x+u)/2,(z+v)/2,Math.hypot(x-u,z-v),1.09,Math.atan2(z-v,u-x));
  }
  const x=-519.64,z=725.39,y=ground(x,z)+.115,turn=-.37;
  const seat=(k,u,h,v,w,H,d,c)=>box(k,x+u*Math.cos(turn)+v*Math.sin(turn),y+h,z-u*Math.sin(turn)+v*Math.cos(turn),w,H,d,c,turn);
  for(const side of [-.65,.65]){
    seat('metal',side,-.172,0,.081,.613,.438,'#414040');
    seat('metal',side,.37,-.239,.062,.497,.067,'#414040');
  }
  for(let i=0;i<5;i++)seat('plain',0,.431,-.2+i*.1,1.771,.046,.09,'#93653e');
  for(let i=0;i<3;i++)seat('plain',0,.559+i*.116,-.226,1.77,.099,.04,'#976a47');
  solid(x,z,1.772,.524,turn);
  discs(W);
  bendGarden(W);
}

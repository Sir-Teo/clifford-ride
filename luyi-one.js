import {southRooms,southLintel,southCover} from './luyi-south.js';
import {firstLawn,bendPlant} from './luyi-first-east.js';
// 绿怡一街 and the paired entrances on 绿怡南路. See docs/luyi-one.md.
import {cuiyiHydrant} from './cuiyi-east.js';
import {firstStreet,southSeams as seams,southStair} from './luyi-streets.js';
import {courtProfile,courtShoulder} from './cuiyi-shoulder.js';
import {rowGardens} from './luyi-courts.js';
import {southWing,endGarden} from './luyi-seven.js';

export const first=courtProfile(585,'绿怡一街',firstStreet([-1015,582,1061,485]),
  [-59.25,-49.3,-35.55,-22.35,-13.43,-.15,12.1,22.05,42.47,60.13,71.08,88.73],
  [-57.1,-46.2,-32.15,-22.2,-9.95,0,12.25,22.15,43.47,61.13,75.65,86.15],[],4.7);
// Leave the narrow section behind the angled car for its tail. Keep the
// return at the eastern end free for people crossing the street.
first.left=-72;
first.right=95;
first.edge=x=>Math.min(4.69+Math.max(0,Math.min(.97,(x-66)*.35)),2.33+1.16*Math.min(x+72,95-x));
first.drains=[-67.8,-38.8,-16.3,6.1,32.3,55.3,81.2];
export const southAxis=x=>89+(x+91.6)*.2/207;

export function firstLift(x,z){
  if(x<first.left||x>first.right||z<50||z>56)return 0;
  const d=z-first.axis(x);
  return d>=2.24&&d<=first.edge(x)?.13:0;
}
export function firstCut(x,z,i){
  if(i===4)return z<southAxis(x)&&seams.some(u=>Math.abs(x-u)<1.32);
  return i===585&&x>=first.left&&x<=first.right&&
    (z>first.axis(x)||first.north.some(u=>Math.abs(x-u)<1.23));
}
export function firstGarden(x,z,X,Z){
  return Math.min(x,X)>-66&&Math.max(x,X)<96&&Math.abs(z-Z)<.4&&
    (z>=40.7&&z<42||z>55.7&&z<58||z>72&&z<74.5);
}

const places=new Map([[-55.1,-57.17],[-49.3,-46.73],[-27.2,-22.3],[-28.6,-31.8],
  [-4.3,-.71],[14.1,11.66],[19.2,21.2],[53.8,56.1],[79.6,75.85],[80.6,84.4]]);
// Carry the planting with the fitted frontage, leaving the outer gates
// and the gap between the east and middle blocks clear.
export function firstGardenPlant(t,bend=false){
  if(bend&&bendPlant(t))return;
  const {x,z,k}=t;
  // The canopy, paved entrance and parked car at the western bend.
  if(k===0&&x===-109.5&&z===35.8){t.x=-115.7;t.z=28.5}
  if(k===2&&x===-109.7&&z===34.3){t.x=-107.61;t.z=26.13}
  if(k===2&&x===-114.4&&z===32.1)t.z=29.47;
  if(k===2&&x> -91&&x< -88&&z>49&&z<53)t.z-=3.28;
  if(x< -72||x>97||z<42||z>84)return;
  if(k===3&&x===52.3&&z===83.6){t.x=56.8;return}
  if(k!==0&&k!==2)return;
  if(z>75&&z<82){
    if(k===0){
      if(places.has(x)){t.x=places.get(x);t.z=81.52;return}
    }
    const gate=seams.find(a=>Math.abs(x-a)<1.92);
    if(gate!==undefined){
      t.x=gate+(x<gate?-1:1)*(k===0?2.8:1.98);
      if(z<79)t.z=81.52;
    }
    return;
  }
  if(z>42.9&&z<47.1){
    const gate=first.north.find(a=>Math.abs(x-a)<1.6);
    if(gate!==undefined)t.x=gate+(x<gate?-1:1)*(k===0?2.2:1.67);
    if(x===96.1||x===96.7)return;
    t.z=first.axis(t.x)-(k===0?3.38:2.98);
  }else if(z>51.4&&z<56&&x>28){
    if(x<37){
      t.z=56.1+(z-54)*.69;
    }else if(x>93.4){
      t.x=96.86;t.z=54.88+(x-94)*.91;
    }else{
      t.x=x<66?x:x===74?74.11:x+1.69;
      t.z=first.axis(t.x)+first.edge(t.x)+(k===0?.59:.39);
    }
  }
}

export function firstCourt(l,ground){
  if(l?.type!=='row')return;
  const {cx,span,door:e}=l;
  const seam=southStair(l);
  if(seam!==undefined){
    const x=seam;
    const z=x< -40?78.2:78.9;
    // The two retained front doors share the gate on the party line.
    return {x,z,north:true,y:ground(x,z)+.056,scale:1.32,partner:cx>x,
      left:x-span,right:x+span,e,base:l.base,south:l.south,west:l.westEnd};
  }
  if(l.roadIndex!==585||l.street!==first.name)return;
  const north=e.nz>0,x=e.x;
  const z=north?first.axis(x)-4.86:Math.min(e.z-1.322,first.axis(x)+first.edge(x)+1.05);
  const c={north,x,z,left:cx-span/2,right:cx+span/2,y:ground(x,z)+.056,e,base:l.base,west:l.westEnd,moved:true};
  const length=Math.abs(e.z-first.axis(x))-(north?2.24:first.edge(x)-.12);
  const n=Math.ceil((length-e.run)/.96);
  c.path=Array.from({length:n+1},(_,j)=>[0,e.run-.08+(length-e.run+.08)*j/n,.8]);
  return c;
}

// The two walks turn along the front wall and meet behind the gateway.
// Only one of the houses supplies the common run from there to the kerb.
export function pairWalk(pad,c,ground){
  const {x,e}=c;
  const p=(u,v)=>[u,ground(u,v)+.055,v];
  const path=(x0,x1,z0,z1)=>{
    const n=Math.ceil((x1-x0)/1.3),m=Math.ceil((z1-z0)/1.21);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const X=k=>x0+(x1-x0)*k/n,Z=k=>z0+(z1-z0)*k/m;
      const q=[p(X(i),Z(j)),p(X(i),Z(j+1)),p(X(i+1),Z(j+1)),p(X(i+1),Z(j))];
      pad.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.6,z*.6]),[.81,.78,.71]);
    }
  };
  if(c.short){
    const dir=c.north?1:-1,turn=c.z-1.58*dir;
    const rect=(l,r,a,b)=>path(l,r,Math.min(a,b),Math.max(a,b));
    rect(e.x-.758,e.x+.758,e.z+.56*dir,turn);
    rect(...(c.partner?[x+.769,e.x+.758]:[e.x-.758,x-.769]),turn,turn+.876*dir);
    if(!c.partner)rect(x-.769,x+.769,turn,c.end);
    return;
  }
  // Place the street edge of each branch behind both gable piers,
  // whose backs lie 1.742 m inland from the gate line.
  const turn=c.z-3.091;
  path(e.x-.803,e.x+.803,e.z+e.run-.105,turn);
  path(...(c.partner?[x+.862,e.x+.803]:[e.x-.803,x-.862]),turn,turn+1.32);
  if(!c.partner)path(x-.862,x+.862,turn,southAxis(x)-4.95);
}

const white=[.842,.863,.845],silver=[.49,.496,.521],ink=[.018,.019,.021],
  grey=[.097,.113,.129],blue=[.028,.045,.307],red=[.309,.022,.031];
const northCars=[[-39.5,2,silver],[-33.5,1,grey],[-22.33,0,white],[-10.81,0,silver],
  [3.7,2,red],[10.8,0,white],[27,0,[.723,.531,.039]],[33.2,0,grey],
  [41.7,0,silver],[62.4,0,blue],[73.6,0,red],[87,0,ink],[93.3,0,silver]];
const laneCars=[[-64,0,white],[-51.3,0,grey],[-39.4,0,blue],[-16.8,2,silver],
  [-4.94,0,white],[6.34,0,ink],[17.54,0,silver],[30.7,0,red],[48.8,2,grey],
  [55,0,white],[68.35,0,grey],[80.82,2,white],[91.02,1,[.42,.395,.342]]];
export function firstGardens(W,rows){
  if(!first.fitted(W.roads[585])||W.roads[4]?.n!=='绿怡南路')return [];
  const courts=rows.map(l=>firstCourt(l,W.ground)).filter(c=>c&&!c.partner).sort((a,b)=>a.x-b.x);
  if(courts.length!==30)return [];
  courtShoulder(W,first);
  cuiyiHydrant(W,-53.34,81.54);
  firstLawn(W);
  const items=rowGardens(W,courts);
  for(const l of rows)if(l?.south){
    southRooms(W,l);
    if(l.south.id===487)southCover(W);
  }
  for(const c of courts){
    if(c.scale)stair(W,c);
    else if(c.right>93){
      endGarden(W,c,c.north?40.8:55.8,false);
      if(!c.north){
        southWing(W,c,55.85);
        blind(W,87.31,94.73,c.z,-1,'#795733');
      }
    }
  }
  // The service lane has a continuous, low canopy above the cars.
  for(const x of [-64.6,-43.98,-29.21,-18.3,-6.94,3.31,14.96,25.83,49.1,58.7]){
    const z=first.axis(x)+first.edge(x)+.524;
    items.push({x,z,k:0,s:.903,crown:1,azimuth:x,stretch:1.16,c:[.78,.912,.745]});
  }
  items.push({x:15.1,z:southAxis(15)-4.05,s:-.86,k:5,c:ink});
  for(const [x,parkModel,c] of laneCars)
    items.push({x,z:first.axis(x)+(x>80?3.8:3.36),s:x>90?-1.211:x>80?-1.344:1.579,k:4,parkModel,c});
  for(const [x,parkModel,c] of northCars)
    items.push({x,z:southAxis(x)-3.764,s:Math.PI/2-.001,k:4,parkModel,c});
  return items;
}

function stair(W,g){
  const {box,fits,ground}=W;
  const {x,z}=g,wall=x< -40?73.93:74.56,h=g.base;
  // Carry the reveals back to the measured wall. On the three stepped
  // pairs a fixed 88 cm deep stair left a gap behind the entrance.
  const trim='#e8e5d8',metal='#34372f';
  const back=g.south?Math.min(wall-.44,g.south.e.z-.049):wall-.44;
  box('plain',x,h-.21,(wall+.44+back)/2,3.19,12.74,wall+.44-back,trim);
  box('lobbyGlass',x,h+.05,wall+.486,1.302,11.93,.115,'#27413e');
  for(const s of [-1,1]){
    box('plain',x+s*.966,h-.11,wall+.53,.62,12.63,.263,trim);
    box('metal',x+s*.628,h+.12,wall+.56,.046,11.91,.06,metal);
    if(!g.south)for(let j=1;j<=3;j++){
      const u=x+1.985*s,y=h+j*3.1+.762;
      box('plain',u,y-.111,wall+.175,1.05,.111,.707,'#c7c3b3');
      fits.push([3,u,y+.344,wall+.133,0,1,1,[.813,.824,.771]]);
    }
  }
  for(let j=1;j<8;j++)
    box('metal',x,h+j*1.496,wall+.564,1.262,.071,.07,metal);
  box('plain',x,h+12.344,wall+.15,3.46,.302,1.144,'#f6f2e9');
  if(g.south)southLintel(W,x,h,wall);
  // Keystone and the raised bands following the edges of the pediment.
  const y=g.y;
  box('plain',x,y+3.59,z+.057,.283,.422,.159,'#f6f2e9');
  for(const s of [-1,1]){
    box('plain',x+s*1.228,y+2.692,z+.057,.585,.112,.135,'#c7c4b8');
    // The roadside hedge is clipped back from the path to the arch.
    const w=(g.right-g.left)/2-1.47,n=Math.ceil(w/1.4);
    for(let j=0;j<n;j++){
      const u=x+s*(1.47+(j+.5)*w/n);
      box('hedge',u,ground(u,z+1.014)-.061,z+1.014,w/n+.01,.66,.811,[.43,.61,.276]);
    }
  }
  if(x===-51.4)blind({box,ground},x+1.5,x+5.15,z,1,'#176b60');
  if(x===-27.2)blind({box,ground},x+1.5,x+9.8,z,1,'stripe');
  if(x===80.8)blind({box,ground},x+1.51,g.right-.19,z,1,'#795733');
}

// Low blinds in front of the glass. The rightmost garden has a run
// of split bamboo up to the corner pier, also seen from First Street.
function blind({box,ground},a,b,z,s,c){
  const x=(a+b)/2,w=b-a,h=ground(x,z),n=Math.ceil(w/.247);
  box('metal',x,h+3.055,z-.075*s,w+.066,.112,.224,'#4d4232');
  if(c==='stripe'){
    for(let i=0;i<n;i++)
      box('plain',a+(i+.5)*w/n,h+1.63,z+.024*s,w/n,1.428,.041,i%2?'#e3e5d6':'#264e42');
  }else{
    box('plain',x,h+1.497,z+.024*s,w,1.565,.049,c);
    for(let j=0;j<10;j++)
      box('plain',x,h+1.532+.156*j,z+.055*s,w,.024,.016,c==='#176b60'?'#226d60':'#684223');
  }
  for(let i=0;i<=3;i++)
    box('metal',a+w*i/3,h+.638,z-.022*s,.055,2.418,.144,'#494335');
}

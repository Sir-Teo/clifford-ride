// 绿怡一街 runs through the garden gap. Fit the road between both rows of
// four-storey houses, keeping the original junctions and carriageway width.
import {roadProfile,streetTints} from './road-wear.js';

const old='-1015,582,1061,485';
const line=[-1015,582,-975,577,-938,567,-836,514,-800,500,-760,494,-711,492,
  -413,490,490,489,939,486,1061,485];
export const firstStreet=B=>B.join()===old?line:B;
function axis(x){
  let i=2;
  while(line[i]<x*10&&i<line.length-2)i+=2;
  const a=line[i-2],b=line[i];
  return (line[i-1]+(line[i+1]-line[i-1])*(10*x-a)/(b-a))/10;
}

// Carry the generated north-side shrub and tree row with the kerb. Work on
// the runtime copy only. The door planner fits its walks against this row too.
export function firstPlant(t){
  const {x,z,k}=t;
  if((k!==0&&k!==2)||x< -94||x>102||z>60||z<42)return t;
  const d=z-(58.2-(x+101.5)*9.7/207.6);
  if((d> -4.35&&d< -2.85)||(x===-89.5&&z===52.6))
    t.z=axis(x)-(x< -80?3.48:k===0?3.28:2.95);
  // Two independent trunks at the west bend and by the lower garden wall.
  if(x===-29&&z===46.4)t.z=44.58;
  if(x===-79.5&&z===47.7)t.z=46.3;
  return t;
}

// These twelve survey outlines share six stairs facing 绿怡南路.
export const southSeams=[-51.4,-27.2,-5,17.2,52.3,80.8];
export function southStair(l){
  if(l?.roadIndex===4&&l.street==='绿怡南路')
    return southSeams.find(x=>Math.abs(Math.abs(x-l.cx)-l.span/2)<.15);
}

export const tenthAxis=x=>-213.4+(x+129.2)*.8/227.6;
// The south pour narrows against the last two garden walls.
const edge=x=>3.21-.24*Math.min(1,Math.max(0,(x-37)/33));
export function tenthCut(x,z,i){
  return i===593&&x>=-118&&x<=82&&z>tenthAxis(x);
}
export function tenthLift(x,z){
  if(x< -118||x>82||z< -212||z> -209)return 0;
  const u=z-tenthAxis(x);
  return u>=2.27&&u<=edge(x)?.13:0;
}

// The western panoramas show pairs of low exposed pipe runs beside the
// archways. Keep them against the plinth and out of the door openings.
function meters({ground,cyl,box},c,x){
  const side=c.north?1:-1,z=c.z+.218*side,y=ground(x,z);
  const iron='#48443c',bronze='#837152';
  for(const s of [-1,1]){
    const u=x+s*.312;
    cyl('metal',u,y-.08,z,.025,.714,iron,7);
    for(const h of [.21,.567])
      cyl('metal',u,y+h,z,.043,.046,bronze,7);
  }
  for(const [i,h] of [.346,.572].entries()){
    const u=x+(i?.115:-.115);
    box('metal',x,y+h,z,.669,.039,.039,iron);
    box('metal',u,y+h-.027,z,.146,.097,.092,bronze);
    cyl('metal',u,y+h+.066,z,.048,.015,'#c4b9a1',8);
    box('metal',x+(i?-.16:.16),y+h+.054,z,.095,.021,.035,'#775043');
  }
}

export function tenthShoulder(site,courts){
  const {roads,buf,ground,box,cyl,lin,drawDrain}=site,r=roads[593];
  if(r?.n!=='绿怡十街'||r.w!==4.6||r.p.join()!=='-129.2,-213.4,98.4,-212.6')return;
  const p=(x,u,h)=>[x,ground(x,tenthAxis(x)+u)+h,tenthAxis(x)+u];
  const C=lin(streetTints.service),code=roadProfile(r,10);
  const lip=buf('plain',-18,-211),grey=lin('#817c71'),uv=[[0,0],[1,0],[1,1],[0,1]];
  const riser=(a,b,A,B,n)=>lip.quad(p(a,b,-.08),p(A,B,-.08),p(A,B,.13),p(a,b,.13),n,uv,grey);
  riser(-118,2.27,-118,edge(-118),[-1,0,0]);
  riser(82,edge(82),82,2.27,[1,0,0]);
  const lane=buf('lane',-18,-211),gates=courts.filter(c=>!c.north);
  // Share the longitudinal joints and road grain with the original slab.
  // Tuck the inner lip below the lane to prevent flicker at the overlap.
  for(let j=0;j<=200;j++){
    const x=-118+j;
    if(j)riser(x-1,edge(x-1),x,edge(x),[0,0,1]);
    for(const u of [2.27,edge(x)]){
      const i=lane.v(...p(x,u,u===2.27?.125:.13),0,1,0,u,Math.hypot(x+129.2,tenthAxis(x)+213.4),...C);
      lane.C[4*i+3]=code;
      if(j&&u>2.27)lane.tri(i-3,i-2,i,i-3,i,i-1);
    }
  }
  // Leave the concrete flush in front of each porch. To the east the
  // garden wall itself nearly meets the parking shoulder.
  for(const c of gates){
    if(c.left>25)break;
    for(const [a,b] of [[c.left,c.x-1.12],[c.x+1.12,c.right]]){
      if(b-a<.36)continue;
      const n=Math.ceil((b-a)/1.32),w=(b-a)/n;
      for(let i=0;i<n;i++){
        const x=a+(i+.5)*w;
        box('plain',...p(x,3.278,-.017),w-.012,.25,.148,'#a49e90',-.00351);
      }
    }
  }
  for(const [north,x] of [[false,-106.37],[false,-99.24],[true,-99.6],[false,-92.05],[true,-86.41],[false,-77.65]]){
    const c=courts.find(g=>g.north===north&&g.left<x&&g.right>x);
    if(c)meters(site,c,x);
  }
  // Slots beside the southern parking row and the small round service
  // cover near the western gates. World.streetDrains serves the north.
  for(const x of [-107.87,-70.6,-29.87,11.1,46.33])
    drawDrain(buf('kerb',x,-210),(a,b)=>p(x+a,edge(x)-.625+b,.142));
  const x=-90.76;
  cyl('metal',...p(x,2.727,.124),.294,.021,'#48443c',18);
  cyl('metal',...p(x,2.727,.145),.251,.008,'#666155',18);
  for(const s of [-1,1])
    box('metal',...p(x+s*.158,2.727,.153),.035,.005,.074,'#272722');
}

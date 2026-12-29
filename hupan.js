import {poolTone,basinRing} from './hupan-basins.js';
import {poolside} from './hupan-poolside.js';
// Shared street, private gardens and entrances on 豪景西路.
import {MeshStandardMaterial,ShapeUtils,Vector2} from './lib/three.module.min.js';
import {dquPlants} from './dqu-plants.js';
import {fitHupan,laneX} from './hupan-site.js';
import {hupanEnv} from './hupan-kit.js';
import {hupanWest,hupanWestDoor} from './hupan-west.js';
import {hupanYard,hupanEast,hupanEastDoor,hupanEastGarage} from './hupan-east.js';
import {hupanRoof,hupanHeight} from './hupan-roofs.js';
import {hupanFurniture} from './hupan-furniture.js';
import {hupanTerrace} from './hupan-terrace.js';
import {hupanRoad} from './hupan-road.js';
import {hupanPaths} from './hupan-paths.js';
import {apronSurface,entryPlate} from './hupan-paving.js';
import {hupanTrees} from './hupan-trees.js';

const render='#e4e1d7',cap='#f7f4ea';
function approaches(local,s){
  const {block,quad,ground}=local;
  const {front:f,width:w,pitch,depth,foundation,base,x,z}=s;
  const west=f>0,b=depth/2,door=west?hupanWestDoor(s):hupanEastDoor(s);
  const car=west?-.19*w:hupanEastGarage(s),span=w*(west?.46:.35);
  const edge=u=>{
    const Z=z+f*u,X=laneX(Z)-f*2.90;
    return [u,ground(X,Z)+.15-base,f*(X-x)];
  };
  const top=west?s.garageY-.009:.018,reach=west?0:.24;
  const pave=apronSurface(local,s);
  const colors=['#e3d3bf','#cecbc1','#b9b6ae','#d9baa1','#cabeae'];
  const l=-pitch/2,r=pitch/2;
  // The stair is independent of the garage ramp. Lower the paving
  // beneath it so none of the treads disappear through the diagonal.
  const floor=Math.max(...[-1,1].map(d=>ground(s.facade,z+f*door+d)))+.125-base;
  const cuts=[l,car-span/2-.06,car-span/2+.02,car+span/2-.02,car+span/2+.06,
    door-1.015,door-.88,door+.88,door+1.015,r].sort((a,b)=>a-b);
  const height=u=>Math.abs(u-door)<.9?floor:top;
  for(let i=1;i<cuts.length;i++){
    const u=cuts[i-1],v=cuts[i];
    const a=[u,height(u),b+reach],d=[v,height(v),b+reach];
    const p=edge(u),q=edge(v);
    const offset=Math.abs((u+v)/2-car);
    pave([a,p,q,d],offset<span/2-.018?colors[s.index%5]:offset<span/2+.061?'#777671':'#b9b6ac');
    if(reach)pave([[u,a[1],b],a,d,[v,d[1],b]],'#d7d0c6');
    // Close the exposed edges where adjacent houses change grade.
    if(i===1||i===cuts.length-1){
      const [e,h]=i===1?[a,p]:[d,q];
      const bottom=([U,,V])=>[U,foundation,V];
      quad('plain',[e,h,bottom(h),bottom(e)],'#918877');
    }
  }
  const threshold=west?0:.074,landing=b+(west?.35:.93);
  block(door,foundation,(b+landing)/2,1.83,threshold-foundation,landing-b,'#d9caba','pave');
  const [,low,end]=edge(door);
  const drop=threshold-Math.min(low,floor);
  const count=Math.max(1,Math.ceil(drop/.168));
  const run=Math.min(.34,(end-landing-.12)/count);
  const rise=(threshold-(floor+(low-floor)*(landing+run*count-b-reach)/(end-b-reach)))/(count+1);
  for(let j=0;j<count;j++){
    const y=threshold-(j+1)*rise,v=landing+run*(j+.5);
    block(door,foundation,v,1.82,y-foundation,run,'#cdbfa9','pave');
    block(door,y-.033,v+run/2,1.86,.045,.05,'#dfd9c7','white');
  }
}

function pool({buf,lin,box,walls},s){
  const {p}=s.pool,h=s.base+s.deck;
  const tone=lin(poolTone(s));
  const water=buf('hupanWater',s.x,s.z),offset=water.nv;
  basinRing({buf,lin},s);
  for(const [x,z] of p)water.v(x,h+.033,z,0,1,0,x/5,z/5,...tone);
  for(const t of ShapeUtils.triangulateShape(p.map(([x,z])=>new Vector2(x,z)),[]))
    water.tri(...t.map(i=>i+offset));
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],length=Math.hypot(X-x,Z-z);
    const yaw=Math.atan2(z-Z,X-x);
    box('pave',(x+X)/2,h-.03,(z+Z)/2,length+.23,.195,.33,'#efdfc3',yaw);
    walls.push([x,z,X,Z]);
  }
}

function garden(env,s){
  const {block,walls}=env;
  const {outer,back,pitch,x,z,depth,front:f,foundation,deck,index}=s;
  const L=Math.abs(back-outer),b=-depth/2,mid=b-L/2;
  const [surface,tone]=hupanYard(s);
  block(0,foundation,mid,pitch-.06,deck-foundation,L,tone,surface);
  poolside(env,s);
  if(s.pool)pool(env,s);
  if(f>0)hupanTerrace(env,s);
  else{
    const n=Math.max(1,Math.ceil(-deck/.16)),run=Math.min(.32,3/n);
    for(let j=0;j<n;j++){
      const y=deck*j/n;
      block(0,deck-.04,b-run*(j+.5),s.width*.58,y-deck+.04,run,'#e2ded1','pave');
    }
  }

  // White perimeter walls and stone caps. Shared walls stop at the
  // passage openings. The two rows have opposite local U axes.
  const wall=(u,v,w,d,h)=>{
    block(u,foundation,v,w,h-foundation,d,render);
    block(u,h,v,w+.042,.069,d+.042,cap,'white');
  };
  wall(0,b-L,pitch-.08,.18,deck+1.76);
  walls.push([outer,z-pitch/2,outer,z+pitch/2]);
  function side(sign){
    wall(sign*f*pitch/2,mid,.178,L,Math.max(1.28,deck+1.91));
    const Z=z+sign*pitch/2;
    walls.push([outer,Z,back,Z]);
  }
  if(!s.start||s.index===0)side(-1);
  if(s.end&&s.group===5)side(1);
}

// The open parapets often carry a run of potted plants. Reverse U for
// the foliage helper, whose right-handed basis has +d facing out.
function terracePots({point,block,buf,rng},s){
  const {x,z,seed,width:w,depth:d,front:f,index:i}=s;
  const flower=(u,y,v,span,salt)=>dquPlants({s:0,y,d:0,w:span,buf,x,z,dx:0,dz:-f,
    point:(t,h,r)=>point(u-t,h,v+r),rng,seed:seed*71+salt});
  if(f>0){
    if(i%6!==2&&i%7!==1&&i%4!==3){
      const v=d/2-.157;
      block(w*.29,4.032,v,w*.35,.075,.324,'#d6d4c9','white');
      flower(w*.207,4.107,v,1.22,2);
      flower(w*.37,4.107,v,.87,3);
    }
    if(i%3!==0)flower(-.21*w,0,-d/2-1.27,1.41,9);
  }else if(i%5!==1){
    const u=-.31*w,v=d/2+.24,h=s.garageY+.43;
    block(u,-.125,v,2.38,h+.125,.466,'#a88c77');
    block(u,h,v,2.46,.068,.501,'#ddd4c3','white');
    flower(u-.6,h+.068,v,1.09,4);
    flower(u+.6,h+.068,v,1.16,5);
  }
}

export function makeHupan(env,records){
  const {ground,walls,tops,mats,waterMat,box}=env;
  const sites=Array.from(records,s=>fitHupan(s,ground));
  mats.hupanWater=new MeshStandardMaterial({normalMap:waterMat?.normalMap,
    normalScale:new Vector2(.29,.29),vertexColors:true,metalness:.1,roughness:.12});
  const trees=hupanTrees(sites);
  hupanRoad(env);
  for(const s of sites){
    const {base,p,front:f}=s,local=hupanEnv(env,s);
    tops.push({hupan:s,p,st:0,name:'',floors:s.levels,lo:base,top:base+(f>0?13.13:hupanHeight(s))});
    p.forEach((a,i)=>walls.push([...a,...p[(i+1)%p.length]]));
    if(f>0)hupanWest(local,s);
    else{
      hupanEast(local,s);
      hupanRoof(local,s);
      hupanFurniture(local,s,trees);
    }
    entryPlate(env,s,f>0?hupanWestDoor(s):hupanEastDoor(s),false);
    terracePots(local,s);
    approaches(local,s);
    garden(local,s);
  }
  hupanPaths(env,sites);
  for(const {x,z,y,hupanPlanter} of trees)if(hupanPlanter){
    const lo=ground(x,z)-.24;
    box('plain',x,lo,z,.96,y-lo,.96,'#aaa093');
    box('white',x,y-.06,z,1.02,.08,1.02,render);
    box('plain',x,y+.016,z,.89,.018,.89,'#494333');
  }
  return trees;
}

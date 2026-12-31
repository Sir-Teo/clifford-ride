// Build only the paths that come within range of the rotating street map.
// The 132 px disc is offset 18 px from the player at .95 px per metre.
import {villaWalks,huoliWalks,mingduWalks,lakeDecks} from './garden-paths.js';
import {palmBasin} from './nineteenth-garden.js';
import {huoliGateMap} from './huoli-gate.js';
import {binfenWalks} from './binfen-walk.js';
import {banshanWalks} from './banshan-garden.js';
import {yiyunWalks} from './yiyun-parking.js';
import {walkLinks} from './haiqing-walk.js';
import {parkRoute,parkBranch} from './park-walk.js';
import {lakeRoute,westApproach} from './lake-walk.js';
import {plazaPoint} from './lake-plaza.js';
import {pierPoint,dockRows,dockEnd,shortDock} from './lake-pier.js';

export function gardenMini(D,tops,mall,villas=villaWalks(D)){
  const layers=[];
  function add(p,ink,w=0,radius=0){
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,z] of p){
      if(x<l)l=x;if(x>r)r=x;if(z<t)t=z;if(z>b)b=z;
    }
    layers.push({p,ink,w,radius,l:l-radius,r:r+radius,t:t-radius,b:b+radius});
  }
  for(const district of [D.huoli,D.breeze])
    if(district)for(const p of district.pools)add(p,'#4a8fa6');
  for(const roof of tops)if(/^\d+[座栋]$/.test(roof.name))add(roof.p,'#577366');
  if(D.huoli){
    add(huoliGateMap.decks[1],'#a48d73');
    add(huoliGateMap.island,'#597f54');
  }
  const sand='#dfc6a5';
  for(const p of lakeDecks())add(p,sand);
  add([[384,860],[384,869.8]],sand,3);
  add([plazaPoint(40,0),plazaPoint(5,0)],sand,5);
  for(const s of dockRows)add([pierPoint(s,dockEnd(s)),pierPoint(s,18)],'#a48d73',1.8);
  const [a,b,l,r]=shortDock;
  add([pierPoint(a,l),pierPoint(b,l),pierPoint(b,r),pierPoint(a,r)],'#a48d73');
  add(lakeRoute,sand,2.7);
  add(westApproach,sand,4);
  add([[283,768]],sand,0,6.65);
  add(parkRoute,sand,2);
  add(parkBranch,sand,2);
  // A 4.2 m stroke remains a little over one CSS pixel on the phone HUD.
  function walks(lines){
    for(const {p,w} of lines)add(p,sand,Math.max(4.2,w));
  }
  if(D.huoli)walks(huoliWalks());
  if(D.banshan)walks(banshanWalks());
  if(D.yiyunCourt)walks(yiyunWalks());
  if(D.mingdu)walks(mingduWalks());
  if(D.haiqingWalk)walks(walkLinks());
  if(mall)walks(binfenWalks());
  walks(villas);
  if(D.aqu&&D.bqu){
    const [x,z,w,d]=palmBasin;
    add(Array.from({length:16},(_,i)=>[x+w*Math.cos(i*Math.PI/8),z+d*Math.sin(i*Math.PI/8)]),'#4a8fa6');
  }

  let lastX,lastZ;
  const visible=[];
  return (g,x,z)=>{
    const i=Math.round(x/24),j=Math.round(z/24);
    if(i!==lastX||j!==lastZ){
      lastX=i;lastZ=j;
      visible.length=0;
      // 158 m to the far edge, 12 m to the cell boundary and 3 m of stroke.
      for(const a of layers){
        if(a.l>i*24+174||a.r<i*24-174||a.t>j*24+174||a.b<j*24-174)continue;
        if(!a.path){
          const path=a.path=new Path2D();
          if(a.radius)path.arc(...a.p[0],a.radius,0,Math.PI*2);
          else path.moveTo(...a.p[0]);
          for(let k=1;k<a.p.length;k++)path.lineTo(...a.p[k]);
          if(!a.w)path.closePath();
        }
        visible.push(a);
      }
    }
    if(!visible.length)return;
    g.lineCap=g.lineJoin='round';
    for(const a of visible){
      if(a.w){
        g.lineWidth=a.w;g.strokeStyle=a.ink;g.stroke(a.path);
      }else{
        g.fillStyle=a.ink;g.fill(a.path);
      }
    }
  };
}

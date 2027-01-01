// Build only the paths that come within range of the rotating street map.
// The 132 px disc is offset 18 px from the player at .95 px per metre.
import {villaWalks,huoliWalks,mingduWalks,lakeDecks} from './garden-paths.js';
import {palmBasin} from './nineteenth-garden.js';
import {huoliGateMap} from './huoli-gate.js';
import {binfenWalks} from './binfen-walk.js';
import {banshanWalks} from './banshan-garden.js';
import {yiyunWalks} from './yiyun-parking.js';
import {walkLinks} from './haiqing-walk.js';
import {qianseLinks} from './qianse-paths.js';
import {plazaOutline} from './qianse.js';
import {parkRoute,parkBranch} from './park-walk.js';
import {lakeRoute,westApproach} from './lake-walk.js';
import {plazaPoint,reflectingRim} from './lake-plaza.js';
import {northLinks} from './lake-north-links.js';
import {southLinks,sandOutline} from './lake-south-links.js';
import {dockLinks} from './lake-dock-links.js';

export function gardenMini(D,tops,mall,villas=villaWalks(D)){
  const layers=[],tiles=new Map();
  // Group like strokes and consistently wound tower roofs in local tiles.
  // Each subpath starts with moveTo so openings remain gaps on the HUD.
  const roofInk='#577366';
  function add(p,ink,w=0,radius=0){
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,z] of p){
      if(x<l)l=x;if(x>r)r=x;if(z<t)t=z;if(z>b)b=z;
    }
    const key=(w||ink===roofInk)&&[ink,w,Math.floor(l/144),Math.floor(t/144)].join();
    const layer=key&&tiles.get(key);
    if(layer){
      layer.lines.push(p);
      layer.l=Math.min(layer.l,l);layer.r=Math.max(layer.r,r);
      layer.t=Math.min(layer.t,t);layer.b=Math.max(layer.b,b);
    }else{
      const a={lines:[p],ink,w,radius,l:l-radius,r:r+radius,t:t-radius,b:b+radius};
      layers.push(a);
      if(key)tiles.set(key,a);
    }
  }
  for(const district of [D.huoli,D.breeze])
    if(district)for(const p of district.pools)add(p,'#4a8fa6');
  for(const roof of tops)if(/^\d+[座栋]$/.test(roof.name))add(roof.p,roofInk);
  if(D.huoli){
    add(huoliGateMap.decks[1],'#a48d73');
    add(huoliGateMap.island,'#597f54');
  }
  const sand='#dfc6a5';
  for(const p of lakeDecks())add(p,sand);
  // Lay the court below the entire tile of approach paths.
  add(sandOutline,'#aa8861');
  add([[384,860],[384,869.8]],sand,4.2);
  const footway=(_w,_inset,p)=>add(p,sand,4.2);
  northLinks(footway);
  southLinks(footway);
  dockLinks((w,_inset,p)=>add(p,w<1?'#bb9e7d':sand,w<1?3:4.2));
  add([[268.5,398.3]],'#4a8fa6',0,8.92);
  add(reflectingRim.map(([d,u])=>plazaPoint(d,u)),'#4a8fa6');
  add([[237.84,697],...lakeRoute],sand,4.2);
  add([[237.75,762.6],...westApproach],sand,4.2);
  add([[283,768]],sand,0,6.65);
  add(plazaOutline(),'#aa8861');
  add(parkRoute,sand,4.2);
  add(parkBranch,sand,4.2);
  qianseLinks(footway);
  // A 4.2 m stroke remains a little over one CSS pixel on the phone HUD.
  function walks(lines){
    for(const {p,w,luyi,cuiyi,one,verge} of lines){
      if(verge){
        if((verge===8||verge===580)&&p.length>2)add(p,sand,1.4);
      }else add(p,sand,(luyi&&one||cuiyi)?2:Math.max(4.2,w));
    }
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

  let lastX,lastZ,lastFar;
  const visible=[];
  // reach is how far the picture extends. The default is the small disc.
  return (g,x,z,reach=158)=>{
    const i=Math.round(x/24),j=Math.round(z/24);
    const far=reach+16;
    if(i!==lastX||j!==lastZ||far!==lastFar){
      lastX=i;lastZ=j;lastFar=far;
      visible.length=0;
      // Past the far edge, 12 m to the cell boundary and 3 m of stroke.
      for(const a of layers){
        if(a.l>i*24+far||a.r<i*24-far||a.t>j*24+far||a.b<j*24-far)continue;
        if(!a.path){
          const path=a.path=new Path2D();
          for(const p of a.lines){
            if(a.radius)path.arc(...p[0],a.radius,0,Math.PI*2);
            else path.moveTo(...p[0]);
            for(let k=1;k<p.length;k++)path.lineTo(...p[k]);
            if(!a.w)path.closePath();
          }
          a.lines=null;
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

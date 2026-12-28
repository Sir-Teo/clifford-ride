import {horizonBed,horizonPlants} from './tianhu-entry.js';
import {onShoreWalk} from './shore-towers.js';
import {lowBlocks,gardenSteps} from './yihu-plan.js';
import {yihuDoors} from './yihu-low.js';
import {seg,spatialHash} from './navigation.js';

// Site coordinates follow the ground, with balconies projecting north
// towards 倚湖路. Keep the existing shade trees in the gaps between rows.
export function lowBlocked({x,z,k,s}){
  if(k>2)return false;
  if(k===2&&(x>138&&x<165&&z>909.6&&z<917.2||
    x>131.3&&x<137.2&&z>902&&z<911.6))return true;
  if(k===2&&(x>187&&x<211&&z>912.66&&z<917.2||
    x>245&&x<269&&z>913.3&&z<917.2||
    x>211&&x<245&&z>908&&z<916.9||x>219&&x<236&&z>894&&z<=908))return true;
  if(k===2&&(x>293.7&&x<317.3&&z>909.3&&z<917.2||
    x>344&&x<375.7&&z>906&&z<917.2||
    x>375.7&&x<396.2&&z>874.7&&z<917.2||
    x>382.8&&x<389.7&&z>922.5&&z<930))return true;
  if(horizonBed(x,z))return true;
  if(((x>105&&x<750&&z>670&&z<926)||(x>1235&&x<1500&&z>205&&z<480))&&onShoreWalk(x,z))return true;
  if(x>1303&&x<1312&&z>208&&z<213.5)return true;
  if(x<135||x>644||z<911||z>946)return false;
  return lowBlocks.some(b=>{
    const X=x-b.x,Z=z-b.z,c=Math.cos(b.a),t=Math.sin(b.a);
    const u=c*X+t*Z,v=-t*X+c*Z;
    const gap=k===2?1.05:3.1*(s||1)+.54;
    return Math.abs(u)<b.w/2+gap&&v> -b.d/2-2-gap&&v<b.d/2+gap;
  });
}

export function shorePaths(sites,ground,roads){
  const walks=[],index=spatialHash(6);
  function path(x,z,y,half,id,step){
    const r=roads[id];
    let hit=[Infinity];
    for(let j=1;j<r.p.length;j++){
      const p=seg(x,z,r.p[j-1],r.p[j]);
      if(p[0]<hit[0])hit=p;
    }
    const [d,X,Z]=hit,l=d-r.w/2-(r.s?2.1:.1),tx=(X-x)/d,tz=(Z-z)/d;
    const point=(u,v=0)=>[x+tx*u-tz*v,z+tz*u+tx*v];
    if(id===240)for(const v of [-half,0,half])
      y=Math.max(y,ground(...point(step,v))+.146);
    const h=(u,v=0)=>{
      const y0=ground(...point(u,v));
      const f=Math.min(1,Math.max(0,(u-step)/.64));
      return u<step?y:Math.max(y0+.05,(1-f)*(y-.08)+f*(y0+.072));
    };
    const w={x,z,id,tx,tz,half,l,h,point,step,y};
    walks.push(w);
    index.put(x-7,z-7,x+7,z+7,w);
  }
  for(const s of sites)for(const {x,z,base} of yihuDoors(s,ground))
    path(x,z,base+.005,.964,19,1.43);
  path(1307.15,211.21,ground(1307.15,211.21)+.12,2.44,240,.14);
  function lift(x,z){
    for(const w of index.get(x,z)){
      const X=x-w.x,Z=z-w.z,u=X*w.tx+Z*w.tz,v=Z*w.tx-X*w.tz;
      if(u>=0&&u<=w.l&&Math.abs(v)<=w.half)return Math.max(0,w.h(u,v)-ground(x,z));
    }
    return 0;
  }
  return {walks,lift};
}

// Warm stone flower stands with shallow clay bowls and planted rims.
function bowl({box,cyl,ball,ground,walls,rng},x,z,a,seed,plants){
  const y=ground(x,z),random=rng(seed);
  box('pave',x,y-.07,z,.542,.552,.542,'#a37c5f',a);
  box('plain',x,y+.067,z,.558,.044,.558,'#805e49',a);
  box('plain',x,y+.48,z,.597,.056,.597,'#d9baa0',a);
  cyl('plain',x,y+.535,z,.157,.206,'#a45033',14,.286);
  cyl('plain',x,y+.732,z,.298,.053,'#bd6b45',14);
  cyl('plain',x,y+.783,z,.268,.01,'#473322',14);
  for(let i=0;i<8;i++){
    const angle=i*2.4,r=.18*random();
    const X=x+r*Math.cos(angle),Z=z+r*Math.sin(angle);
    plants.push({x:X,z:Z,k:2,s:.118+.067*random(),y:y+.792,c:[1.17,1.44,.62]});
    if(i%2===0)ball('plain',X,y+.94+.05*random(),Z,.045,i?'#ce5c40':'#f9b049',.67);
  }
  for(const sign of [-1,1])
    walls.push([x-.28,z+sign*.28,x+.28,z+sign*.28],[x+sign*.28,z-.28,x+sign*.28,z+.28]);
}

export function shoreGardens(env,sites,paths){
  const {buf,lin,ground,rng}=env,plants=[];
  for(const w of paths.walks){
    const B=buf('pave',w.x,w.z),h=w.half;
    const p=(u,v,Y)=>{const [x,z]=w.point(u,v);return [x,Y??w.h(u,v),z]};
    const panel=(a,b,c,d,normal,col)=>{
      const uv=[a,b,c,d].map(([x,y,z])=>[x*.85,(z+y)*.85]);
      B.quad(a,b,c,d,normal,uv,lin(col));
    };
    for(const [u,v] of [[-h,-h+.092],[-h+.092,h-.092],[h-.092,h]]){
      const fill=v-u<.1?'#695347':w.id===19?'#cfab8e':'#cfcbc2';
      panel(p(0,u,w.y),p(w.step,u,w.y),p(w.step,v,w.y),p(0,v,w.y),[0,1,0],fill);
      panel(p(w.step,u,w.y),p(w.step,v,w.y),p(w.step,v),p(w.step,u),[w.tx,0,w.tz],'#786251');
      const n=Math.ceil((w.l-w.step)/.47);
      for(let j=0;j<n;j++){
        const a=w.step+(w.l-w.step)*j/n,b=w.step+(w.l-w.step)*(j+1)/n;
        panel(p(a,u),p(a,v),p(b,v),p(b,u),[0,1,0],fill);
      }
    }
    if(w.id===19)for(const sign of [-1,1]){
      const [x,z]=w.point(1.49,sign*1.31);
      bowl(env,x,z,Math.atan2(-w.tx,-w.tz),Math.round(101*x),plants);
    }
  }
  for(const s of sites){
    const r=rng(s.seed),c=Math.cos(s.a),t=Math.sin(s.a);
    const doors=yihuDoors(s,ground);
    if(s.index===1)plants.push({x:218.171,z:924.712,k:1,s:.49,stretch:.73,azimuth:.968});
    for(let u=-s.w/2+.67;u<s.w/2-.32;u+=.78){
      if(doors.some(p=>Math.abs(p.u-u)<1.99||
        gardenSteps(p.number,Math.sign(u-p.u))&&Math.abs(Math.abs(u-p.u)-3.559)<.982))continue;
      const v=-s.d/2-1.18-.12*r(),x=s.x+c*u-t*v,z=s.z+t*u+c*v;
      const k=r();
      plants.push({x,z,k:2,s:.47+.18*r(),c:k<.07?[2.82,.68,.41]:[.98,1.24,.71]});
      if(k>.84)plants.push({x:x-.1,z:z+.42,k:2,s:.92,c:[.69,1.12,.71]});
    }
  }
  horizonPlants(plants);
  return plants;
}

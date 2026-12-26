// Clipped verges along the E terraces and palm-lined courts near the lake.
import {equPoint} from './equ-site.js';
import {seg,spatialHash} from './navigation.js';
import {rng} from './world.js';

export function equGardens(sites,ground,roads,cars,paths){
  const plants=[],taken=spatialHash(8),limits=spatialHash(20);
  for(const i of [4,9,10,192,620,622,651,673,674,675,676,677,678,679,680,681,682,683]){
    const r=roads[i],w=r.w*.5+(r.s?2.1:0);
    for(let j=1;j<r.p.length;j++){
      const a=r.p[j-1],b=r.p[j],e=w+2;
      limits.put(Math.min(a[0],b[0])-e,Math.min(a[1],b[1])-e,
        Math.max(a[0],b[0])+e,Math.max(a[1],b[1])+e,{a,b,w});
    }
  }
  const tint=[[.67,1,.54],[.89,1.14,.63],[1.04,1.24,.72],[.93,1,.69]];
  function place(x,z,k,s,c){
    const r=k===2?s*.78:.69;
    if(!paths.clear(x,z,r)||limits.get(x,z).some(t=>seg(x,z,t.a,t.b)[0]<t.w+r+.1))return;
    if(k<2&&x>521&&x<537&&z>328&&z<352)return;
    if(cars.some(t=>{
      const X=x-t.x,Z=z-t.z;
      if(Math.abs(X)>4||Math.abs(Z)>4)return false;
      const cs=Math.cos(t.s),sn=Math.sin(t.s);
      return Math.abs(cs*X-sn*Z)<1.23+r&&Math.abs(sn*X+cs*Z)<2.63+r;
    }))return;
    if(taken.get(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<(t.k<2&&k<2?3.68:.71)))return;
    for(const a of sites){
      const X=x-a.x,Z=z-a.z;
      if(Math.abs(Z)>22||Math.abs(X)>a.w/2+10)continue;
      const cs=Math.cos(a.a),sn=Math.sin(a.a),m=k===2?r+.17:k===1?1.66:s*4;
      const u=Math.abs(X*cs+Z*sn),v=-X*sn+Z*cs;
      if(u<a.w/2+m&&v> -a.d/2-m&&v<a.d/2+m+(a.k==='T'?2.61:0))return;
    }
    const t={x,z,k,s,c};
    plants.push(t);
    taken.put(x-4,z-4,x+4,z+4,t);
    return true;
  }
  for(const s of sites){
    const roll=rng(s.seed+36);
    for(const side of s.side?[s.side]:[-1,1]){
      const edge=s.d/2+(s.k==='T'&&side>0?2.61:0);
      const at=(u,v)=>equPoint(s,u,side*(edge+v));
      for(let u=-s.w/2+.76;u<s.w/2;u+=4.2+3.4*roll()){
        const palm=roll()<(s.side?.16:.58);
        for(let j=0;j<3;j++){
          const v=2.6+j*.96;
          if(place(...at(u,v),palm?1:0,palm?.7+roll()*.25:.59+roll()*.21))break;
        }
      }
      for(let u=-s.w/2+.65;u<s.w/2;u+=6.5){
        const c=tint[Math.floor(roll()*tint.length)];
        if(roll()<.22)continue;
        for(let j=0;j<7&&u+.86*j<s.w/2-.32;j++)
          place(...at(u+j*.86,1.08),2,.49+roll()*.17,c);
      }
    }
  }
  return plants;
}

// The terrace photographs show short white plinths with black iron
// pickets, alternating with tall masonry posts by the open doorways.
export function terraceFences(s,doors){
  const spans=[],a=s.w/2,d=(s.d/2+.173)*s.side;
  const gap=s.k==='V'?.858:1.136;
  let edge=-a+.14;
  for(const u of [...doors.map(t=>t.u),a-.14+gap]){
    const width=u-gap-edge;
    if(width>.86){
      const bays=Math.ceil(width/3.55);
      for(let i=0;i<bays;i++){
        const l=edge+i*width/bays,r=edge+(i+1)*width/bays;
        spans.push({l,r,d,last:i===bays-1});
      }
    }
    edge=u+gap;
  }
  return spans;
}

export function drawTerraceFences({ground,box,walls,buf,lin},s,doors){
  const white='#eeeae0',edge='#d5d1c5',iron='#343438',dark=lin(iron);
  const c=Math.cos(s.a),t=Math.sin(s.a),uv=[[0,0],[0,1],[1,1],[1,0]];
  for(const {l,r,d,last} of terraceFences(s,doors)){
    const [x,z]=equPoint(s,(l+r)/2,d),a=equPoint(s,l,d),b=equPoint(s,r,d);
    const y=Math.max(ground(...a),ground(...b)),h=y+.567;
    const foot=Math.min(ground(...a),ground(...b))-.13;
    const B=buf('metal',x,z);
    walls.push([...a,...b]);
    box('plain',x,foot,z,r-l,h-foot,.174,white,-s.a);
    box('plain',x,h,z,r-l,.06,.218,edge,-s.a);
    for(const v of [.144,.914])
      box('metal',x,h+v,z,r-l,.037,.039,iron,-s.a);
    for(const [X,Z] of last?[a,b]:[a]){
      box('plain',X,foot,Z,.211,h-foot+1.09,.22,white,-s.a);
      box('plain',X,h+1.09,Z,.254,.076,.257,edge,-s.a);
    }
    const count=Math.max(2,Math.round((r-l-.19)/.142));
    for(let i=0;i<count;i++){
      const [X,Z]=equPoint(s,l+.095+(r-l-.19)*(i+.5)/count,d);
      // Crossed pickets retain a thin silhouette down the length of the lane.
      for(const [dx,dz] of [[c,t],[-t,c]]){
        const p=(u,v)=>[X+dx*u,h+v,Z+dz*u],normal=[-dz,0,dx];
        B.quad(p(-.012,.047),p(-.012,1.02),p(.012,1.02),p(.012,.047),normal,uv,dark);
        B.quad(p(-.033,1.017),p(-.004,1.105),p(.004,1.105),p(.033,1.017),normal,uv,dark);
      }
    }
  }
}

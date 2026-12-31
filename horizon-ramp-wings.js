// The two elevations flanking the garage between 1座 and 2座.
// Only their lower storeys and the north footway are clearly visible.
import {walk} from './horizon-ramp-walk.js';
import {drivePoint as p,C,S} from './horizon-drive.js';
import {bayFront} from './horizon-bays.js';
import {wingElevation} from './horizon-seven.js';
import {recessWall,rampCorner} from './horizon-recess.js';
const trim='#4a5353',cap='#e2e2db',unit=[[0,0],[1,0],[1,1],[0,1]];
const left=[[1264.9,284.5],[1275.5,280.4],[1277.3,285],[1287.6,280.9]];
const right=[[1273.6,297.4],[1284.7,299.7],[1285.7,294.8],[1296.5,297.1]];
export function rampFace(name,p,i){
  const two=name==='2座';
  if((!two&&name!=='1座')||!bayFront(name,p,9))return;
  if(!(two?right:left).every(([x,z],j)=>{
    const [a,b]=p[two?9-j:(10+j)%12];return a===x&&b===z;
  }))return;
  return ['rampWing','rampScreen','rampSlot'][two?8-i:(i+2)%12];
}
export function rampWall(W,p,i,base,top,compact,face){
  if(face!=='rampSlot')return recessWall(W,p,i,base,top,compact,true);
  const {x,z,L,pt,panel,orient,normal,window,flat}=wingElevation(W,p,i,base,i===6);
  const low=Math.min(W.ground(x,z),W.ground(...p[i+1]))-base-.48;
  const high=top-base,crown=high-7.6;
  panel(0,L,low,high,0,'#f1f1ee');
  panel(0,L,crown,high-1.4,.023,'#ffffff',W.buf('solarium',x,z),.023,3);
  // A single stack of narrow openings beside the white downpipes.
  const l=2.009,r=2.435;
  if(compact){
    const a=pt(l,15.5,.029),b=pt(r,15.5,.029);
    W.buf('compactTower',x,z).quad(...orient(a,b,pt(r,crown,.029),pt(l,crown,.029)),normal(a,b),
      [[.241,5],[.759,5],[.759,15],[.241,15]],[1.81,1.92,1.959],i*240+13);
    return;
  }
  for(const [y,d]of [[crown,.311],[high-.728,.571]]){
    flat(0,L,y,d,0,'#a7a6a1');
    panel(0,L,y,y+.149,d,cap);
  }
  for(let j=5;j<15;j++){
    const h=j*3.1;
    panel(l,r,h+.79,h+2.227,.031,'#8ea19d',window);
    panel(l-.074,r+.074,h+.704,h+.79,.093,cap);
  }
}
function openings(W,p,b,rev){
  // The dark opening is recessed beneath the screen, on its far
  // side. Stop the walk against the mapped wall at the reveal.
  const wall=i=>wingElevation(W,p,i,b,rev);
  const {panel,pt}=wall(rev?7:11);
  const [x,,z]=pt(3.159,0,.126),sill=W.ground(x,z)-b+.108;
  panel(2.321,4.024,sill-.088,sill+2.283,.061,'#585651');
  panel(2.405,3.954,sill,sill+2.196,.115,'#1b1e1e');
  panel(2.389,3.966,sill-.161,sill+.051,.13,'#8b857a');
  panel(2.266,4.115,sill+2.229,sill+2.302,.187,cap);
  // The grated wall to the side of 1座 is lower than its hall.
  const vent=(surface,l,r,h,H,count)=>{
    const {panel,pt,n,plain,orient,flat}=surface;
    // The tall return by the doorway has more widely spaced blades.
    // Seat both ends against the reveals and join the cap to the wall.
    panel(l-.052,r+.052,h-.052,h+H+.062,.052,'#454844');
    panel(l,l,h,h+H,.176,trim,plain,.052);
    panel(r,r,h,h+H,.052,trim,plain,.176);
    flat(l-.093,r+.093,h+H,.219,0,'#9b9a91');
    const pitch=H/count,tint=W.lin('#c9c9c2');
    for(let j=0;j<count;j++){
      const y=h+pitch*j;
      plain.quad(...orient(pt(l,y,.172),pt(r,y,.172),pt(r,y+.087,.121),pt(l,y+.087,.121)),
        [n[0]*.863,.505,n[2]*.863],unit,tint);
    }
    panel(l-.093,r+.093,h+H,h+H+.099,.219,cap);
  };
  if(!rev)vent(wall(10),8.08,11.124,sill+.914,1.172,10);
  const end=wall(rev?6:0);
  if(!rev)vent(end,.597,1.486,sill+.196,1.957,9);
  for(const h of [1.781,6.2,9.3,12.4]){
    const y=h+.711;
    end.panel(1.957,2.486,y-.064,y+1.493,.036,trim);
    end.panel(2.009,2.435,y,y+1.437,.064,'#839893',end.window);
    end.panel(2.006,2.438,y+1.18,y+1.216,.091,trim);
    end.panel(1.908,2.53,y-.139,y-.044,.142,cap);
  }
  end.panel(0,end.L,5.9,6.036,.112,cap);
}
export function rampGarden(W,plants){
  for(const [id,name,rev,base,h]of [[1148,'1座',false,27.59,-.209],[1150,'2座',true,24.41,.139]]){
    const b=W.D.buildings[id];
    if(b?.[1]!==17||b[3]!==name)continue;
    const p=W.pts(b[4]);
    if(!rampFace(name,p,rev?8:10))continue;
    rampCorner(W,p,rev,base,h);
    openings(W,p,base,rev);
    if(!rev)sideFootway(W,plants);
  }
}
function sideFootway({ground,buf,walls},plants){
  const paving=buf('pave',1268,287),stone=buf('plain',1268,287);
  const field=(row,t)=>{
    const [x,z]=row.at(-row.width+(.746+row.width)*t);
    return [x,ground(x,z)+row.h,z];
  };
  const edge=(a,b)=>{
    const x=b[0]-a[0],z=b[2]-a[2],L=Math.hypot(x,z);
    const foot=([x,y,z])=>[x,y-.241,z];
    stone.quad(a,b,foot(b),foot(a),[z/L,0,-x/L],unit,[.282,.286,.261]);
  };
  const row=s=>[field(s,0),field(s,1/3),field(s,2/3),field(s,1)];
  let a=row(walk[0]);
  for(let i=1;i<walk.length;i++){
    const b=row(walk[i]);
    for(let k=0;k<3;k++){
      const q=[a[k],a[k+1],b[k+1],b[k]];
      const shade=1.265+.076*Math.cos(i*3.659+k*7.81);
      paving.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.588,z*.588]),[shade,shade*1.109,shade*1.128]);
    }
    edge(b[0],a[0]);edge(a[3],b[3]);
    a=b;
  }
  const last=walk.at(-1);
  walls.push([...last.left,...last.right]);
  const put=(u,d,k,s,c,stretch=1)=>{
    const [x,z]=p(u,d);
    plants.push({x,z,k,s,c,stretch,azimuth:u*1.33+d});
  };
  put(7.374,4.06,5,Math.atan2(-S,-C),[.124,.045,.072]);
  const dark=[.526,.879,.452],pale=[1.967,1.808,1.487];
  put(7.62,7.313,0,.727,[1.152,1.376,.791],1.178);
  put(5.292,9.386,0,.512,pale);
  put(5.921,13.411,0,.471,pale);
  for(let j=0;j<8;j++)put(4.606,2.324+j*.523,2,.626,dark);
  for(let j=0;j<6;j++){
    put(7.523,-.893+j*.53,2,.96,dark);
    put(4.843,-.701+j*.626,2,.92,dark);
    put(8.671+j*.169,8.446+j*.635,2,.817,dark);
  }
  put(8.313,2.027,1,.696,[.581,.843,.431]);
  put(8.509,2.542,1,.652,[.648,.862,.494]);
  // Crowns overlap behind the lintel and screen the distant blocks.
  put(2.617,24.069,0,1.226,dark);
  put(-.607,26.131,0,1.317,[.602,.804,.388]);
  put(2.229,29.338,0,.895,dark);
}

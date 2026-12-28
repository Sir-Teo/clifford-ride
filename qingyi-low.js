import {lowOutlines,qingyiLowId,qingyiLanes} from './qingyi-site.js';

// Offset the inferred closed door clear of the old trees in each passage.
function entry(id,p){
  const edge=id===374?3:1,f=id===373?.5:.4,[x,z]=p[edge],[u,v]=p[(edge+1)%4];
  return {edge,f,x:x+(u-x)*f,z:z+(v-z)*f};
}
const height=7.75;
export function qingyiLowRoof(id,p,ground){
  const {x,z}=entry(id,p),lo=ground(x,z)+.13;
  return {p,lo,top:lo+height,st:1,name:lowOutlines.find(([i])=>i===id)[1],floors:2};
}

export function qingyiLows(W,compact){
  for(const [id] of lowOutlines){
    const b=W.D.buildings[id];
    if(qingyiLowId(b)!==id)continue;
    const p=W.pts(b[4]),key=p.join();
    const t=(compact||W.tops).find(r=>r.p[0][0]===p[0][0]&&r.p.join()===key);
    if(!t||t.name!==b[3]||t.st!==1||t.floors!==2||Math.abs(t.top-t.lo-height)>.011)continue;
    if(compact){
      W.tops.push({p});
      p.forEach((a,i)=>W.walls.push([...a,...p[(i+1)%4]]));
    }
    shell(W,t,entry(id,p));
  }
}

const uv=[[0,0],[1,0],[1,1],[0,1]];

// Small repeated vents based on the similarly proportioned low ends at
// 蝶舞轩. Neither the vent count nor the use of these rooms is known.
function shell({box,buf,ground,lin},{p,lo,top,name},door){
  const deck=buf('plain',door.x,door.z);
  const roof=top-.38,base=lo-1.2;
  deck.quad(...p.map(([x,z])=>[x,roof,z]),[0,1,0],uv,lin('#5a554d'));
  for(let i=0;i<4;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%4],L=Math.hypot(X-x,Z-z);
    const u=(X-x)/L,v=(Z-z)/L;
    const at=(s,y,o)=>[x+s*u-v*o,y,z+s*v+u*o];
    const block=(s,y,o,w,h,d,c)=>box('plain',...at(s,y,o),w,h,d,c,-Math.atan2(v,u));
    function panel(s,y,o,w,h,c){
      deck.quad(at(s-w/2,y,o),at(s+w/2,y,o),at(s+w/2,y+h,o),at(s-w/2,y+h,o),[-v,0,u],uv,lin(c));
    }
    panel(L/2,base,0,L,top-base-.19,'#e4e1d6');
    panel(L/2,base,.008,L,lo-base+.23,'#b3ada2');
    block(L/2,roof-.08,-.11,L+.012,.37,.28,'#eee9dd');
    block(L/2,top-.09,-.102,L+.14,.09,.39,'#c4ab92');
    const broad=L>15,front=i===door.edge;
    for(const s of broad?[.25,L*.49,L*.51,L-.25]:[.25,L-.25]){
      const start=front&&Math.abs(s-L*door.f)<1?lo+2.5:base;
      block(s,start,.05,.267,top-.32-start,.14,'#ece9dd');
    }
    for(const f of broad?[.108,.252,.4,.6,.748,.892]:[.18,.5,.82]){
      const s=L*f,over=front&&Math.abs(f-door.f)<.12;
      for(const h of [.46,2.2,4.22,6.24]){
        if(over&&h<4)continue;
        const H=h<1?.41:.91,w=broad?.92:1.14,y=lo+h-H/2;
        panel(s,y-.056,.022,w+.112,H+.112,'#b7aea0');
        panel(s,y,.036,w,H,'#353a38');
        const n=h<1?4:7;
        for(let k=0;k<n;k++)panel(s,y+(k+.18)*H/n,.05,w-.052,H/n*.43,'#827f74');
        if(h>1)block(s,y-.069,.048,w+.14,.056,.154,'#d2c9b9');
      }
    }
    if(!front)continue;
    const s=L*door.f,y=lo-.074;
    panel(s,y,.022,1.86,2.44,'#424b48');
    for(const sign of [-1,1]){
      panel(s+sign*.442,y+.06,.034,.855,2.32,'#61716e');
      block(s+sign*.086,y+.91,.072,.037,.235,.081,'#c2b8a6');
    }
    block(s,y+2.44,.24,2.15,.113,.57,'#cbc4b5');

    const depth=approach(door,u,v,name);
    const pad=buf('pave',door.x,door.z),steps=Math.ceil(depth/.8);
    const point=(side,j)=>{
      const [a,,b]=at(s+side*.97,0,depth*j/steps);
      return [a,ground(a,b)+.056,b];
    };
    for(let j=0;j<steps;j++)pad.quad(point(-1,j+1),point(1,j+1),point(1,j),point(-1,j),
      [0,1,0],uv,[.78,.75,.69]);
  }
}

function approach(door,u,v,name){
  const lane=qingyiLanes().find(t=>t.street==='青怡'+name.split('街')[0]+'街');
  const [[a,b],[c,d]]=lane.path,m=(d-b)/(c-a);
  return (b+m*(door.x-a)-door.z-u*(lane.width/2-.16))/(u+v*m);
}

// The compact and full entrances share the same short walks. Carry the
// riding height over the seam where the 10.3 m parking apron finishes.
const pads=lowOutlines.map(([id,name,ring])=>{
  const p=Array.from({length:4},(_,j)=>[ring[2*j]/10,ring[2*j+1]/10]);
  const door=entry(id,p),[a,b]=p[door.edge],[c,d]=p[(door.edge+1)%4];
  const l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l;
  return {...door,u,v,depth:approach(door,u,v,name)};
});
export function lowPad(x,z){
  if(x< -296||x> -288||z> -169||z< -489)return false;
  for(const p of pads){
    const a=x-p.x,b=z-p.z,len=b*p.u-a*p.v;
    if(len>=0&&len<=p.depth&&Math.abs(a*p.u+b*p.v)<=.97)return true;
  }
  return false;
}

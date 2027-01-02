import {westRing} from './wonderland-west-plan.js';
import {deckPart} from './wonderland-terrace.js';
// Approximate roof masses between the mapped tower pairs. Positions follow
// the aerial rectangles in figures 2–3. Their construction is inferred.
import {roofSupport,shoppingCentre} from './architecture.js';
import * as T from './lib/three.module.min.js';

const banks=[
  [332,-796,42,17],[408,-798,61,17],[526,-798,44,17],
  [330,-678,42,15],[412,-709,47,23],[525,-702,45,20],
];
const equipment=[[404,-836],[527,-821],[422,-681],[509,-675]];

export function deckPlan(mall,towers){
  const onRoof=roofSupport(deckPart(mall.p),{ux:1,uz:0});
  const bounds=towers.map(({p,lobby})=>{
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
    if(lobby){
      const {x,z,dx,dz,half}=lobby;
      for(const s of [-half,half]){
        xs.push(x+s*dx-dz*6);
        zs.push(z+s*dz+dx*6);
      }
    }
    return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  });
  const plan=[];
  function add(kind,x,z,w,d){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
    if(!onRoof(x,z,w/2+2,d/2+2)||
      bounds.some(([l,r,t,u])=>a<r+2.5&&b>l-2.5&&c<u+2.5&&e>t-2.5))return;
    plan.push({kind,x,z,w,d});
    bounds.push([a,b,c,e]);
  }
  for(const bank of banks)add('rooflight',...bank);
  // A seventh pale grid just south of the northwest ridge. The aerials
  // do not resolve beds along this one, so keep it out of the bed loop.
  add('rooflight',333,-758,42,17);
  for(const [x,z] of equipment)add('plant',x,z,20,6);
  for(const [x,z,w,d] of banks)for(const side of [-1,1]){
    for(let s=-w*.34;s<=w*.35;s+=13)add('bed',x+s,z+side*(d/2+6),8,2.3);
  }
  return plan;
}

// One continuous stone surface with drainage lines around tower bases and
// patterned surrounds. Keep the UV axes aligned on the whole podium.
export function deckPaving(ctx,towers,plan,rng){
  const r=rng(925);
  ctx.scale(4,4);
  ctx.translate(-250,890);
  ctx.fillStyle='#978f82';ctx.fillRect(250,-890,330,280);
  for(let j=0;j<140;j++)for(let i=0;i<165;i++){
    const grey=Math.floor(174+r()*15);
    ctx.fillStyle='rgb('+grey+','+(grey-5)+','+(grey-13)+')';
    ctx.fillRect(250+i*2,-890+j*2,1.94,1.94);
  }
  ctx.lineJoin='round';
  for(const {p} of towers){
    ctx.beginPath();p.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.closePath();
    for(const [w,c] of [[7,'#81776a'],[6.25,'#d9d2bb'],[4.9,'#bcae9c']]){
      ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();
    }
  }
  for(const {kind,x,z,w,d} of plan){
    ctx.strokeStyle='#8b8076';ctx.lineWidth=.5;
    ctx.strokeRect(x-w/2-.6,z-d/2-.6,w+1.2,d+1.2);
    if(kind==='bed')continue;
    ctx.strokeStyle='#e1dcc8';ctx.lineWidth=1.2;
    ctx.strokeRect(x-w/2-1.55,z-d/2-1.55,w+3.1,d+3.1);
  }
}

export function buildDeck(mall,towers,{box,buf,cyl,patchCanvas,texture,mats,plants,rng}){
  const y=mall.top-shoppingCentre.parapet+shoppingCentre.finish;
  const plan=deckPlan(mall,towers);
  const [canvas,g]=patchCanvas(1320,1120);
  deckPaving(g,towers,plan,rng);
  mats.deck=new T.MeshStandardMaterial({map:texture(canvas),roughness:.93});
  const B=buf('deck',410,-741),k=B.nv;
  const outline=deckPart(westRing(mall.p,true));
  const v=outline.map(([x,z])=>new T.Vector2(x,z));
  for(const [x,z] of outline)B.v(x,y,z,0,1,0,(x-250)/330,1-(z+890)/280,1,1,1);
  for(const f of T.ShapeUtils.triangulateShape(v,[]))B.tri(k+f[0],k+f[1],k+f[2]);
  // Metal caps and inner faces close the single-sided parapet above the slab.
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
    const a=Math.atan2(z-v,u-x),L=Math.hypot(u-x,v-z);
    box('plain',(x+u)/2,y-.03,(z+v)/2,L+.16,.98,.28,'#ddd4c8',a);
    box('metal',(x+u)/2,mall.top,(z+v)/2,L+.29,.085,.41,'#8f9795',a);
  }
  const r=rng(910);
  for(const {kind,x,z,w,d} of plan){
    box('plain',x,y,z,w,.58,d,'#dbcfb9');
    if(kind==='rooflight'){
      // A low, two-sided glazed ridge over the commercial gallery.
      const slope=Math.atan2(1.25,d/2),length=Math.hypot(1.25,d/2);
      for(const s of [-1,1]){
        const cz=z+s*d/4;
        box('foyer',x,y+1.155,cz,w-.18,.12,length,[.9,1,1.12],0,s*slope);
        const n=Math.ceil(w/2.5);
        for(let j=0;j<=n;j++)
          box('metal',x+(j/n-.5)*(w-.1),y+1.23,cz,.12,.13,length+.04,'#e3e6e1',0,s*slope);
        for(let j=1;j<=3;j++){
          const u=j/3;
          box('metal',x,y+1.86-u*1.25,z+s*d*.5*u,w,.12,.13,'#d3d6d1');
        }
        const G=buf('white',x,z),t=G.nv;
        for(const [a,b] of [[-d/2,.56],[0,1.85],[d/2,.56]])
          G.v(x+s*w/2,y+b,z+a,s,0,0,0,0,.46,.54,.55);
        G.tri(t,t+1,t+2);
      }
      box('metal',x,y+1.84,z,w+.16,.18,.45,'#e7e2d8');
    }else if(kind==='plant'){
      for(let i=-2;i<=2;i++){
        const u=x+3.65*i;
        box('metal',u,y+.58,z,2.9,1.5,3.9,'#c6c6bc');
        for(const a of [-.92,.92]){
          cyl('metal',u,y+2.08,z+a,.81,.08,'#3d4546',12);
          cyl('metal',u,y+2.16,z+a,.2,.09,'#9e9c93',8);
          for(let j=-2;j<=2;j++)box('metal',u+j*.27,y+2.17,z+a,.045,.04,1.2,'#a8a9a0');
        }
      }
    }else{
      box('hedge',x,y+.58,z,w-.25,.5,d-.28,'#81a64d');
      for(let j=-3;j<=3;j++)plants.push([x+j,z+(r()-.5),y+.94,.54+r()*.3,
        r()<.12?[2.65,.36,.68]:[.91,1.34,.75]]);
    }
  }
}

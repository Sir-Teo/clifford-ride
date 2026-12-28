// Louvred elevations near 蝶舞八街 and 康怡三街.
// Source tags, grille pitch and projection uncertainty in docs/diewu-ends.md.
import {endRail} from './kangyi-ends.js';
import {endIds,louvredEnd} from './diewu-site.js';

const ids=[1062,1063];
const gate=id=>id===966?[-439.788,616.672]:id===993?[-177.188,655.772]:id===1062?[-440.6,283.565]:[-183.3,281.541];

export function endRoof(id,p,ground){
  const lo=ground(...gate(id))+.14;
  return {p,lo,top:lo+8.5,st:1,name:'',floors:4};
}

// Keep both northern doorways, the braced canopy and the path clear.
const planting=[
  [-4407,2757,0,-4382,2779],[-4420,2763,2,-4430,2785],
  [-4401,2763,2,-4381,2798],[-1773,2783,0,-1732,2755],
  [-1851,2770,1,-1889,2786],[-1843,2757,2,-1859,2790],
  [-1836,2773,2,-1858,2804],[-1850,2782,2,-1876,2776]
];

export function endPlanting(D){
  if(D.endPlanting||!ids.every(i=>louvredEnd(D.buildings[i])===i)||
    D.roads[484]?.join()!=='7,5.5,0,0,,-4553,2722,-1746,2706')return D;
  const at=new Map(planting.map(t=>[t[0]*65536+t[1],t]));
  let n=0;
  const items=D.items.map(t=>{
    const target=at.get(t[0]*65536+t[1]);
    if(!target||t[2]!==target[2])return t;
    n++;
    return [...target.slice(3),...t.slice(2)];
  });
  return n===planting.length?{...D,items,endPlanting:true}:D;
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
const white='#edeae0',steel='#414949';

export function diewuEnds(W,compactRoofs){
  const {D,pts}=W;
  for(const id of endIds){
    const b=D.buildings[id];
    if(louvredEnd(b)!==id)continue;
    const p=pts(b[4]),key=p.join();
    const t=(compactRoofs||W.tops).find(t=>t.p[0][0]===p[0][0]&&t.p.join()===key);
    if(!t||t.st!==1||t.floors!==4||Math.abs(t.top-t.lo-8.5)>.01)continue;
    if(compactRoofs){
      W.tops.push({p});
      for(const [i,a] of p.entries())W.walls.push([...a,...p[(i+1)%p.length]]);
    }
    shell(W,id,t);
    approach(W,id);
    if(id===1063)leanTo(W,t.lo);
    if(id===966||id===993)endRail(W,id);
  }
}

function shell(W,id,{p,lo,top}){
  const {box,buf,lin}=W,base=lo-1.65;
  const [x0,z0]=p.at(-1),[x1,z1]=p.at(-3);
  const cx=(x0+x1)/2,cz=(z0+z1)/2,slab=buf('plain',cx,cz);
  const vertex=([x,z])=>slab.v(x,top-.48,z,0,1,0,0,0,...lin(id===1063||id===993?'#565459':'#88796a'));
  const first=slab.nv;
  vertex([cx,cz]);
  p.forEach(vertex);
  for(let i=0;i<p.length;i++)slab.tri(first,first+1+i,first+1+(i+1)%p.length);

  // Keep the short cut on the western ring. The wall and parapet
  // follow its exact corner, while each grille stack has one datum.
  const face=(a,b)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),u=dx/l,v=dz/l;
    const at=(s,y,o)=>[a[0]+u*s-v*o,y,a[1]+v*s+u*o];
    const block=(s,y,o,w,h,d,c,m='plain')=>box(m,...at(s,y,o),w,h,d,c,-Math.atan2(v,u));
    const panel=(s,y,o,w,h,c)=>slab.quad(at(s-w/2,y,o),at(s+w/2,y,o),
      at(s+w/2,y+h,o),at(s-w/2,y+h,o),[-v,0,u],uv,lin(c));
    panel(l/2,base,0,l,top-.48-base,white);
    block(l/2,top-.49,-.119,l+.016,.357,.255,'#e8e2d5');
    block(l/2,top-.153,-.07,l+.095,.153,.411,'#a95f43');
    block(l/2,top-.244,-.04,l+.07,.088,.30,'#d5c4ad');
    if(l<2)return;
    const end=Math.abs(v)>.8,north=u<-.8;
    const ribs=end?[.4,l-.4]:[.35,l/2-.19,l/2+.19,l-.35];
    for(const s of ribs)block(s,base,.072,.31,top-base-.271,.181,'#e3e1d7');
    // Four stacks are visible in the paired May views at 康怡三街.
    const slots=end?(id===966||id===993?[.137,.38,.62,.863]:[.21,.5,.79]):[.108,.232,.36,.64,.768,.892];
    for(const [j,f] of slots.entries()){
      const s=north&&j===3?l*.59:l*f,w=end?1.11:.86;
      const door=north&&(id===1063?j===1||j===3:j===2)||u>.8&&j===4;
      for(const [k,h] of [.48,2.91,4.98,7.05].entries()){
        if(door&&k<2||!k&&j%2===1)continue;
        const y=lo+h-(k?.49:.27),H=k?.98:.54;
        panel(s,y-.05,.021,w+.1,H+.1,'#b5b2a9');
        panel(s,y,.034,w,H,'#323332');
        // Thin blade faces stay legible at street height using a
        // fraction of the triangles of closed boxes on every slat.
        const rows=k?8:5;
        for(let b=0;b<rows;b++)panel(s,y+(b+.17)*H/rows,.047,w-.054,.056,b%2?'#78756d':'#807c74');
        block(s,y-.061,.056,w+.15,.063,.146,'#bfb8a9');
      }
      if(door){
        const [x,,z]=at(s,0,0),threshold=W.ground(x,z)+.078;
        panel(s,threshold,.03,1.68,2.67,'#807c74');
        panel(s,threshold,.05,1.51,2.5,steel);
        for(const sign of [-1,1]){
          panel(s+sign*.381,threshold+.06,.075,.712,2.37,'#596969');
          block(s+sign*.065,threshold+.93,.105,.032,.259,.069,'#bbb8ab','metal');
        }
        block(s,threshold+2.67,.341,1.94,.106,.72,'#afa797');
        panel(s+1.114,threshold+1.58,.047,.317,.21,'#867e68');
      }
    }
    if(!end)for(const s of [l*.20,l*.80])block(s,top-.475,-.83,.216,.392,1.36,'#d4cbbc');
  };
  p.forEach((a,i)=>face(a,p[(i+1)%p.length]));
}

// The short southern pads end in the garden. Route from the longer
// north path to its own lane, including the unnamed lane north of 三街.
export function endApproach(id){
  if(!endIds.includes(id))return;
  const [x]=gate(id);
  if(id===966)return {x,z:610.95,road:489};
  if(id===993)return {x,z:649.77,road:490};
  return {x,z:id===1063?273.47:274.93,road:484};
}
function approach({ground,buf},id){
  const {x,z:start}=endApproach(id),z=gate(id)[1],east=id===1063;
  const Q=buf('pave',x,z);
  function pad(x0,x1,z0,z1){
    const point=(a,b)=>[a,ground(a,b)+.057,b],steps=Math.ceil(z1-z0);
    for(let i=0;i<steps;i++){
      const u=z0+(z1-z0)*i/steps,v=z0+(z1-z0)*(i+1)/steps;
      Q.quad(point(x0,v),point(x1,v),point(x1,u),point(x0,u),[0,1,0],uv,[.82,.81,.765]);
    }
  }
  // Only a landing at the south door. No paved lane is established there.
  if(id===966||id===993){
    const [u,v]=id===966?[-437.246,629.546]:[-174.646,668.646];
    pad(u-1.19,u+1.19,v-.1,v+1.74);
    pad(x-1.26,x+1.26,start,z+.09);
    return;
  }
  const [u,v]=east?[-176.77,294.48]:[-438.42,296.48];
  pad(u-1.19,u+1.19,v-.12,v+1.74);
  pad(x-1.26,x+1.26,start,east?278.24:z+.09);
  if(east)for(let i=0;i<6;i++)pad(-185.4+i*2.1,-183.3+i*2.1,278.24,281.7);
}

function leanTo({ground,box,solid,walls},lo){
  const z=278.53,y=lo+2.47;
  box('plain',-179.18,y,z+1.36,12.53,.109,3.43,'#495965',0,-.05);
  for(let i=0;i<43;i++)box('metal',-185.28+i*.29,y+.106,z+1.36,.047,.024,3.42,'#748089',0,-.05);
  box('metal',-179.18,y-.126,z-.338,12.56,.149,.138,steel);
  for(let i=0;i<=3;i++){
    const x=[-185.13,-181.51,-178.32,-173.47][i],g=ground(x,z);
    box('metal',x,g-.1,z,.107,y-g+.097,.119,steel);
    solid(x,z,.12,.12);
    box('metal',x,y-.133,z+1.4,.095,.105,3.4,steel,0,-.05);
    for(const sign of [-1,1])if(sign<0?i:i<3)
      box('metal',x+sign*.362,y-.364,z,.851,.059,.068,steel,0,0,sign*.545);
  }

  // Eastern boundary seen from the avenue, behind clipped planting.
  const x=-171.42;
  for(let i=0;i<6;i++){
    const a=274.34+i*4.44,g=ground(x,a);
    box('plain',x,g-.215,a,.324,1.612,.324,white);
    box('plain',x,g+1.396,a,.486,.086,.486,'#bdbbb2');
    box('plain',x,g+1.48,a,.565,.118,.565,white);
    if(i===5)break;
    const b=a+4.44,G=ground(x,b),rise=G-g;
    box('plain',x,Math.min(g,G)-.23,(a+b)/2,.227,.409,4.44,'#c0b9ab');
    for(const h of [.31,1.26])
      box('metal',x,(g+G)/2+h,(a+b)/2,.044,.045,4.44,steel,0,-Math.atan2(rise,4.44));
    for(let j=1;j<=22;j++){
      const f=j/23;
      box('metal',x,g+f*rise+.143,a+4.44*f,.026,1.22,.026,steel);
    }
    walls.push([x,a,x,b]);
    for(let k=0;k<4;k++){
      const X=x+.81,Z=a+1.11*(k+.5);
      box('hedge',X,ground(X,Z)-.11,Z,.91,i?.68:.94,1.146,i?'#547445':'#883451');
    }
  }
}

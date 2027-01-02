// The villa side of 学院路: kerb, low bed, clipped bushes and wire fence.
// Data and sources are in xueyuan-edges.js.
import {clippedHedge} from './street-hedge.js';
import {looseStrip,tones} from './loose-planting.js';
import {edges,centre,west,westTrees,clumps,lowBeds,lamps} from './xueyuan-edges.js';
import {matureTrees} from './garage-front.js';

const leaf=[.30,.43,.13],bush=[.2,.33,.09],up=[0,1,0];
const sunny=[.33,.47,.115],shady=[.17,.31,.07];
const chunk=(a,b,l,fn)=>{const n=Math.max(1,Math.round((b-a)/l));for(let i=0;i<n;i++)fn(a+(b-a)*i/n,a+(b-a)*(i+1)/n)};

function kerb(W){
  const {buf,ground,lin,roads,roadY}=W,y=roadY(roads[192].c),tone=lin('#a9a59a'),face=lin('#8d897f');
  const {from,to,slab,kerb:back}=west;
  const edge=z=>5.5+(slab-5.5)*Math.max(0,Math.min(1,(z-from)/4,(to-z)/4));
  const run=(a,b)=>chunk(a,b,W.compact?6:3,(z,Z)=>{
    const p=(v,o,h)=>{const x=centre(v)-edge(v)-o;return [x,ground(x,v)+y+h,v]};
    const B=buf('kerb',centre(z)-slab,z),w=back-slab,u=(Z-z)*.5,k=.9+.16*Math.sin(z*2.7);
    const top=tone.map(c=>c*k),front=face.map(c=>c*k);
    B.quad(p(Z,0,-.03),p(z,0,-.03),p(z,.012,.105),p(Z,.012,.105),[1,0,0],[[u,0],[0,0],[0,.15],[u,.15]],front);
    B.quad(p(Z,.012,.105),p(z,.012,.105),p(z,w,.11),p(Z,w,.11),up,[[u,.15],[0,.15],[0,.3],[u,.3]],top);
    B.quad(p(z,w,.11),p(z,w,-.25),p(Z,w,-.25),p(Z,w,.11),[-1,0,0],[[0,0],[0,.3],[u,.3],[u,0]],front);
  });
  run(from,-402.1);run(-387.9,to);
}

function planting(W){
  const {ground}=W,line=(o,h)=>(a=>t=>{const z=a+t,x=centre(z)-o;return [x,ground(x,z)+h,z]});
  for(const [lo,hi] of lowBeds)chunk(lo,hi,16,(a,b)=>{
    clippedHedge(W,z=>centre(z)-8.17,a,b,.92,.44,leaf);
    looseStrip(W,line(7.98,.2)(a),b-a,[1,0],{h:.4,w:.42,tone:sunny,seed:Math.round(a)+700});
    if(!W.compact)looseStrip(W,line(8.3,.34)(a),b-a,[1,0],{h:.34,w:.3,tone:sunny,seed:Math.round(a)+720});
  });
  for(const [h,...row] of clumps)for(let i=0;i<row.length;i+=2){
    const a=row[i],b=row[i+1],n=row[i]*12.9898,r=Math.abs(Math.sin(n)),o=9.12+.12*Math.sin(n*3),H=h*(.93+.13*r),w=.88+.2*r;
    const tint=r>.72?[.27,.36,.1]:bush;
    clippedHedge(W,z=>centre(z)-o,a,b,w,H,tint);
    const tone=r>.72?sunny:shady;
    looseStrip(W,line(o-w*.3,H*.62)(a),b-a,[1,0],{h:H*.42,w:.34,tone,seed:Math.round(-a*10)});
    if(!W.compact)looseStrip(W,line(o-w*.34,H*.2)(a),b-a,[1,0],{h:H*.45,w:.3,tone,seed:Math.round(-a*10)+5,gaps:.15});
  }
}

// Galvanised chain link on thin posts, a few of them leaning.
function wire(W){
  const {ground,buf,lin,cyl,beam,V}=W,mat=W.mats?.clubMesh?'clubMesh':'rail',c=lin('#8d9890'),post='#8b8f88';
  const run=(a,b)=>{
    const n=Math.round((b-a)/2.9),step=(b-a)/n,at=i=>{const z=a+step*i;return [centre(z)-west.wire,z]};
    for(let i=0;i<=n;i++){
      const [x,z]=at(i),y=ground(x,z);
      cyl('metal',x,y-.1,z,.028,1.72,post,5);
      if(i===n)break;
      const [X,Z]=at(i+1),Y=ground(X,Z),sag=.03*Math.sin(i*2.1);
      buf(mat,x,z).quad([x,y+.06,z],[X,Y+.06,Z],[X,Y+1.52+sag,Z],[x,y+1.52,z],[1,0,0],[[0,0],[10,0],[10,5],[0,5]],c);
      beam('metal',V(x,y+1.53,z),V(X,Y+1.53+sag,Z),.014,.014,post);
    }
  };
  run(-516.4,-461.8);run(-459.5,-405.2);run(-387.2,-129.2);run(-127.6,69.5);
}

function barrier(W){
  // One long body for bushes and wire. The low bed can be stepped on.
  const run=(a,b)=>chunk(a,b,24,(z,Z)=>{const m=(z+Z)/2;W.solid(centre(m)-9.35,m,1.35,Z-z)});
  run(-563,-534.4);run(-518,-508.9);run(-504.2,-404.6);run(-387.4,-129.2);run(-127.6,69.5);
}

export function westVerge(W){
  if(!edges(W.roads))return;
  kerb(W);planting(W);wire(W);barrier(W);
}

// Put the surveyed trees and cars where the pictures show them. Trees are
// moved rather than removed, which leaves every later random draw alone.
export function vergeItems(items,roads){
  if(!edges(roads))return;
  const inside=t=>t.z>-574.5&&t.z<84&&t.x>227.5&&t.x<centre(t.z)-3;
  const trees=[],school=[],poles=[],drop=new Set();
  for(const t of items){
    const e=t.x-centre(t.z);
    if(t.k===3&&t.z>-574.5&&t.z<80&&Math.abs(e)<10){poles.push(t);continue}
    // The school side beside the garage: no conifers and no flower bushes.
    if(t.z>-580&&t.z<-402&&e>4&&e<11.6&&t.y===undefined){
      if(t.k===0)school.push(t);
      else if(t.k===2||t.k===4&&e<5)drop.add(t);
    }
    if(!inside(t))continue;
    const o=centre(t.z)-t.x;
    if(t.k===0&&o<9.6)trees.push(t);
    else if(t.k===2&&o<11)drop.add(t);
    else if(t.k===4&&o<7)t.x=centre(t.z)-6.5;
  }
  trees.sort((a,b)=>a.z-b.z);
  const spots=westTrees.slice();
  trees.forEach((t,i)=>{
    const z=spots[i];
    if(z===undefined){drop.add(t);return}
    Object.assign(t,{x:centre(z)-9.05-.22*Math.sin(z*7),z,s:1.02+.12*Math.sin(z*3.1),lift:0});
    delete t.crownPose;
  });
  for(const z of spots.slice(trees.length))items.push({x:centre(z)-9.05-.22*Math.sin(z*7),z,k:0,
    s:1.02+.12*Math.sin(z*3.1),azimuth:z*2.4%6.28,stretch:1.05,c:[.93,.96,.9]});
  school.sort((a,b)=>a.z-b.z);
  const put=(t,[z,x,s])=>{delete t.crownPose;return Object.assign(t,{x,z,s,lift:0})};
  matureTrees.forEach((spot,i)=>{
    if(school[i])put(school[i],spot);
    else items.push(put({k:0,azimuth:spot[0]*2.4%6.28,stretch:1.02,c:[.93,.96,.9]},spot));
  });
  school.slice(matureTrees.length).forEach(t=>drop.add(t));
  poles.sort((a,b)=>a.z-b.z).forEach((t,i)=>{
    const z=[-486,...lamps][i];
    if(z===undefined)drop.add(t);
    else{t.z=z;t.x=centre(z)+(i?6.5:-9.3)}
  });
  // Replay the draws of the shrubs that made way for the clipped ones.
  let write=0;
  const ghosts=[0,0,0];
  for(const t of items){
    if(drop.has(t)){if(t.k<3&&!t.c&&t.azimuth===undefined)ghosts[t.k]++;continue}
    if(ghosts[t.k]){t.ghosts=ghosts[t.k];ghosts[t.k]=0}
    items[write++]=t;
  }
  items.length=write;
}

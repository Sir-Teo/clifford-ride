// The villa side of 学院路: kerb, low bed, clipped bushes and wire fence.
// Data and sources are in xueyuan-edges.js.
import {SphereGeometry} from './lib/three.module.min.js';
import {speed20} from './aqu-corner.js';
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

// Poles and plates that stand in the bed, [z, metres west of the centre].
function fittings(W){
  const {ground,cyl,box,beam,V,solid,sign}=W,white='#e6e7e2',green='#2f6d55',grey='#a7adac';
  const foot=(z,o)=>{const x=centre(z)-o;return [x,ground(x,z),z]};
  const pole=(z,o,h,c,r=.05)=>{const [x,y]=foot(z,o);cyl('metal',x,y-.1,z,r,h+.1,c,7);solid(x,z,.1,.1);return [x,y,z]};
  // Camera masts: a grey box at head height and a bullet camera on an arm.
  for(const [z,o,h,at] of [[-544.5,8.9,4.6,2.1],[-507.9,8.1,3.5,0],[-273.2,8.8,4.7,2.5],[7.7,8.8,4.7,2.5]]){
    const [x,y]=pole(z,o,h,white);
    if(at)box('metal',x+.12,y+at,z,.18,.42,.3,'#b9bdb9');
    beam('metal',V(x,y+h-.35,z),V(x+.42,y+h-.3,z+.1),.03,.03,grey);
    box('metal',x+.5,y+h-.36,z+.12,.34,.11,.12,white,-.2);
    cyl('metal',x,y+h,z,.012,.5,grey,4);
  }
  // White tripod that props the wire opposite the gate, and leaning stays.
  {
    const [x,y,z]=foot(-509.6,9.3),head=V(x,y+1.25,z);
    for(const [u,v] of [[.75,-.5],[.75,.6],[-.3,0]])beam('metal',V(x+u,y,z+v),head,.06,.06,'#d9d5cc');
    beam('metal',V(x,y+1.2,z),V(x,y+2,z),.06,.06,'#d9d5cc');
  }
  for(const z of [-498.2,-369.4,-255,-141,-84.4]){
    const [x,y]=foot(z,9.75);beam('metal',V(x,y+1.6,z),V(x+.55,y,z+.3),.05,.05,'#c9b7a8');
  }
  // Dome camera on the lamp at −486.
  {const [x,y,z]=foot(-486,9.3);beam('metal',V(x,y+5.6,z),V(x+.9,y+5.75,z),.04,.04,grey);W.put('white',new SphereGeometry(.13,8,6),W.at(x+.9,y+5.55,z),'#c9c8c2')}
  const plate=(z,o,h,w,t,yaw,draw)=>{
    const [x,y]=pole(z,o,h+t/2+.05,green,.035);
    sign('',x+.05*Math.sin(yaw),y+h,z+.05*Math.cos(yaw),yaw,w,t,{draw,streetPlate:true,pixelsPerMetre:170,glow:.08});
  };
  const disc=rings=>(g,w,h)=>{g.scale(w/128,h/128);for(const [r,c] of rings){g.beginPath();g.arc(64,64,r,0,7);g.fillStyle=c;g.fill()}};
  plate(-382.3,8.2,2.1,.6,.6,Math.PI,speed20);
  plate(-387.6,8,2.1,.6,.6,Math.PI,speed20);
  plate(-563.6,8.3,2.2,.62,.62,Math.PI,(g,w,h)=>{
    disc([[63,'#c2292b'],[50,'#f6f4ee']])(g,w,h);
    g.strokeStyle='#1c1d1d';g.lineWidth=7;g.strokeRect(38,52,26,24);g.beginPath();g.moveTo(64,52);g.lineTo(88,40);g.lineTo(88,88);g.lineTo(64,76);g.stroke();
    g.strokeStyle='#c2292b';g.lineWidth=10;g.beginPath();g.moveTo(26,26);g.lineTo(102,102);g.stroke();
  });
  // Small green address plates on the wire and the blue school-zone board.
  for(const z of [-417.8,56.2])plate(z,9.7,1.55,.34,.3,Math.PI/2,(g,w,h)=>{
    g.fillStyle='#1f7f6b';g.fillRect(0,0,w,h);g.strokeStyle='#e9f1ea';g.lineWidth=w*.03;g.strokeRect(w*.05,h*.06,w*.9,h*.88);
    g.fillStyle='#e9f1ea';g.fillRect(w*.2,h*.3,w*.6,h*.14);g.fillRect(w*.2,h*.58,w*.6,h*.1);
  });
  plate(-533.3,8.9,2,1.05,.66,Math.PI,(g,w,h)=>{
    g.fillStyle='#1d4f9a';g.fillRect(0,0,w,h);g.fillStyle='#f2f4f0';g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+h*.3+'px "Noto Sans CJK SC",sans-serif';g.fillText('学校路段',w/2,h*.3);g.fillText('车辆慢行',w/2,h*.7);
  });
  // White sheet-metal service gate in the wire opposite the side street.
  {
    const x=centre(-460.6)-west.wire,z=-460.65,y=ground(x,z)+.04;
    for(const s of [-1,1])box('metal',x,y-.05,z+s*.98,.07,2.3,.07,white);
    for(const h of [.05,1.02,2.18])box('metal',x,y+h,z,.05,.06,1.96,white);
    box('metal',x,y+.1,z,.03,.92,1.9,'#dfe1dc');
    for(const h of [1.3,1.6,1.9])box('metal',x,y+h,z,.03,.03,1.9,white);
    solid(x,z,.12,2.05);
  }
  const [x,y]=foot(-300.4,8.1);cyl('metal',x,y-.05,-300.4,.05,1.1,white,7);
}

export function westVerge(W){
  if(!edges(W.roads))return;
  kerb(W);planting(W);wire(W);barrier(W);fittings(W);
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

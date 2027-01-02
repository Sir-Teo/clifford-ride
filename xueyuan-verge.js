// The villa side of 学院路: kerb, low bed, clipped bushes and wire fence.
// Data and sources are in xueyuan-edges.js.
import {SphereGeometry,CylinderGeometry} from './lib/three.module.min.js';
import {speed20} from './aqu-corner.js';
import {clippedHedge} from './street-hedge.js';
import {looseStrip,tones} from './loose-planting.js';
import {edges,centre,west,westTrees,clumps,lowBeds,lamps,gateMouth,wireGaps} from './xueyuan-edges.js';
import {matureTrees} from './garage-front.js';

const match=c=>Object.assign(c,{matched:true});
// The body of a bush is the dark inside. Lit leaves stand off it.
const leaf=[.26,.35,.09],bush=match([.34,.42,.11]),lime=match([.42,.5,.12]),tall=match([.36,.43,.12]),up=[0,1,0];
// The bed in front is a brighter yellow green than the bushes.
const bed=[.5,.66,.14],sunny=[.68,.72,.19],shady=[.5,.57,.14],leafage=[.5,.57,.14];
const chunk=(a,b,l,fn)=>{const n=Math.max(1,Math.round((b-a)/l));for(let i=0;i<n;i++)fn(a+(b-a)*i/n,a+(b-a)*(i+1)/n)};

function kerb(W){
  const {buf,ground,lin,roads,roadY}=W,y=roadY(roads[192].c),tone=lin('#a9a59a'),face=lin('#d2cdc0');
  const {from,to,slab,kerb:back}=west;
  const edge=z=>5.5+(slab-5.5)*Math.max(0,Math.min(1,(to-z)/4));
  const run=(a,b)=>chunk(a,b,W.compact?6:3,(z,Z)=>{
    const p=(v,o,h)=>{const x=centre(v)-edge(v)-o;return [x,ground(x,v)+y+h,v]};
    const B=buf('kerb',centre(z)-slab,z),w=back-slab,u=(Z-z)*.5,k=.9+.16*Math.sin(z*2.7);
    const top=tone.map(c=>c*k),front=face.map(c=>c*k);
    B.quad(p(Z,0,-.03),p(z,0,-.03),p(z,.012,.105),p(Z,.012,.105),[1,0,0],[[u,0],[0,0],[0,.15],[u,.15]],front);
    B.quad(p(Z,.012,.105),p(z,.012,.105),p(z,w,.11),p(Z,w,.11),up,[[u,.15],[0,.15],[0,.3],[u,.3]],top);
    B.quad(p(z,w,.11),p(z,w,-.25),p(Z,w,-.25),p(Z,w,.11),[-1,0,0],[[0,0],[0,.3],[u,.3],[u,0]],front);
  });
  run(from,-402.1);run(-388.9,78.5);
  const {x:l,X:r,from:a,to:b}=gateMouth,tint=lin('#d6cfc4'),sheet=buf('lane',l,a),p=(x,z)=>[x,ground(x,z)+y+.012,z];
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=l+(r-l)*i/2,X=x+(r-l)/2,z=a+(b-a)*j/2,Z=z+(b-a)/2;
    sheet.quad(p(x,z),p(x,Z),p(X,Z),p(X,z),up,[[x,z],[x,Z],[X,Z],[X,z]].map(q=>q.map(v=>v*.175)),tint);
  }
}

// The shaded inside of a separate bush: narrow at the foot and well within
// the sprays, which carry the outline. A few bare stems show between them.
function roundBush({buf,ground,compact,lin},axis,a,b,width,height,colour){
  const m=(a+b)/2,x=axis(m),B=buf('hedge',x,m),y=ground(x,m),n=compact?5:7,l=(b-a)*.35,w=width*.3;height*=.84;
  if(!compact)for(let i=0;i<4;i++){
    const u=m+l*(.9*Math.sin(m*5.1+i*2.3)),v=u+.34*Math.sin(m*3.7+i*4.1),X=x+w+.1+.07*Math.sin(m+i*3),h=height*(.62+.2*Math.sin(m*2+i));
    buf('plain',x,m).quad([X-.05,y-.1,u+.018],[X-.05,y-.1,u-.018],[X+.05,y+h,v-.011],[X+.05,y+h,v+.011],[.8,.6,0],[[0,0],[.1,0],[.1,1],[0,1]],lin('#9a937c'));
  }
  const rows=compact?[[.02,.3],[.5,.9],[.95,.8]]:[[.02,.28],[.3,.66],[.62,.98],[.9,.9],[1,.5]];
  const p=(k,i)=>{
    const t=(i%n+.5)*2*Math.PI/n,c=Math.cos(t),s=Math.sin(t),q=(c**4+s**4)**-.25,j=i%n;
    const r=rows[k][1]*q*(1+.11*Math.sin(m*7.3+j*2.1+k*1.7));
    return [x+c*r*w,y+height*(rows[k][0]+.03*Math.sin(m*3.1+j*1.9+k)),m+s*r*l];
  };
  const ring=2*Math.PI*((w+l)/2)/n;
  for(let k=1;k<rows.length;k++)for(let i=0;i<n;i++){
    const t=(i+1)*2*Math.PI/n,up=k===rows.length-1?.8:k===1?-.1:.25,f=Math.sqrt(1-up*up);
    const u=i*ring+m,v0=rows[k-1][0]*height,v1=rows[k][0]*height,A=.3+.68*rows[k-1][0],C=.3+.68*rows[k][0];
    B.quad(p(k-1,i+1),p(k-1,i),p(k,i),p(k,i+1),[f*Math.cos(t),up,f*Math.sin(t)],[[u+ring,v0],[u,v0],[u,v1],[u+ring,v1]],colour,undefined,[A,A,C,C]);
  }
  const top=rows.length-1,c=[x,y+height*1.02,m];
  for(let i=0;i<n;i+=2)B.quad(p(top,i+2),p(top,i+1),p(top,i),c,[0,1,0],[[1,0],[.5,.5],[0,0],[.5,1]],colour);
}

// Concrete through the two gaps, from the kerb to the lane.
function steps(W){
  const {ground,buf,lin}=W;
  for(const [a,b] of wireGaps){
    const B=buf('lane',230,a),c=lin('#bdb8ab'),p=(o,z)=>[centre(z)-o,ground(centre(z)-o,z)+.11-.09*(o-7.7)/2.5,z];
    for(const [o,O] of [[7.7,8.95],[8.95,10.2]])
      B.quad(p(O,a),p(O,b),p(o,b),p(o,a),up,[[O,a],[O,b],[o,b],[o,a]].map(q=>q.map(v=>v*.3)),c);
  }
}

function planting(W){
  const {ground}=W,line=(o,h)=>(a=>t=>{const z=a+t,x=centre(z)-o;return [x,ground(x,z)+h,z]});
  const wavy=(o,h,d,k)=>a=>{const on=line(o,h)(a);return t=>{const p=on(t),z=a+t;p[1]+=d*(Math.sin(z*1.7+k)+.7*Math.sin(z*4.1+k*2.6));return p}};
  // Beside the first villas the tall hedge stands almost at the kerb, with
  // only a thin fringe of leaves at its foot.
  const close=z=>z<-532.6&&z>-558.6;
  for(const [lo,hi] of lowBeds)chunk(lo,hi,16,(a,b)=>{
    if(close((a+b)/2)){
      looseStrip(W,line(7.86,.14)(a),b-a,[1,0],{h:.3,w:.24,tone:leafage,seed:Math.round(a)+700});return;
    }
    clippedHedge(W,z=>centre(z)-8.17,a,b,.92,.44,leaf);
    looseStrip(W,line(7.98,.2)(a),b-a,[1,0],{h:.4,w:.42,tone:bed,seed:Math.round(a)+700});
    if(!W.compact)looseStrip(W,line(8.3,.34)(a),b-a,[1,0],{h:.34,w:.3,tone:bed,seed:Math.round(a)+720});
  });
  for(const [h,...row] of clumps)for(let i=0;i<row.length;i+=2){
    const a=row[i],b=row[i+1],n=row[i]*12.9898,r=Math.abs(Math.sin(n)),o=(h<1.9||!close(a+.1)?9.12:8.52)+.12*Math.sin(n*3),H=h*(.97+.13*r),w=.88+.2*r;
    const tint=h>1.9?tall:r>.72?lime:bush,tone=h>1.9?leafage:r>.72?sunny:shady;
    const clipped=b-a>4.2;
    (clipped?clippedHedge:roundBush)(W,z=>centre(z)-o,a,b,w,H,tint);
    // Overlapping layers that rise and dip, so no straight dark band shows.
    const rows=clipped&&h>1.9?[[0,.32],[.17,.32],[.34,.32],[.52,.32],[.72,.34]]:clipped?[[.02,.5],[.34,.46],[.62,.4]]:[[.1,.42],[.36,.42],[.64,.44]];
    for(const [i,[y,t]] of (W.compact?rows.slice(clipped?-1:-2):rows).entries())
      looseStrip(W,wavy(o-w*(clipped||y>.3?.34:.16),H*y,clipped?.05*h:.05,i*2.3)(a),b-a,[1,0],{h:H*t,w:.32,tone,gaps:clipped?0:.12,seed:Math.round(Math.abs(a)*10)+i*5});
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
  run(-516.4,-461.8);run(-459.5,-405.2);run(-387.2,wireGaps[0][0]);run(wireGaps[0][1],wireGaps[1][0]);run(wireGaps[1][1],57.3);
  // On past the booth, close behind the hedge of the island.
  for(let i=0;i<7;i++){
    const z=57.3+i*2.7,Z=z+2.7,x=i?230.28:centre(z)-west.wire,X=230.28,y=ground(x,z),Y=ground(X,Z);
    cyl('metal',x,y-.1,z,.028,1.72,post,5);
    buf(mat,x,z).quad([x,y+.06,z],[X,Y+.06,Z],[X,Y+1.5,Z],[x,y+1.5,z],[1,0,0],[[0,0],[9.3,0],[9.3,5],[0,5]],c);
    beam('metal',V(x,y+1.51,z),V(X,Y+1.51,Z),.014,.014,post);
  }
}

function barrier(W){
  // One long body for bushes and wire. The low bed can be stepped on.
  const run=(a,b)=>chunk(a,b,24,(z,Z)=>{const m=(z+Z)/2;W.solid(centre(m)-9.35,m,1.35,Z-z)});
  run(-563,-534.4);run(-518,-508.9);run(-504.2,-404.6);run(-388.8,wireGaps[0][0]);run(wireGaps[0][1],wireGaps[1][0]);run(wireGaps[1][1],57.3);
}

// Poles and plates that stand in the bed, [z, metres west of the centre].
function fittings(W){
  const {ground,cyl,box,beam,V,solid,sign}=W,white='#e6e7e2',green='#2f6d55',grey='#a7adac';
  const foot=(z,o)=>{const x=centre(z)-o;return [x,ground(x,z),z]};
  const pole=(z,o,h,c,r=.05)=>{const [x,y]=foot(z,o);cyl('metal',x,y-.1,z,r,h+.1,c,7);solid(x,z,.1,.1);return [x,y,z]};
  // Camera masts: a grey box at head height and a bullet camera on an arm.
  for(const [z,o,h,at] of [[-544.5,8.9,4.6,2.1],[-507.1,9,3.5,0],[-273.2,8.8,3.65,2.45],[7.7,8.8,3.65,2.45]]){
    const [x,y]=pole(z,o,h,white);
    if(at>2.4){
      // Two cameras one above the other between bent cable pipes, and a
      // wide cabinet on the back of the mast.
      box('metal',x-.14,y+at,z,.2,.54,.42,'#c3c6c2');
      box('metal',x,y+h,z,.12,.24,.14,white);
      box('metal',x+.04,y+h+.26,z,.26,.12,.16,white);box('metal',x+.08,y+h+.46,z,.36,.1,.18,white,.3);
      if(!W.compact)for(const s of [-1,1]){
        const a=V(x,y+h-.04,z+s*.1),b=V(x,y+h+.36,z+s*.25);
        beam('metal',a,b,.045,.045,white);beam('metal',b,V(x+.04,y+h+.56,z+s*.16),.045,.045,white);
      }
      continue;
    }
    if(at)box('metal',x+.12,y+at,z,.18,.42,.3,'#b9bdb9');
    beam('metal',V(x,y+h-.35,z),V(x+.42,y+h-.3,z+.1),.03,.03,grey);
    box('metal',x+.5,y+h-.36,z+.12,.34,.11,.12,white,-.2);
    cyl('metal',x,y+h,z,.012,.5,grey,4);
  }
  // White tripod that props the wire opposite the gate, and leaning stays.
  {
    const [x,y,z]=foot(-508.9,8.35),head=V(x,y+1.25,z);
    for(const [u,v] of [[.75,-.5],[.75,.6],[-.3,0]])beam('metal',V(x+u,y,z+v),head,.06,.06,'#d9d5cc');
    beam('metal',V(x,y+1.2,z),V(x,y+2,z),.06,.06,'#d9d5cc');
  }
  // Iron grate at the kerb, its edges worn to yellow.
  {
    const z=-246,x=centre(z)-7.28,y=ground(x,z)+W.roadY(W.roads[192].c);
    box('metal',x,y-.01,z,.36,.02,.56,'#2e2f2e');
    for(let i=0;i<7;i++)box('metal',x,y+.008,z-.24+.08*i,.34,.012,.03,'#a8853a');
  }
  for(const z of [-498.2,-369.4,-249.6,-141,-84.4]){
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
  // Convex mirror for cars leaving 十六街.
  {
    const [x,y,z]=pole(-386.6,8.3,2.75,green,.035);
    for(const [r,d,c] of [[.44,.03,'#5f6a68'],[.4,.06,'#c3cfd0'],[.24,.09,'#dfe7e7']])
      W.put('metal',new CylinderGeometry(r*.9,r,.03,W.compact?10:16),W.at(x-.5*d,y+2.3,z-.87*d,3.66,Math.PI/2),c);
  }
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
  const slow=(g,w,h)=>{
    g.fillStyle='#1d4f9a';g.fillRect(0,0,w,h);g.fillStyle='#f2f4f0';g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+h*.3+'px "Noto Sans CJK SC",sans-serif';g.fillText('学校路段',w/2,h*.3);g.fillText('车辆慢行',w/2,h*.7);
  };
  plate(-533.3,8.9,2,1.05,.66,Math.PI,slow);
  // Black camera notice on a green post and the blue board on the fence,
  // placed from two circles of December 2022. Neither text is legible.
  plate(-526.8,10.4,2.65,.56,.78,Math.PI*.75,(g,w,h)=>{
    g.fillStyle='#20242b';g.fillRect(0,0,w,h);g.strokeStyle='#dfe3e2';g.lineWidth=w*.04;g.strokeRect(w*.06,h*.05,w*.88,h*.9);
    g.fillStyle='#eef0ee';g.save();g.translate(w*.5,h*.36);g.rotate(-.35);g.fillRect(-w*.27,-h*.09,w*.44,h*.16);g.fillRect(w*.19,-h*.06,w*.1,h*.1);g.restore();
    g.fillRect(w*.62,h*.42,w*.07,h*.16);for(const k of [.68,.79])g.fillRect(w*.2,h*k,w*.6,h*.05);
  });
  {
    const x=centre(-519.4)-10.35,y=ground(x,-519.4);
    box('white',x,y+.95,-519.4,.03,.9,.6,'#1f5aa6');
    for(let i=0;i<4;i++)box('white',x+.02,y+1.64-.17*i,-519.4,.02,.06,.44-.05*i,'#dfe7ee');
  }
  // White service gate: one leaf, a metre wide, with a rounded head. The
  // upper part is open behind a small plate, the lower part is boarded.
  {
    const x=centre(-460.6)-west.wire+.2,z=-460.65,y=ground(x,z)+.04;
    for(const s of [-1,1]){
      box('metal',x,y-.05,z+s*.56,.08,2.3,.08,white);
      box('metal',x+.03,y+.12,z+s*.44,.05,2.06,.1,white);
    }
    box('metal',x,y+2.24,z,.08,.07,1.18,white);
    for(const [h,t] of [[2.08,.1],[.98,.14],[.72,.14],[.46,.14],[.12,.06]])box('metal',x+.03,y+h,z,.04,t,.88,white);
    box('metal',x+.05,y+1.12,z-.2,.02,.52,.34,'#dfe1dc');
    solid(x,z,.14,1.2);
  }
  // White pipe frame from the kerb back to the wire, 2.05 m high, by the
  // zebra of Gate 5. People step through beside it, over a concrete slab
  // behind the kerb.
  {
    const z=-301.3,[x,y]=pole(z,8.4,2.05,white,.055),X=x-2.1;
    beam('metal',V(x,y+2.03,z),V(X,y+2.03,z),.1,.1,white);cyl('metal',X,ground(X,z)-.1,z,.05,2.13,'#c9cbc6',7);
  }
  // A small green plate on a leaning stick, a figure above two fine lines.
  for(const z of [-303.9,-101.8]){
    const [x,y]=foot(z,8.25);
    beam('metal',V(x-.12,y-.05,z-.06),V(x+.06,y+1.2,z+.05),.03,.03,'#c8b9a2');
    sign('',x+.06,y+1.05,z+.08,.25,.5,.42,{draw:(g,w,h)=>{
      g.fillStyle='#21806a';g.fillRect(0,0,w,h);g.fillStyle='#eaf2ec';g.textAlign='center';g.textBaseline='middle';
      g.font='bold '+h*.42+'px sans-serif';g.fillText('2',w*.34,h*.32);g.fillRect(w*.5,h*.24,w*.3,h*.15);
      for(const k of [.62,.78])g.fillRect(w*.12,h*k,w*.76,h*.06);
    },streetPlate:true,pixelsPerMetre:170,glow:.08});
  }
}

export function westVerge(W){
  if(!edges(W.roads))return;
  kerb(W);steps(W);planting(W);wire(W);barrier(W);fittings(W);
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
      else if(t.k===2)drop.add(t);
      else if(t.k===4&&e<5)t.gone=true;
    }
    if(!inside(t))continue;
    const o=centre(t.z)-t.x;
    if(t.k===0&&o<9.6)trees.push(t);
    else if(t.k===2&&o<11)drop.add(t);
    // The imported row stood at even intervals. The pictured one comes
    // from college-verges.js and xueyuan-ride.js.
    else if(t.k===4&&o<7&&!t.c)t.gone=true;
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

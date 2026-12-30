import {fuyiSouth} from './fuyi-crossings.js';
import {lastTower} from './fuyi-verge.js';
import {underFuyiFrame} from './fuyi-fittings.js';
// Between the one-way roads, leaving both hospital drives and the
// cross-street at road 67 open. See the three views in docs/fuyi.md.
const beds=[[-756,-712],[-703,-683.5],[-674,-600]];
// The main openings opposite the shops are separate from the two
// crosswalks. Leave the lattice towers and their striped plinths clear.
const south=[[-559,-536.9],[-526.2,-446],[-417,-409.5],[-402.4,-324.1],
  [-313.6,-301],[-283.5,-277.7],[-270.1,-173.9]];
const centre=z=>-487.05+(z+694)*.0026;

// Keep walking paths open across the gaps. The planting exclusion
// below also clears any procedural shrubs in those gaps.
export function atFuyiBed(x,z){
  // The solid frame base also stops the follow camera when leaving
  // the parallel bays immediately south of the final span.
  if(z>790&&Math.abs(z-lastTower[1])<=3.23&&Math.abs(x-lastTower[0])<=2.895)return true;
  return z>=-756.2&&z<=-173.7&&Math.abs(x-centre(z))<2.94&&
    (underFuyiFrame(x,z)||(z< -590?beds:south).some(([a,b])=>z>=a-.2&&z<=b+.2));
}

export function inFuyiMedian(x,z){
  return (z>=-757&&z<=-599||z>=-561&&z<=-173)&&Math.abs(x-centre(z))<3.35;
}

// The sunlight catches the yellow new growth on top of the clipped bed.
// Use a separate colour map but share the hedge material's relief map.
function leafMap({mats,cv,tx,rng}){
  if(!mats?.hedge||!cv||!tx||mats.fuyiLeaves)return;
  const [c,g]=cv(384,384),random=rng(613609);
  g.fillStyle='#364425';g.fillRect(0,0,384,384);
  for(let i=0;i<7800;i++){
    const x=random()*384,y=random()*384,r=2+random()*4;
    const value=19+random()*30+9*i/7800;
    g.fillStyle='hsl('+(49+random()*36)+',48%,'+value+'%)';
    g.beginPath();g.ellipse(x,y,r,.48*r,random()*Math.PI,0,7);g.fill();
  }
  const m=mats.fuyiLeaves=mats.hedge.clone();
  m.map=tx(c);
  m.map.wrapS=m.map.wrapT=mats.hedge.map.wrapS;
}

function bed({ground,buf,mats,walls},a,b,height=1.02){
  const batch=buf(mats?.fuyiLeaves?'fuyiLeaves':'hedge',-487,a);
  const normals=[[-1,0,0],[-.75,.66,0],[0,1,0],[0,1,0],[0,1,0],[0,1,0],[.75,.66,0],[1,0,0]];
  const side=[.28,.36,.21],rim=[.62,.72,.48];
  const count=Math.ceil((b-a-1.6)/1.4);
  const steps=[a,a+.12,a+.38,...Array.from({length:count+1},(_,i)=>a+.8+i*(b-a-1.6)/count),b-.38,b-.12,b];
  const section=z=>{
    const end=Math.max(0,.8-Math.min(z-a,b-z));
    const r=1.89+Math.sqrt(Math.max(0,.64-end*end));
    const x=centre(z);
    const h=height+.024*Math.sin(z*.93)+.018*Math.cos(z*5.2);
    return [[-r,-.02],[-r,h-.12],[-r+.11,h],[-r*.5,h+.023],[0,h+.032],
      [r*.5,h+.011],[r-.11,h],[r,h-.12],[r,-.02]]
      .map(([u,v])=>[x+u,ground(x+u,z)+v,z]);
  };
  function cap(row,n){
    const [l,r]=[row[0][0],row[8][0]],z=row[0][2];
    // Only the two end faces need a vertical texture projection.
    for(let i=0;i<2;i++){
      const p=[row[i],row[8-i],row[7-i],row[i+1]];
      if(n<0)p.reverse();
      batch.quad(...p,[0,0,n],p.map(([x,y])=>[x*.65,y*.65]),i?rim:side);
    }
    // Close the shallow crown at the two rounded ends.
    const first=batch.nv;
    for(const [x,y] of row.slice(2,7))batch.v(x,y,z,0,0,n,x*.65,y*.65,...rim);
    for(let j=1;j<4;j++){
      if(n>0)batch.tri(first,first+j+1,first+j);
      else batch.tri(first,first+j,first+j+1);
    }
    walls.push([l,z,r,z]);
  }
  let prev=section(steps[0]);
  cap(prev,-1);
  for(const z of steps.slice(1)){
    const row=section(z);
    for(const j of [0,8])walls.push([prev[j][0],prev[j][2],row[j][0],z]);
    for(let j=0;j<8;j++){
      const p=[prev[j],row[j],row[j+1],prev[j+1]];
      const tone=.94+.08*Math.sin(z*2.32+j*1.65);
      const col=j===0||j===7?side:j===1||j===6?rim:[tone,.97*tone,.69*tone];
      // Use opposite projections on the two chamfers to avoid smearing
      // the leaves as the top turns down to the outer wall.
      batch.quad(...p,normals[j],p.map(([x,y,z])=>[(x+(j<4?y:-y))*.68,z*.68]),col);
    }
    prev=row;
  }
  cap(prev,1);
}

function directory(g,w,h){
  g.save();g.scale(w/300,h/750);
  const fill=(colour,y,height)=>{
    g.fillStyle=colour;g.fillRect(0,y,300,height);
  };
  function label(text,x,y,size,colour='#fdf7ec'){
    g.fillStyle=colour;g.textBaseline='middle';g.textAlign='center';
    g.font='bold '+size+'px "PingFang SC","Noto Sans SC",sans-serif';
    g.fillText(text,x,y);
  }
  // The pale top plate stops short of the red panel's right edge.
  g.fillStyle='#f4f0e8';g.fillRect(0,0,271,48);
  g.fillStyle='#638bac';g.fillRect(45,8,31,31);
  label('祈福医院',151,24,30,'#426b69');
  fill('#b84035',48,100);
  g.fillStyle='#f1ece6';g.beginPath();g.arc(218,98,37,0,Math.PI*2);g.fill();
  g.strokeStyle='#ae3829';g.lineWidth=9;
  g.beginPath();g.moveTo(193,98);g.lineTo(237,98);g.moveTo(217,77);
  g.lineTo(237,98);g.lineTo(217,119);g.stroke();
  fill('#cd5146',148,160);
  for(const [i,t] of ['急诊科','发热门诊','胸痛中心','卒中中心'].entries()){
    const x=78+144*(i%2),y=182+76*(i>>1);
    label(t,x,y,30);
    label(['EMERGENCY','FEVER CLINIC','CHEST PAIN CENTER','STROKE CENTER'][i],x,y+24,12);
  }
  fill('#99cec6',308,442);
  g.textAlign='right';g.fillStyle='#406560';
  for(const [i,t] of ['门诊','住院','停车场入口'].entries()){
    g.font='38px sans-serif';g.fillText(t,244,352+i*80);
    g.font='bold 15px sans-serif';g.fillText(['OUTPATIENT','INPATIENT','PARKING ENTRANCE'][i],244,385+i*80);
  }
  g.restore();
}

export function fuyiMedian(W){
  const west=W.roads?.[649],east=W.roads?.[224];
  if(west?.n!=='福怡路'||east?.n!=='福怡路'||west.w!==9.4||east.w!==9.4||
    west.p.slice(9,11).join()!=='-495.1,-707.7,-495,-678.9'||
    !east.p.some(([x,z])=>x===-479&&z===-678.8))return;
  leafMap(W);
  for(const [a,b] of beds)bed(W,a,b);
  const x=-487.3,z=-701.35,y=W.ground(x,z)+.75,angle=-1.77;
  const s=Math.sin(angle),c=Math.cos(angle);
  W.box('metal',x,y,z,1.48,3.571,.17,'#929c98',angle);
  W.box('white',x-c*.07,y+3.571,z+s*.07,1.34,.245,.15,'#ede9da',angle);
  W.sign?.('',x+s*.101,y+1.94,z+c*.101,angle,1.43,3.74,
    {glow:.14,draw:directory});
}

// A taller flat-topped bush alternates with a low round one. The small
// variation in radius breaks up the silhouettes looking along the road.
function topiary({buf,mats,ground},z,adult){
  const x=centre(z)+.13*Math.cos(z*1.79),y=ground(x,z);
  const scale=1+.07*Math.sin(z*.922),n=8;
  const batch=buf(mats?.fuyiLeaves?'fuyiLeaves':'hedge',x,z);
  const mesh=adult?[[.56,.59],[.8,1.04],[.87,1.92],[.72,2.11]]:[[.69,.59],[.79,.87],[.66,1.11],[.47,1.25]];
  const point=(j,i)=>{
    const [r,h]=mesh[i],a=j*2*Math.PI/n;
    return [x+r*Math.cos(a)*scale,y+h*scale,z+r*Math.sin(a)*scale];
  };
  const green=adult?[.31,.42,.23]:[.43,.58,.29];
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*Math.PI/n,dx=Math.cos(a),dz=Math.sin(a);
    for(let j=0;j<mesh.length-1;j++){
      const row=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      const h=[-.31,adult?0:.37,.78][j],r=Math.sqrt(1-h*h);
      batch.quad(...row,[r*dx,h,r*dz],row.map(([x,y,z])=>[(dz*x-dx*z)*.61,y*.61]),green);
    }
    const [u,h,v]=point(i,3),[U,,V]=point(i+1,3);
    const vertex=(a,b,c)=>batch.v(a,b,c,0,1,0,a*.62,c*.62,.79,.86,.55);
    batch.tri(vertex(x,h+(adult?.04:.128),z),vertex(U,h,V),vertex(u,h,v));
  }
}

// The barrier plinth carries black and white diagonal markings, independent
// of the spacing of the four tower legs. The yellow verge shows through at
// each end between the plinth and the clipped hedge.
function barrier(W,z){
  const x=centre(z),face=W.buf('kerb',x,z);
  const y=W.ground(x,z)+.947;
  W.box('kerb',x,y-.23,z,4.89,.23,6.14,'#64645f');
  for(const s of [-1,1]){
    const u=x+s*2.697,top=x+s*2.445;
    const at=(b,h)=>h?[top,y,b]:[u,W.ground(u,b)+.04,b];
    for(let j=0;j<10;j++){
      const a=z-3.07+j*.568;
      const p=[at(a,0),at(a+.46,1),at(a+1.028,1),at(a+.568,0)];
      if(s<0)p.reverse();
      face.quad(...p,[s*.965,.26,0],[[0,0],[0,1],[1,1],[1,0]],W.lin(j%2?'#ebe7de':'#302f2e'));
    }
    const q=[at(z-3.07,0),at(z-3.07,1),at(z-2.61,1),at(z+3.07,1),at(z+3.07,0),at(z+2.61,0)];
    for(const i of [0,3]){
      const tri=q.slice(i,i+3).map(([a,b,c])=>face.v(a,b,c,s*.965,.26,0,c,b,.053,.052,.05));
      face.tri(...(s<0?tri.reverse():tri));
    }
    const b=z+s*3.07,pt=v=>[v,W.ground(v,b)+.04,b];
    const p=[pt(x-2.697),pt(x+2.697),[x+2.445,y,b],[x-2.445,y,b]];
    if(s<0)p.reverse();
    face.quad(...p,[0,0,s],[[0,0],[1,0],[1,1],[0,1]],[.14,.143,.138]);
    W.walls.push([u,z-3.07,u,z+3.07],[x-2.697,b,x+2.697,b]);
  }
}

export function fuyiSouthBeds(W){
  if(!fuyiSouth(W.roads))return;
  for(const [a,b] of south)bed(W,a,b,.731);
  for(const [a,b] of [...beds.slice(2),...south]){
    const n=Math.max(1,Math.floor((b-a)/3.69));
    for(let i=0;i<n;i++){
      const z=a+(b-a)*(i+.5)/n;
      if(z< -600&&i%2===0)continue;
      topiary(W,z,(i+1)%2);
    }
  }
  for(const z of [-531.5,-318.6])barrier(W,z);
}

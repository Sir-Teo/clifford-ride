// Between the one-way roads, leaving both hospital drives and the
// cross-street at road 67 open. See the three views in docs/fuyi.md.
const beds=[[-756,-712],[-703,-683.5],[-674,-600]];
const centre=z=>-487.05+(z+694)*.0026;

// Keep walking paths open across the two gaps. The planting exclusion
// below also clears any procedural shrubs in those gaps.
export function atFuyiBed(x,z){
  return z>=-756.2&&z<=-599.8&&Math.abs(x-centre(z))<2.94&&
    beds.some(([a,b])=>z>=a-.2&&z<=b+.2);
}

export function inFuyiMedian(x,z){
  return z>=-757&&z<=-599&&Math.abs(x-centre(z))<3.35;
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

function bed({ground,buf,mats,walls},a,b){
  const batch=buf(mats?.fuyiLeaves?'fuyiLeaves':'hedge',-487,a);
  const normals=[[-1,0,0],[-.75,.66,0],[0,1,0],[0,1,0],[0,1,0],[0,1,0],[.75,.66,0],[1,0,0]];
  const side=[.28,.36,.21],rim=[.62,.72,.48];
  const count=Math.ceil((b-a-1.6)/1.4);
  const steps=[a,a+.12,a+.38,...Array.from({length:count+1},(_,i)=>a+.8+i*(b-a-1.6)/count),b-.38,b-.12,b];
  const section=z=>{
    const end=Math.max(0,.8-Math.min(z-a,b-z));
    const r=1.89+Math.sqrt(Math.max(0,.64-end*end));
    const x=centre(z);
    const h=1.02+.024*Math.sin(z*.93)+.018*Math.cos(z*5.2);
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
      batch.quad(...p,normals[j],p.map(([x,y,z])=>[(x+y)*.68,z*.68]),col);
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
  fill('#f4f0e8',0,48);
  label('祈福医院',150,22,28,'#426b69');
  fill('#b84035',48,100);
  g.fillStyle='#f1ece6';g.beginPath();g.arc(239,98,37,0,Math.PI*2);g.fill();
  g.strokeStyle='#ae3829';g.lineWidth=9;
  g.beginPath();g.moveTo(214,98);g.lineTo(258,98);g.moveTo(238,77);
  g.lineTo(258,98);g.lineTo(238,119);g.stroke();
  fill('#cd5146',148,160);
  for(const [i,t] of ['急诊科','发热门诊','胸痛中心','卒中中心'].entries())
    label(t,76+148*(i%2),190+76*(i>>1),29);
  fill('#85bdb6',308,442);
  for(const [i,t] of ['门诊','住院','停车场入口'].entries()){
    label(t,150,385+i*115,43,'#335957');
    label(['OUTPATIENT','INPATIENT','PARKING ENTRANCE'][i],150,427+i*115,16,'#335957');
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
  W.box('metal',x,y,z,1.48,3.82,.17,'#929c98',angle);
  W.box('white',x,y+3.63,z,1.46,.21,.192,'#ede9da',angle);
  W.sign?.('',x+s*.101,y+1.94,z+c*.101,angle,1.43,3.74,
    {bg:'#f5f4e9',glow:.14,draw:directory});
}

// South end of the 241 loop. d follows the first segment of 242, u
// points across it towards the east verge. See docs/horizon-checkpoint.md.
import {IcosahedronGeometry,Matrix4} from './lib/three.module.min.js';
const angle=Math.atan2(32.3,73.1),c=Math.cos(angle),s=Math.sin(angle);
const point=(u,d)=>[1384.9+u*c+d*s,450.1-u*s+d*c];
const pale='#e7e1d3',rim='#beb6a8',iron='#302b30';

export function fitsCheckpoint(D){
  const r=D.roads?.[242];
  return r?.[1]===7.6&&r[5].slice(0,4).join()==='13849,4501,14172,5232';
}

// Reuse the displaced tree and shrubs beyond the leaves of the gates.
export function checkpointTree([x,z,k,size]){
  const p=x===13944&&z===4561&&k===0?point(13.98,12.35):
    x===13956&&z===4560&&k===2?point(9.27,7.46):
    x===13952&&z===4535&&k===2?point(10.02,7.65):
    x===13817&&z===4612&&k===2?point(-8.67,7.93):null;
  if(p)return [...p.map(t=>Math.round(t*10)),k,size];
}

export function southCheckpoint(W){
  if(!fitsCheckpoint(W.D))return;
  const {ground,box,solid,buf,lin}=W;
  const level=(u,d)=>ground(...point(u,d));
  const block=(u,d,y,w,h,l,col,m='plain')=>{
    const [x,z]=point(u,d);
    box(m,x,y,z,w,h,l,col,angle);
  };
  const stop=(u,d,w,l)=>solid(...point(u,d),w,l,angle);
  const pos=(u,d,h)=>{const [x,z]=point(u,d);return [x,h,z]};
  // A low window on the road side and three thin bands beneath a
  // shallow flared canopy. Move the cabin off the undivided roadway.
  const U=7.29,D=9.97,y=level(U,D)+.22;
  const cabin=(u,d,h,w,H,l,col,m)=>block(U+u,D+d,y+h,w,H,l,col,m);
  stop(U,D,2.18,2.41);
  cabin(0,0,-.56,2.22,.59,2.43,'#938677');
  cabin(0,0,0,2.06,1.05,2.28,pale);
  cabin(0,0,1.05,2,1.54,2.23,'#466164','metal');
  for(const u of [-.96,.96])for(const d of [-1.071,1.071])cabin(u,d,1.03,.157,1.64,.168,pale);
  for(const h of [1.03,2.07,2.32,2.57])cabin(0,0,h,2.145,.082,2.36,pale);
  cabin(-1,0,1.04,.065,1.04,.053,pale);
  cabin(0,-1.13,1.04,.071,1.04,.069,pale);
  cabin(0,0,2.65,2.21,.148,2.43,rim);
  cabin(0,0,2.78,2.19,.304,3.08,pale);
  cabin(0,0,3.105,2.98,.127,3.17,pale);
  const b=buf('plain',...point(U,D)),tex=[[0,0],[1,0],[1,1],[0,1]];
  // From 241 the door is to the left of the service window. Keep the
  // frosted glass opaque and the frame just ahead of the sill bands.
  const door=buf('metal',...point(U,D));
  function panel(u,d,h,w,H,col){
    const p=(t,v)=>pos(U+u+t,D-d,y+v);
    door.quad(p(w/2,h),p(-w/2,h),p(-w/2,h+H),p(w/2,h+H),[-s,0,-c],tex,lin(col));
  }
  panel(.42,1.19,.03,.83,2.05,'#51605d');
  panel(.42,1.198,.041,.773,2.013,'#f0f1ec');
  panel(.42,1.205,.125,.646,.787,'#c3ced3');
  panel(.42,1.205,1.011,.646,.972,'#87a49f');
  cabin(.736,-1.224,.928,.07,.072,.071,iron,'metal');
  for(const k of [-1,1]){
    const p=(t,h)=>pos(U+t,D+k*1.55,y+h);
    for(let j=-4;j<4;j++){
      const h=t=>2.77+.336*(t/4)**2;
      b.quad(p(j*.36,h(j)),p((j+1)*.36,h(j+1)),p((j+1)*.36,3.12),p(j*.36,3.12),
        [s*k,0,c*k],tex,lin('#eee8d9'));
    }
    const q=(u,d,h)=>pos(U+k*u,D+d,y+h);
    b.quad(q(1.093,-1.55,2.77),q(1.093,1.55,2.77),q(1.45,1.55,3.11),q(1.45,-1.55,3.11),
      [k*c*.68,-.73,-k*s*.68],tex,lin(rim));
  }

  // Each retracted leaf has a square grid, finer uprights and a
  // gilt diamond. Build the bars as double-sided metal strips.
  for(const [lo,hi,d,k] of [[-9.24,-6.14,9.18,-1],[8.35,11.79,D,1]]){
    const u=(lo+hi)/2,v=level(lo,d)+.135,post=(k<0?lo:hi)+k*.214;
    stop(u,d,hi-lo,.12);
    stop(post,d,.457,.49);
    block(u,d,v-.58,hi-lo,.619,.181,rim);
    block(post,d,v-.59,.457,3.21,.49,'#cdb7a6');
    block(post,d,v+2.62,.583,.117,.62,pale);
    const leaf=buf('metal',...point(u,d));
    function bar(a,h,t,H,w,depth,col=iron){
      const m=w*.5/Math.hypot(t-a,H-h),x=(h-H)*m,z=(t-a)*m;
      const p=(r,y,f)=>pos(r+f*x,d+depth,v+y+f*z);
      leaf.quad(p(a,h,-1),p(t,H,-1),p(t,H,1),p(a,h,1),[-s,0,-c],tex,lin(col));
    }
    for(let j=0;j<=14;j++){
      const a=lo+(hi-lo)*j/14;
      bar(a,0,a,2.27,j%2?.016:.051,0);
    }
    for(let j=0;j<=4;j++)bar(lo,.299+j*.419,hi,.299+j*.419,.069,-.008);
    for(const h of [.032,2.25])bar(lo,h,hi,h,.066,-.008);
    for(const dir of [-1,1])for(const t of [-1,1])
      bar(u+.325*dir,1.13,u,1.13+.33*t,.046,-.033,'#d3a04a');
  }
  // The low lime hedge and cut-back corners leave both pavements open.
  for(const [d,w] of [[6.93,1.42],[7.98,1.91]]){
    block(U,d,level(U,d)-.22,w,.77,1.068,[1.58,1.82,.451],'hedge');
    stop(U,d,w,1.05);
  }
  const crown=new IcosahedronGeometry(.43,0);
  for(const d of [7.05,7.94])W.put('hedge',crown,new Matrix4().makeTranslation(...pos(U,d,level(U,d)+.69)),[.86,1.1,.62]);
  for(const u of [-6.13,6.12]){
    const d=u<0?7.37:6.46,h=level(u,d);
    block(u,d,h-.091,.236,.227,.236,rim);
    stop(u,d,.236,.236);
    for(let j=0;j<5;j++)block(u,d,h+.132+j*.152,.091,.152,.091,j%2?'#efb322':iron,'metal');
  }
}

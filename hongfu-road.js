// School frontage of 鸿福路 and the western approach to 鸿福隧道.
import {streetFinish} from './road-wear.js';
const up=[0,1,0];
function matches(road,width,keypoints){
  return road?.one===1&&road.w===width&&keypoints.every(([i,x,z])=>
    road.p.at(i)?.[0]===x&&road.p.at(i)[1]===z);
}

// The three polylines are monotone in x here, even where they bend apart.
function station(road,x){
  const {p,L}=road;
  for(let i=1;i<p.length;i++){
    const u=p[i-1][0],v=p[i][0];
    if(u!==v&&(x-u)*(x-v)<=0)return L[i-1]+(L[i]-L[i-1])*(x-u)/(v-u);
  }
}

// The through roads sit above parts of the service lane. Use the
// uppermost ribbon triangle, including on either side of a grade break.
// The scene is still being batched, so these arrays are on the CPU.
function roadSurface(buf,routes){
  const strips=new Map();
  for(const B of new Set(routes.map(r=>buf(streetFinish(r)[0],...r.p[0])))){
    const {P,I,ni}=B;
    for(let i=0;i<ni;i+=3){
      const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
      const x=P[a],z=P[a+2];
      if(z< -625||z> -575||x<235||x>555)continue;
      const l=P[b]-x,r=P[c]-x,u=P[b+2]-z,v=P[c+2]-z,det=l*v-u*r;
      if(Math.abs(det)<1e-7)continue;
      const y=P[a+1],dy=P[b+1]-y,dz=P[c+1]-y;
      const sample=(X,Z)=>{
        const p=((X-x)*v-(Z-z)*r)/det,q=((Z-z)*l-(X-x)*u)/det;
        return p>=0&&q>=0&&p+q<=1?y+p*dy+q*dz:-Infinity;
      };
      const left=Math.floor(Math.min(x,P[b],P[c])),right=Math.floor(Math.max(x,P[b],P[c]));
      for(let k=left;k<=right;k++){
        if(!strips.has(k))strips.set(k,[]);
        strips.get(k).push(sample);
      }
    }
  }
  return (x,z,fallback)=>{
    let y=-Infinity;
    for(const sample of strips.get(Math.floor(x))??[])y=Math.max(y,sample(x,z));
    return Number.isFinite(y)?y:fallback;
  };
}

export function hongfuRoad({roads,at,ground,roadY,rng,buf,mats}){
  const west=roads[568],east=roads[11],turn=roads[571],service=roads[267];
  if(!matches(west,9,[[2,598.4,-611.5],[3,335.6,-609.6],[6,238.8,-598.6]])||
    !matches(east,9,[[3,240.4,-590.3],[4,302.4,-591],[7,600.7,-594.9]])||
    !matches(turn,6,[[2,254.7,-608.5],[3,246.5,-615.2]])||
    !matches(service,7.6,[[-3,348.8,-601.1],[-2,406,-603.1],[-1,477.5,-603]]))return;
  // Reuse the existing eight weathered crossing samples. W.flush restores
  // packed vertex colours on batched surfaces, unlike the zebra mesh.
  let material='paint';
  if(mats?.zebra){
    material='flatpaint';
    mats.flatpaint=mats.zebra.clone();
    mats.flatpaint.color.setScalar(1);
  }
  const support=mats?.zebra?roadSurface(buf,[west,east,turn,service]):(x,z,y)=>y;
  const B=buf(material,353,-604),random=rng(568267);
  function mark(q,tone=.94){
    const row=Math.floor(random()*8),v=(row+.03)/8,V=(row+.97)/8;
    const l=random()<.5?1:0,r=1-l;
    const shade=tone*(.86+.14*random());
    B.quad(...q,up,[[l,v],[l,V],[r,V],[r,v]],[shade,shade,shade]);
  }
  function point(r,d,o){
    const [x,z,dx,dz]=at(r,d);
    const X=x-o*dz,Z=z+o*dx;
    return [X,support(X,Z,ground(X,Z)+roadY(r.c))+.019,Z];
  }
  function stroke(r,d,length,offset,width,tone){
    const n=Math.ceil(length/1.5),m=Math.ceil(width/1.5);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=offset-width/2+j*width/m,b=a+width/m;
      const l=d+i*length/n,h=l+length/n;
      mark([point(r,l,a),point(r,l,b),point(r,h,b),point(r,h,a)],tone);
    }
  }
  function run(r,x,X,offset,width,dash,pitch,tone){
    const end=station(r,X);
    for(let d=station(r,x);d<end-.1;d+=pitch)
      stroke(r,d,Math.min(dash,end-d),offset,width,tone);
  }

  // The split into 学院路 interrupts the markings on the westbound side.
  // Carry the short zebra across the slip road, separately from the two
  // wider halves on the east arm of the junction.
  for(const [r,x] of [[west,248.7],[east,248.7],[turn,249.2]]){
    const d=station(r,x),n=Math.floor(r.w/.93);
    for(let i=0;i<n;i++)stroke(r,d-1.64,3.28,.94*(i-(n-1)/2),.45,.94);
    if(r!==east)stroke(r,d-3.52,.34,0,r.w-.42,.98);
  }
  run(west,548,300,0,.154,3.15,8.9,.89);
  // One long worn line between the two lanes towards 学院路. The dashes
  // beside it follow the kerb into the turning lane.
  run(west,296,283,0,.154,2.6,6.4,.8);
  run(west,281,252.4,0,.16,40,40,.7);
  for(let x=294.6;x>262;x-=6.2)stroke(west,station(west,x),2.1,3.4+Math.max(0,278-x)*.16,.15,.72);
  run(east,347,406,0,.15,3.15,8.9,.86);
  run(east,423,547,0,.15,3.15,8.9,.83);

  // The central strip leads to the descending bore. Its wall lines
  // and lighting continue below the surface in hongfu-tunnel.js.
  run(service,337,377.7,-2.84,.18,2.79,2.8,.96);
  run(service,337,377.7, 2.84,.18,2.79,2.8,.96);
  run(service,318,346,0,.15,2,6,.94);
  run(service,347,377.7,0,.15,2.79,2.8,.94);
  // Short ticks inside the edge lines and both sides of the centre line
  // slow traffic on the way down.
  for(let x=350;x<377;x+=1.9)for(const o of [-2.5,-.33,.33,2.5])
    stroke(service,station(service,x),.5,o,.3,.9);
}

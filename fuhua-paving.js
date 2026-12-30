// 福华路 between the mall and the club. The existing through route sits
// under the inner pair of lanes. The photo shows two lanes towards the
// mall side of the centre line and three on the club side at the lights.
// Keep the network and moving traffic on their original centre lines.
const north=-891,south=-790;
// Reverse a quad around its existing diagonal, together with the UVs.
// Double-sided materials flip the lighting normal on a backwards triangle.
const flip=([a,b,c,d])=>[a,d,c,b];
const up=[0,1,0];
const axis=z=>z< -881.3 ? 596.4-.1*(z+881.3)/17 :
  z> -799.4 ? 598.9-.2*(z+799.4)/83.5 : 596.4+2.5*(z+881.3)/81.9;
const spread=(z,join)=>{
  const t=Math.max(0,Math.min(1,join?1:(z-north)/12,(south-z)/14));
  return t*t*(3-2*t);
};

export function fuhuaEdges(z,join=false){
  const x=axis(z),t=spread(z,join);
  return [x-3.8-2.85*t,x+3.8+6.45*t];
}

const slope=z=>Math.min(1,Math.max(0,Math.abs(z+854)-1.68)/1.44);
// Ease around the east pier of the enclosed span.
const eastWidth=z=>2.09+.7*Math.max(0,Math.min(1,(5-Math.abs(z+832))/3));
const pavement=z=>.047+.074*slope(z);

// The through road in the source is narrower than the fitted pavement.
// Use the same ramp and edge coordinates for feet, tyres and geometry.
export function fuhuaSurface(x,z,level,roadOnly=false){
  if(z<north||z>south||x<585||x>612)return;
  const [l,r]=fuhuaEdges(z,true);
  if(x<l-2.09||x>r+eastWidth(z))return;
  if(x>=l&&x<=r)return level+.025;
  if(!roadOnly)return level+pavement(z);
}

export function fuhuaKerb(r,z){
  return r.i===245&&z>=north&&z<=south&&r.c===6&&r.w===7.6&&
    r.p?.[3]?.[0]===596.4&&r.p[3][1]===-881.3&&
    r.p[4]?.[0]===598.9&&r.p[4][1]===-799.4;
}

// This pavement bridges the crossfall of the original road. Keep the
// asphalt thin at wheel contact, cover the old path ribbons at the sides
// and return to the narrow kerbs with a smooth taper at both ends.
export function fuhuaPaving({roads,ground,roadY,buf,mats,rng},join=false){
  const road=roads[245];
  if(!road||!fuhuaKerb(road,-840))return;
  const asphalt=buf('road',599,-840),kerb=buf('kerb',599,-840),walk=buf('pave',599,-840);
  const random=rng(245832);
  const level=roadY(road.c);
  const point=(x,z,h)=>[x,ground(x,z)+level+h,z];
  const edge=(z,side)=>{
    const sign=side?1:-1,x=fuhuaEdges(z,join)[side];
    const curb=pavement(z)+.007,width=side?eastWidth(z):2.09;
    return [point(x,z,-.025),point(x,z,curb),point(x+sign*.19,z,curb),
      point(x+sign*.19,z,curb-.007),point(x+sign*width,z,curb-.007),
      point(x+sign*width,z,-.16)];
  };
  const uv=[[0,0],[.42,0],[.42,.12],[0,.12]];
  const strip=(sheet,q,c,k)=>sheet.quad(...q,up,q.map(([x,,z])=>[x*k,z*k]),c);
  const row=z=>{
    const [l,r]=fuhuaEdges(z,join),out=[];
    // Work outwards from the centre so the two sides can taper
    // independently. Sampling across lanes avoids flat triangular lips.
    for(let i=-6;i<=9;i++){
      const x=axis(z),t=i<0?i/6:i/9;
      out.push(point(x+(i<0?x-l:r-x)*t,z,.025));
    }
    return out;
  };
  let prev=row(north);
  for(let z=north;z<south;z++){
    const next=row(z+1);
    for(let i=0;i<prev.length-1;i++){
      const tint=i%3===1?1:.936;
      strip(asphalt,[prev[i],next[i],next[i+1],prev[i+1]],[tint,tint,tint],.21);
    }
    prev=next;
  }
  // The gutter drops at either end of the zebra. A short extension of
  // the stones covers the gap to the nearest regular kerb sample.
  for(const side of [0,1]){
    const sign=side?1:-1;
    const face=side?q=>q:flip,tex=face(uv);
    const start=join?north+1:north;
    let a=edge(start-1,side);
    for(let z=start;z<=south+1;z++){
      const b=edge(z,side),c=.81+random()*.14;
      kerb.quad(...face([a[0],b[0],b[1],a[1]]),[-sign,0,0],tex,[.41,.397,.36]);
      kerb.quad(...face([a[1],b[1],b[2],a[2]]),up,tex,[c,c*.96,c*.87]);
      strip(walk,face([a[3],b[3],b[4],a[4]]),[.86,.84,.77],.45);
      walk.quad(...face([a[4],b[4],b[5],a[5]]),[sign,0,0],tex,[.47,.44,.4]);
      a=b;
    }
  }

  let material='paint';
  if(mats?.flatpaint||mats?.zebra){
    material='flatpaint';
    if(!mats.flatpaint){
      mats.flatpaint=mats.zebra.clone();
      mats.flatpaint.color.setScalar(1);
    }
  }
  const B=buf(material,599,-840),white=[1,1,1],amber=[1,.61,.124];
  const p=(offset,z)=>point(axis(z)+offset,z,.037);
  function mark(a,b,c,d,tint=white){
    const n=Math.floor(random()*8),lo=(n+.028)/8,hi=(n+.972)/8;
    const tone=.84+random()*.15;
    const coords=[[0,lo],[1,lo],[1,hi],[0,hi]],color=tint.map(v=>v*tone);
    const rise=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if(rise<0)B.quad(a,d,c,b,up,flip(coords),color);
    else B.quad(a,b,c,d,up,coords,color);
  }
  function line(x,z,Z,w,tint=white){
    const n=Math.ceil(Math.abs(Z-z)/1.3);
    for(let j=0;j<n;j++){
      const a=z+(Z-z)*j/n,b=z+(Z-z)*(j+1)/n;
      mark(p(x-w/2,a),p(x-w/2,b),p(x+w/2,b),p(x+w/2,a),tint);
    }
  }
  function bar(l,r,z,d){
    const n=Math.ceil((r-l)/1.24);
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n,X=l+(r-l)*(i+1)/n;
      mark(p(x,z),p(X,z),p(X,z+d),p(x,z+d));
    }
  }
  function arrow(x,z,dir){
    line(x,z,z+dir*2.59,.21);
    const a=z+dir*2.12,c=z+dir*3.88;
    for(const s of [-1,1])mark(p(x,a),p(x+s*.56,a),p(x+s*.013,c),p(x,c));
  }
  if(join)bar(.32,9.83,-888.46,.292);
  for(const [z,Z] of [[-886,-855.68],[-852.32,-795]]){
    for(const x of [-.134,.134])line(x,z,Z,.107,amber);
  }
  for(const x of [-6.32,9.92]){
    line(x,-879,-855.68,.129);
    line(x,-852.32,-804,.129);
  }
  for(const x of [-3.29,3.34,6.68]){
    for(const z of [-877,-846,-838,-830,-822,-814])line(x,z,z+3.2,.13);
    line(x,-869,-856.86,.13);
  }
  // Aerial registration uses the distance to the bridge. The crossing
  // and the directional arrows are schematic. They add no traffic stop.
  for(let i=0;i<17;i++)line(-5.91+i*.957,-855.58,-852.42,.482);
  bar(-6.22,-.32,-856.78,.305);
  bar(.32,9.83,-851.56,.305);
  for(const x of [1.7,5.01,8.33])arrow(x,-845,-1);
  for(const x of [-4.85,-1.7])arrow(x,-864,1);
}

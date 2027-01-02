// The half cover wraps the front glass and mirror housings of the
// eastern yellow hatchback. Its origin is the fitted car, including
// the pitch and roll measured under its four tyres.
import {carCover} from './cuiyi-south-details.js';
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial}
  from './lib/three.module.min.js';

export function sunshade(){
  const positions=[],colours=[],indices=[];
  // Across the roof, down the glass, then over the windscreen seal.
  // Sections give the centre line height, half width and loose edge.
  const rows=[[-.16,1.451,.865,.949],[.08,1.449,.88,.91],
    [.28,1.41,.927,.87],[.48,1.318,.996,.883],[.64,1.241,1.004,.901],
    [.81,1.154,.931,.813],[1.00,1.083,.891,.77],[1.14,1.026,.851,.69]];
  const cols=27;
  for(const [i,[z,y,w,hem]] of rows.entries()){
    for(let j=0;j<cols;j++){
      const side=Math.sign(j-13),t=Math.abs(j-13)/13;
      const u=Math.max(0,(t-.69)/.31);
      const gather=Math.sin(2.76*j+.76*i);
      const x=side*w*(t<.69?t*.99:.683+.317*Math.sin(1.571*u));
      const h=y-.056*t*t+(hem-y+.056)*u*u+.015*gather*(.32+t);
      const v=z+.015*gather*u+(i===0?.083*u:0);
      positions.push(x,h,v);
      const shade=(i===0||i===rows.length-1||j===0||j===cols-1?.52:.95)+.072*gather;
      colours.push(.025*shade,.256*shade,.57*shade);
      if(i&&j){
        const b=i*cols+j,a=b-cols;
        indices.push(a-1,b-1,b,a-1,b,a);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new Float32BufferAttribute(colours,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new Mesh(geo,new MeshStandardMaterial({vertexColors:true,roughness:.94}));
}

// Reuse the measured hatchback sections in the vehicle frame. The
// car's own matrix supplies the parking slope and suspension height.
// Two tapes of six by five panels.
const tapeRows=2*6*5*4;
export function silverCover({Buf,mats},trim){
  const tape=trim==='lime'?[.491,.938,.046]:[.918,.19,.048];
  const b=new Buf();
  carCover({buf:()=>b,ground:()=>-.13},{x:0,z:0,s:0});
  // The canvas gathers around each mirror. Two short reflective tapes
  // help the ends stand out under the tree canopy.
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  if(trim!=='plain')for(const side of [-1,1]){
    const at=(u,t)=>[side*(.938+.177*Math.sin(Math.PI*u)+.026*Math.cos(t*Math.PI/2)),
      .994+.128*t,.49+.335*u];
    for(let j=0;j<6;j++){
      const u=j/6,v=(j+1)/6;
      for(const [i,a] of [-1,-.31,-.095,.095,.31].entries()){
        const h=[-.31,-.095,.095,.31,1][i];
        const n=[side*Math.sin(Math.PI*u),a*.5,-Math.cos(Math.PI*u)],l=Math.hypot(...n);
        b.quad(at(u,a),at(v,a),at(v,h),at(u,h),n.map(t=>t/l),uv,
          i%2?tape:[.208,.223,.252]);
      }
    }
  }
  return new Mesh(b.geo(false),mats.white);
}

// Silver sheet across the glass of the black saloon. Samples along
// parked model 0 run from rear glass to bonnet. The last rib reaches
// over the mirrors, leaving the door bottoms and both bumpers exposed.
export function saloonSheet(){
  const profiles=[
    [-1.71,1.057,1.046,1.04,1.026,.965],
    [-1.49,1.165,1.142,1.122,1.102,1.012],
    [-1.27,1.404,1.399,1.374,1.258,1.058],
    [-1.08,1.506,1.481,1.458,1.257,1.059],
    [-.61,1.511,1.479,1.437,1.265,1.065],
    [-.26,1.51,1.481,1.437,1.275,1.092],
    [.12,1.502,1.48,1.433,1.281,1.085],
    [.47,1.343,1.319,1.299,1.264,1.072],
    [.74,1.218,1.188,1.168,1.153,1.059],
    [1.04,1.062,1.033,1.029,1.014,.999],
    [1.22,1.023,1.019,1.008,.998,.988]
  ];
  const positions=[],colours=[],indices=[],cols=37;
  for(let i=0;i<=40;i++){
    const k=Math.min(9,Math.floor(i/4)),t=i/4-k;
    const [z,...heights]=profiles[k].map((a,j)=>a+(profiles[k+1][j]-a)*t);
    const flare=Math.max(0,Math.min(1,1.42-Math.abs(z-.609)*3.77));
    heights[4]=heights[4]*(1-flare)+1.184*flare;
    heights.push(.964+.196*flare,.846+.041*flare);
    const widths=[0,.45,.6,.681,.773+.074*flare,.804+.193*flare,.845+.199*flare];
    for(let j=0;j<cols;j++){
      const v=(j-18)/18,s=Math.abs(v),r=s*6,m=Math.min(5,Math.floor(r));
      const fold=Math.cos(i*1.738+v*12.1)*Math.sin(i*1.61+v*15);
      const read=a=>a[m]+(a[m+1]-a[m])*(r-m);
      positions.push(Math.sign(v)*(read(widths)+s*.008*fold),
        read(heights)+.012*fold,z+.012*Math.sin(5*j+i*.19));
      const h=s===1?.39:.789+.147*fold;
      if(s>.924&&flare>.73)colours.push(.54,.942,.049);
      else colours.push(h*.968,h,h*1.015);
      if(i&&j){
        const b=i*cols+j,a=b-cols;
        indices.push(a-1,b-1,b,a-1,b,a);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new Float32BufferAttribute(colours,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new Mesh(geo,new MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.23}));
}

// How far the body reaches from a line along the cabin floor, for each
// direction and each step along the car. A cloth spans hollows, so every
// cross-section is its convex outline, mirrors included.
const floor=.6,turns=24,step=.05;
function outline(body){
  const p=body.attributes.position,used=new Set(body.index.array);
  let a=9,b=-9;
  for(const i of used){a=Math.min(a,p.getZ(i));b=Math.max(b,p.getZ(i))}
  const n=Math.ceil((b-a)/step)+1,reach=new Float32Array(n*(turns+1)),wide=new Float32Array(n);
  for(const i of used){
    const x=Math.abs(p.getX(i)),y=p.getY(i)-floor,c=(p.getZ(i)-a)/step;
    for(let j=Math.max(0,Math.ceil(c-2.2));j<=Math.min(n-1,c+2.2);j++){
      wide[j]=Math.max(wide[j],x);
      for(let k=0;k<=turns;k++){
        const t=k/turns*Math.PI/2,o=j*(turns+1)+k;
        reach[o]=Math.max(reach[o],x*Math.cos(t)+y*Math.sin(t));
      }
    }
  }
  // Ease the steps between sections without dropping below any of them.
  const ease=(rows,w)=>{
    const top=rows.slice();
    for(let j=0;j<n;j++)for(let k=0;k<w;k++){
      let m=0;
      for(let d=-2;d<=2;d++)m=Math.max(m,rows[Math.min(n-1,Math.max(0,j+d))*w+k]);
      top[j*w+k]=m;
    }
    for(let j=0;j<n;j++)for(let k=0;k<w;k++){
      let m=0;
      for(let d=-2;d<=2;d++)m+=top[Math.min(n-1,Math.max(0,j+d))*w+k]/5;
      rows[j*w+k]=m;
    }
  };
  ease(reach,turns+1);ease(wide,1);
  const at=(rows,w,k,z)=>{
    const c=Math.min(n-1.001,Math.max(0,(z-a)/step)),j=Math.floor(c),f=c-j;
    return rows[j*w+k]*(1-f)+rows[(j+1)*w+k]*f;
  };
  return {a,b,wide:z=>at(wide,1,0,z),radius(t,z){
    let r=9;
    for(let k=0;k<=turns;k++){
      const c=Math.cos(k/turns*Math.PI/2-t);
      if(c>.05)r=Math.min(r,at(reach,turns+1,k,z)/c);
    }
    return r;
  }};
}

// Lay a cloth over the body it was sewn for. Full covers also take the
// car's length. Tapes, the last rows of a cover, stand just off the cloth.
export function drape(cover,body,tapes=0,slack=.022){
  const g=cover.geometry,q=g.attributes.position,hull=outline(body);
  let a=9,b=-9;
  for(let i=0;i<q.count;i++){a=Math.min(a,q.getZ(i));b=Math.max(b,q.getZ(i))}
  const full=b-a>4,A=(hull.a-.03)/a,B=(hull.b+.03)/b;
  for(let i=0;i<q.count;i++){
    let x=q.getX(i),y=q.getY(i)-floor,z=q.getZ(i);
    if(full)q.setZ(i,z*=z<0?A:B);
    const off=slack+(i>=q.count-tapes?.014:0),side=Math.sign(x);
    if(y<=0){
      const w=hull.wide(z)+off;
      if(Math.abs(x)<w&&side)q.setX(i,side*w);
      continue;
    }
    const r=Math.hypot(x,y),R=hull.radius(Math.atan2(y,Math.abs(x)),z)+off;
    if(r<R){q.setX(i,x*R/r);q.setY(i,floor+y*R/r)}
  }
  // Panels meet without sharing corners. Share their normals instead.
  g.computeVertexNormals();
  const n=g.attributes.normal,sums=new Map(),key=i=>[q.getX(i),q.getY(i),q.getZ(i)].map(v=>Math.round(v*500)).join();
  for(let i=0;i<q.count;i++){
    const k=key(i),v=sums.get(k)??[0,0,0];
    v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);sums.set(k,v);
  }
  for(let i=0;i<q.count;i++){
    const v=sums.get(key(i)),l=Math.hypot(...v)||1;
    n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l);
  }
  return cover;
}

// Each fitted car has a distinct transform and visibility, but only five
// cloth patterns exist. Keep their buffers and materials local to this build.
export function fittedCovers(W,cars){
  const patterns=[];
  return car=>{
    const k=car.sunshade?0:car.parkModel===0?1:{lime:2,plain:4}[car.silverCover]??3;
    const fit=patterns[k];
    if(fit)return new Mesh(fit.geometry,fit.material);
    const cloth=k===0?sunshade():k===1?saloonSheet():silverCover(W,car.silverCover);
    const body=cars?.[k===1?0:2][0];
    return patterns[k]=body?.index?drape(cloth,body,k===2||k===3?tapeRows:0):cloth;
  };
}

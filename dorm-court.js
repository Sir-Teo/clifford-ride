// South garden of Clifford School. The 2025 aerial resolves the oval,
// curved approach and two retained crowns. Colours and paving are inferred.
// Keep this a pedestrian surface. The imagery does not establish a sport.
import {walkingJoints} from './academy-paving.js';
const X=325,R=13.4,N=40.3,S=51.4,PI=Math.PI;
const beds=[{z:38.8,s:-1,tree:[324.45,36.42]},{z:50.6,s:1,tree:[325.1,53.16]}];
const radius=4.82,walkY=.034;
const path=[[310.72,42.5],[308.5,35.15],[311.48,26.22],[318.92,22.53],
  [322.68,20.66],[X,23.5],[X,27.84]];
const ties=[[310.18,42.5],[336.23,46]],walkHalf=1.48;

// Flatten the two paving curves once. Test against the stroke, including
// its round caps, without consulting a canvas on every bike update.
const segments=[];
for(const i of [0,3]){
  let [x,z]=path[i];
  for(let j=1;j<=16;j++){
    const t=j/16,u=1-t;
    const at=k=>u**3*path[i][k]+3*u*u*t*path[i+1][k]+3*u*t*t*path[i+2][k]+t**3*path[i+3][k];
    const a=at(0),b=at(1);
    segments.push([x,z,a-x,b-z]);x=a;z=b;
  }
}

export function dormCourtLift(x,z){
  if(x<307||x>342||z<19||z>65)return 0;
  const dx=Math.abs(x-X),r=Math.hypot(dx,Math.max(0,N-z,z-S));
  if(r<=R){
    for(const bed of beds){
      const d=(z-bed.z)*bed.s;
      if(d<0||dx>radius)continue;
      const v=Math.hypot(dx,d);
      if(v<=radius)return (d<.28||v>=radius-.29) ? .209 : .139-.009*v/radius;
    }
    if(r>=R-.3&&!(z<N&&dx<1.42)&&Math.abs(z-(x<X?42.5:46))>1.89)return .079;
    return walkY;
  }
  for(const [a,b] of ties)if(x>=a&&x<=a+4.82&&Math.abs(z-b)<=1.89)return walkY;
  if(x<=327&&z<=44)for(const [a,b,u,v] of segments){
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    if((x-a-t*u)**2+(z-b-t*v)**2<=walkHalf**2)return walkY;
  }
  return 0;
}

export function dormCourtBlocked({x,z,k,s=1}){
  if(k>2||x<307||x>345||z<17||z>68)return false;
  const pad=(k===2?.77:1.8)*s;
  // Include projecting shrubs along the southeast edge. Keep the
  // surrounding canopy and avoid clearing the rest of the campus.
  if(Math.hypot(x-X,Math.max(0,N-z,z-S))<R+.28+pad)return true;
  if(x<313&&Math.abs(z-42.5)<2+pad||x>337&&Math.abs(z-46)<2+pad)return true;
  if(x>318&&x<327&&z>20&&z<28)return true;
  if(x<322&&z<40&&z>19){
    // Distance to the arc along the northwest verge.
    const r=Math.hypot(x-329.3,z-38.23);
    if(Math.abs(r-19.83)<1.77+pad)return true;
  }
  return false;
}

function plants(){
  const list=[
    [316.35,28.2,1.16,0],[332.2,25.7,.93,1],[338.5,32.27,.69,1],
    [339.61,40.52,.67,0],[339.94,54.84,.78,1],[332.2,65.18,.71,1],
    [309.95,53.8,.69,0],[311.49,59.2,1.22,1],
    [307.82,33.6,1.04,0],[309.06,49.15,1.09,1],
    // Frame the south end of the oval, leaving the middle open.
    [307.7,64.1,1.11,1],[313.27,66.6,.95,0],[317.66,64.78,.78,1],
    [337.6,66.8,1.07,0],[339.7,61.24,.85,1],[345.26,68.18,.83,0]
  ].map(([x,z,s,crown])=>({x,z,s,crown,k:0}));
  for(const z of [30.18,47.83]){
    for(let i=0;i<8;i++)list.push({x:306.58+.21*Math.cos(i*4),z:z+i*.91,
      k:2,s:1.08+.14*Math.sin(i*5+z),c:i%3?[1.02,1.17,.85]:[1.23,1.28,.82]});
  }
  for(const {z,s,tree:[x,t]} of beds){
    list.push({x,z:t,k:0,s:s<0?.89:1.05,crown:s<0?1:0,lift:.142});
    // Leave the centre open under each trunk. A clipped margin follows
    // the rear arc, with a lower return on the flat side of each bed.
    for(let i=0;i<13;i++){
      const a=(i+.55)*PI/13;
      list.push({x:X+4.1*Math.cos(a),z:z+s*4.1*Math.sin(a),k:2,lift:.14,
        s:.75+.12*Math.sin(i*2+s),c:i%4?[.92,1.18,.81]:[1.31,1.33,.76]});
    }
    for(let j=-4;j<=4;j++)list.push({x:X+j*.81,z:z+s*.67,k:2,s:.62+.05*Math.sin(j*7+s),
      lift:.14,c:[.89,1.27,.73]});
  }
  // The two low hedges end at the foot of the portico steps.
  for(const [x,z] of [[310.01,46.57],[340.41,49.53]]){
    for(let j=0;j<6;j++)list.push({x,z:z+.88*j,k:2,s:.88+.053*Math.sin(j*3),
      c:[.94,1.19,.74]});
  }
  return list;
}

function paving({patch,rng}){
  const random=rng(765766);
  // This footprint needs 816 × 1080 texels. Use one graded patch for
  // all the walks so their junctions never overlap or flicker.
  const mesh=patch(308,20,342,65,24,g=>{
    g.save();g.translate(-308,-20);
    const walk=()=>{
      const [p,u,v,q,a,b,c]=path;
      g.beginPath();g.moveTo(...p);g.bezierCurveTo(...u,...v,...q);
      // Inferred short return beneath the canopy, flush at the north lip.
      g.bezierCurveTo(...a,...b,...c);
    };
    walk();g.lineCap='round';g.lineWidth=2*walkHalf;g.strokeStyle='#baa991';g.stroke();
    g.lineWidth=2.44;g.strokeStyle='#d6cbba';g.stroke();
    // Short, level ties overlap the lowest tread by a few centimetres.
    for(const [x,z] of ties){
      g.fillStyle='#cabcab';g.fillRect(x,z-1.89,4.82,3.78);
      g.fillStyle='#e0d4bf';g.fillRect(x,z-1.69,4.82,3.38);
      g.fillStyle='#ad9d8a';
      for(let j=-2;j<=2;j++)g.fillRect(x,z+j*.58,4.82,.033);
    }
    g.beginPath();
    g.arc(X,N,R,PI,2*PI);g.arc(X,S,R,0,PI);g.closePath();g.clip();
    g.fillStyle='#8e9d90';g.fillRect(310,26,30,40);
    // Slight batch-to-batch variation and a half-course offset. The
    // shadow of the narrow centre strip is visible even in the aerial.
    const tones=['#949f92','#96a192','#959e93','#909d90','#99a595','#98a295'];
    for(let i=0;i<68;i++){
      const z=26.5+.58*i;
      for(let j=0;j<34;j++){
        const x=310+.92*j+.46*(i%2);
        g.fillStyle=tones[Math.floor(random()*tones.length)];
        g.fillRect(x,z,.89,.551);
      }
    }
    g.fillStyle='#627f69';g.fillRect(X-.87,38.35,1.74,12.68);
    for(let i=0;i<24;i++){
      g.fillStyle=i%3?'#738773':'#788d79';g.fillRect(X-.8,38.37+i*.544,1.6,.511);
    }
    for(const {z,s} of beds){
      g.beginPath();g.arc(X,z,radius,0,PI,s<0);g.closePath();g.fillStyle='#675b48';g.fill();
      for(let i=1;i<=5;i++){
        g.lineWidth=i*.163;g.strokeStyle='#40322218';g.stroke();
      }
    }
    g.beginPath();g.arc(X,N,R-.56,PI,2*PI);g.arc(X,S,R-.56,0,PI);g.closePath();
    g.lineWidth=.135;g.strokeStyle='#bec2a9';g.stroke();
    // Soft mottling in the aggregate and a scattering of dry leaves
    // under the two crowns, with no high-contrast repetitive edge.
    for(let i=0;i<3800;i++){
      g.fillStyle=i%2?'#4a503024':'#f1e7c529';
      g.fillRect(311+random()*28,26+random()*39,.09,.068);
    }
    for(const {z} of beds)for(let i=0;i<80;i++){
      const a=2*PI*random(),d=2.7+random()*3.3;
      g.beginPath();g.ellipse(X+d*Math.cos(a),z+d*Math.sin(a),.068,.036,a*1.8,0,2*PI);
      g.fillStyle=i%2?'#908156':'#8a7957';g.fill();
    }
    g.restore();
  },walkY);
  walkingJoints(mesh,34,45,.92,.58,true);
}

// Low segmented granite. Top and side faces follow the local slope.
// The horizontal cross route is flush through both entrance gaps.
function edging({ground,buf,lin}){
  const q=buf('plain',X,N),uv=[[0,0],[1,0],[1,.35],[0,.35]],up=[0,1,0];
  const stone=['#e1d8c1','#d4c9b2','#d8cfb9','#dbd3c2'].map(c=>lin(c));
  const skirt=lin('#a29987');
  function course(pair,n,h){
    const p=([x,z],y)=>[x,ground(x,z)+y,z];
    const side=(a,b)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      q.quad(p(a,-.027),p(b,-.027),p(b,h),p(a,h),[-dz/l,0,dx/l],uv,skirt);
    };
    for(let i=0;i<n;i++){
      let [a,b]=pair(i/n),[c,d]=pair((i+1)/n);
      const flip=(b[1]-a[1])*(c[0]-a[0])<(b[0]-a[0])*(c[1]-a[1]);
      if(flip)[a,b,c,d]=[c,d,a,b];
      q.quad(p(a,h),p(b,h),p(d,h),p(c,h),up,uv,stone[(i*7+Math.floor(i/3))%4]);
      side(c,a);side(b,d);
      if(i===0)flip?side(d,c):side(a,b);
      if(i===n-1)flip?side(a,b):side(d,c);
    }
  }
  function curve(z,s,r,w,h,n){
    course(t=>{
      const a=PI*t,x=Math.cos(a),u=s*Math.sin(a);
      return [[X+x*r,z+u*r],[X+x*(r-w),z+u*(r-w)]];
    },n,h);
  }
  // The outer border is almost flush, and stops at both walks.
  for(const s of [-1,1]){
    if(s>0)curve(S,s,R,.3,.079,54);
    else for(const d of [-1,1])course(t=>{
      const a=t*Math.acos(1.42/R),x=d*Math.cos(a),u=-Math.sin(a);
      return [[X+x*R,N+u*R],[X+x*(R-.3),N+u*(R-.3)]];
    },25,.079);
    const x=X+s*R,z=s<0?42.5:46;
    for(const [a,b] of [[N,z-1.89],[z+1.89,S]]){
      course(t=>[[x,a+(b-a)*t],[x-.3*s,a+(b-a)*t]],Math.ceil((b-a)/.79),.079);
    }
  }
  for(const {z,s} of beds){
    curve(z,s,radius,.29,.209,23);
    course(t=>{
      const x=X+(2*t-1)*(radius-.29);
      return [[x,z],[x,z+s*.28]];
    },11,.209);
    // Backfill rises just below the coping. A shallow radial falloff
    // darkens the root collar without adding a transparent shadow plane.
    const r=radius-.235;
    for(let j=0;j<23;j++){
      const bed=(i,t,h)=>{
        const a=PI*i/23,x=X+t*r*Math.cos(a),v=z+s*(.12+t*r*Math.sin(a));
        return [x,ground(x,v)+h,v];
      };
      const l=s>0?j:j+1,m=s>0?j+1:j;
      const corners=[bed(l,.014,.139),bed(m,.014,.139),bed(m,1,.13),bed(l,1,.13)];
      q.quad(...corners,up,corners.map(([a,,b])=>[(a-X)*.4,(b-z)*.4]),lin('#665746'));
    }
  }
}

export function makeDormCourt(site){
  if(![765,766].every(id=>site.tops.some(t=>t.academy===id)))return [];
  paving(site);
  edging(site);
  return plants();
}

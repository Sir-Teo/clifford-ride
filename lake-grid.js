import {walkU} from './road-wear.js';
import {grassBlock} from './shan-pavers.js';

// The short grass-block bays between the two west park entrances.
// Distances run east from the surveyed edge of 环湖西路.
const edge=z=>242.8-.7*(z-369.9)/500.2;
const site=r=>r?.i===621&&r.w===9&&r.p?.[0]?.[0]===238.3&&r.n==='环湖西路';
const rows=[[784,3],[797.5,2],[807.5,2]];
const landing=z=>Math.min(1,Math.max(0,(784-z)/4,(z-814.5)/3.6));
const rear=5.18,end=6.82;

export const westBayCut=(r,x,z)=>z>779.6&&z<818.2&&x>242&&x<244.4&&site(r);
export function westBayWalk(r,z){
  if(z<779||z>819.5||!site(r))return;
  return {offset:10.5,mix:Math.min(1,(z-779)/4.5,(819.5-z)/4.5),turn:.12};
}
function rise(u,z){
  const f=landing(z);
  return .166+.094*Math.min(1,u/rear)*(1-f)+.116*f;
}
export function westBayLift(x,z){
  if(z<777.549||z>820.251||x<242||x>249.1)return 0;
  const u=x-edge(z);
  if(u<-.015||u>end+.001)return 0;
  // The grass grid continues around the rounded ends, right up to
  // the stone edge. Only the soil under the palms stays at grade.
  const v=Math.min(Math.abs(z-796),Math.abs(z-806));
  if(v<1.4&&u>.1&&u<rear-.1&&u>.1+.29*(v-.62)/.47&&u>.39+.71*(v-1.09)/.31)return 0;
  return rise(u,z);
}

export function westBays({ground,buf,lin,mats,walls,drawDrain,roadY}){
  // South from the middle bays, the west lid comes first. The single
  // slot grate sits across from the opening after the second palm bed.
  const road=(u,z)=>{
    const x=edge(z)+u;
    return [x,ground(x,z)+roadY(5)+.012,z];
  };
  drawDrain(buf('kerb',233.5,808),(u,v)=>road(-9+v,808-u));
  for(const [u,z] of [[-5.58,806.15],[-3.19,807.9]]){
    const uv=[[0,0],[0,1],[1,1],[1,0]];
    buf('laneIron',237,z).quad(...uv.map(([x,y])=>road(u+.86*(x-.5),z+.86*(y-.5))),
      [0,1,0],uv,[1,1,1]);
  }
  if(mats)mats.shanPaver??=grassBlock();
  const grey=lin('#bfd6ed'),stone=lin('#cec8b9');
  const at=(u,z,h=0)=>{
    const x=edge(z)+u;
    return [x,ground(x,z)+rise(u,z)+h,z];
  };
  function strip(a,b,left,right){
    const p=[at(-.01,a),at(-.01,b),at(rear,b),at(rear,a)];
    if(left==null){
      buf('pave',245,a).quad(...p,[0,1,0],p.map(([x,,z])=>[x*.45,z*.45]),grey);
      return;
    }
    // The white stones on either half of a divide meet at the seam.
    // Crop one six-pixel course and shade the unmarked planting edges.
    const l=left?0:1/28,r=right?1:27/28,L=left?1:.7,R=right?1:.7;
    buf('shanPaver',245,a).quad(...p,[0,1,0],[[l,0],[r,0],[r,1],[l,1]],
      [.79,.76,.69],undefined,[L,R,R*.83,L*.83]);
  }
  function side(l,a,r,b){
    const bottom=([x,y,z])=>[x,y-.34,z];
    const p=at(l,a),q=at(r,b),d=Math.hypot(l-r,a-b);
    buf('kerb',245,a).quad(p,bottom(p),bottom(q),q,[(a-b)/d,0,(r-l)/d],
      [[0,0],[0,.34],[d,.34],[d,0]],stone);
  }
  function bed(z){
    const B=buf('hedge',245,z),K=buf('kerb',245,z);
    // A low bevel catches the light around the two road-facing
    // corners. The rear edge stays straight along the footway.
    const ring=(s,h)=>{
      const left=[[.1+s,.62],[.39+s*.7,1.09-s*.7],[1.1,1.4-s],[rear-.1-s,1.4-s]];
      return [...left.map(([u,v])=>at(u,z+1.5+v,h)),
        ...left.reverse().map(([u,v])=>at(u,z+1.5-v,h))];
    };
    const foot=ring(0,-.012),rim=ring(.081,.087),lip=ring(.14,.32),top=ring(.34,.48);
    const uv=p=>p.map(([x,,z])=>[x*.95,z*.95]);
    for(let i=0;i<3;i++){
      const cap=[top[i],top[i+1],top[6-i],top[7-i]];
      B.quad(...cap,[0,1,0],uv(cap),i===2?[1.05,1.04,.79]:[1.38,1.23,.85]);
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8,p=foot[i],q=foot[j],d=Math.hypot(q[0]-p[0],q[2]-p[2]);
      const x=(p[2]-q[2])/d,y=(q[0]-p[0])/d;
      K.quad(rim[i],p,q,rim[j],[x*.8,.6,y*.8],[[0,0],[0,.13],[d,.13],[d,0]],stone);
      B.quad(lip[i],rim[i],rim[j],lip[j],[x,0,y],[[0,0],[0,.24],[d,.24],[d,0]],[.78,.89,.64]);
      const bevel=[top[i],lip[i],lip[j],top[j]];
      B.quad(...bevel,[x*.6,.8,y*.6],uv(bevel),[1.41,1.28,.92]);
      walls.push([p[0],p[2],q[0],q[2]]);
    }
  }
  // Return the footway behind the vehicles at each end. The slight
  // overlap covers both the 1.5 m and 3 m pavement samples.
  for(const [a,b] of [[777.55,780],[780,784],[814.5,818.1],[818.1,820.25]]){
    strip(a,b);
    side(-.01,a,-.01,b);
  }
  side(end,777.55,-.01,777.55);
  side(-.01,820.25,end,820.25);
  for(const [a,n] of rows){
    for(let i=0;i<n;i++)strip(a+i*3.5,a+(i+1)*3.5,i>0,i<n-1);
  }
  // Follow the changes of grade, sharing each pair of rear walk
  // vertices within its paving batch. The grass joints are independent.
  const stops=[777.55,780,784,793,794.5,804.5,807.5,814.5,818.1,820.25];
  let previous;
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],p=buf('pave',245,a);
    const pair=z=>{
      for(const u of [rear,end])p.v(...at(u,z),0,1,0,walkU(16)+u-6,z-369.9,...grey);
    };
    if(p!==previous)pair(a);
    const j=p.nv-2;
    pair(b);
    // This diagonal follows the bend in the ground at the north return.
    p.tri(j,j+2,j+1,j+1,j+2,j+3);
    previous=p;
    side(end,b,end,a);
  }
  for(const a of [794.5,804.5]){
    const b=a+3;
    strip(a,b,false,false);
    bed(a);
  }
}

// Move the four generated parallel cars into perpendicular stalls,
// retaining the original paint draws and positions in the instance list.
const cars=[
  [794.5,789.25,1,[.83,.81,.75]],[800.7,792.75,-1,[.5,.53,.55]],
  [806.9,799.25,-1,[.57,.022,.016]],[813.1,812.75,-1,[.85,.84,.8]]
];
export function westBayVerge(items,roads){
  for(const t of items){
    const {x,z,k}=t;
    if(z<777.5||z>820.3||x<234||x>249.1)continue;
    if(k===4&&x>=234.1&&x<=234.2&&site(roads?.[621])){
      const m=cars.find(a=>a[0]===z);
      if(m)Object.assign(t,{x:edge(m[1])+2.6,z:m[1],s:m[2]*Math.PI/2,
        parkModel:0,samplePaint:1,c:m[3]});
    }else if(k===1&&x===244.6){
      if(z<779)t.z=776.2;
      else if(z===785||z===815.9){t.x=250.1;t.z=z===785?781:793}
      else {t.x=z===790.2||z===803.6?243.5:246.1;t.z=z<800?796:806}
    }else if(k===0&&x===247.85&&z===819.17){
      t.x=248;t.z=821.12;
    }else if(k===0&&x>=248&&westBayLift(x,z)){
      t.x=250.3;t.z=z>807?798:788;
    }else if(k===2&&x===245.7){
      t.x=249.8;
      t.z=780+(z-779.3)*.63;
      t.s*=.8;
    }
  }
}

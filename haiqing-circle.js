// Garden behind the two west-facing service ends along 458.
// The low stepped object remains a plinth. Its original use is unclear.
import {center,outer} from './haiqing-circle-plan.js';

const [cx,cz]=center,tau=2*Math.PI,N=72;
const radius=1.89,dark='#564f47',sand='#c9b7a3';
export function gardenPaving(x,z){
  if(x<cx-outer||x>cx+9||z<cz-outer||z>cz+9)return false;
  const u=x-cx,v=z-cz,r=Math.hypot(u,v);
  if(r<=outer)return r>=radius;
  const a=Math.atan2(v,u);
  return r<=8.64&&a>=Math.PI/6&&a<=Math.PI*5/12;
}

// Recessed pavers and concentric contrasting bands. Subdivide across
// the fall of the existing ground and close the exposed outside riser.
function paving({ground,buf,lin}){
  const p=(i,r,h)=>{
    const x=cx+r*Math.cos(i*tau/N),z=cz+r*Math.sin(i*tau/N);
    return [x,ground(x,z)+h,z];
  };
  function band(r,R,h,H,c,m='pave',l=0,n=N){
    const b=buf(m,cx,cz);
    for(let i=l;i<n;i++){
      const q=[p(i,r,h),p(i+1,r,h),p(i+1,R,H),p(i,R,H)];
      const normal=[0,1,0];
      if(r===R){
        const a=(i+.5)*tau/N,sign=Math.sign(h-H);
        normal.splice(0,3,sign*Math.cos(a),0,sign*Math.sin(a));
      }
      const tone=Array.isArray(c)?c[i%c.length]:c;
      const uv=q.map(([x,,z])=>[x*.563,z*.563]);
      b.quad(...q,normal,uv,lin(tone));
    }
  }
  band(.23,radius,.051,.07,'#ced08c','hedge');
  band(radius,radius,.07,.146,'#685649','plain');
  const trim=['#8d7564','#9a8675','#927e6b'];
  const brick=['#acaca5','#b0ada8','#b4b0ac','#b9b6b0','#b9b3aa'];
  for(const [a,b,c] of [[radius,2.01,trim],[2.01,2.22,'#e4dac7'],[2.22,3.06,brick],
    [3.06,3.16,trim],[3.16,4.14,brick],[4.14,5.15,brick],[5.15,5.24,trim],
    [5.24,5.57,brick],[5.57,outer,trim]])band(a,b,.146,.146,c);
  band(outer,outer,.146,-.1,'#826f5e','plain',15,N+6);
  for(const [r,R] of [[outer,6.67],[6.67,7.67],[7.67,8.51],[8.51,8.64]])
    band(r,R,.146,.146,R===8.64?trim:brick,'pave',6,15);
  band(8.64,8.64,.146,-.1,'#826f5e','plain',6,15);
  for(const k of [6,15]){
    const q=[p(k,outer,.146),p(k,8.64,.146),p(k,8.64,-.1),p(k,outer,-.1)];
    if(k===15)q.reverse();
    const s=k===6?1:-1,a=k*tau/N;
    buf('plain',cx,cz).quad(...q,[s*Math.sin(a),0,-s*Math.cos(a)],
      [[0,0],[1,0],[1,.09],[0,.09]],lin('#8d7a69'));
  }
}

function plinth({ground,cyl,walls}){
  const y=ground(cx,cz);
  let h=-.08;
  for(const [r,H,c] of [[.572,.283,dark],[.585,.048,'#897f6f'],[.48,.123,'#706553'],
    [.49,.05,'#b0a48e'],[.375,.105,dark],[.387,.039,'#9d9079'],
    [.248,.141,'#413e3a'],[.254,.031,'#928774'],[.129,.092,'#4a4237']]){
    cyl('plain',cx,y+h,cz,r,H,c,24);
    h+=H;
  }
  const p=i=>[cx+.576*Math.cos(i*tau/12),cz+.576*Math.sin(i*tau/12)];
  for(let i=0;i<12;i++)walls.push([...p(i),...p(i+1)]);
}

function seat({box,ground,walls},angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  const x=cx+c*8.18,z=cz+s*8.18,rot=-Math.PI/2-angle;
  const u=-s,v=c,point=t=>[x+t*u,z+t*v];
  const h=ground(x,z)+.514;
  for(const t of [-.725,.725]){
    const [a,b]=point(t),g=ground(a,b)-.12;
    box('plain',a,g,b,.247,h-g,.472,'#786855',rot);
  }
  box('pave',x,h,z,2.13,.116,.523,sand,rot);
  box('plain',x,h+.116,z,2.142,.039,.536,'#d8c8af',rot);
  walls.push([...point(-1.062),...point(1.062)]);
}

function cord({cyl,ground,beam,V,walls}){
  const x=-617.3,z=184.73,d=1.84;
  for(let i=0;i<=2;i++){
    const a=x+i*d,h=ground(a,z);
    cyl('metal',a,h-.06,z,.032,.72,dark,8);
    cyl('metal',a,h+.633,z,.042,.047,sand,8);
    if(i===2)break;
    for(const y of [.348,.623]){
      const p=t=>V(a+t*d,ground(a+t*d,z)+y-.094*4*t*(1-t),z);
      for(let j=0;j<5;j++)beam('metal',p(j/5),p((j+1)/5),.012,.012,'#76543c');
    }
  }
  walls.push([x,z,x+d*2,z]);
}

export function roundGarden(env){
  paving(env);
  plinth(env);
  seat(env,39*Math.PI/180);
  seat(env,63*Math.PI/180);
  cord(env);
  // The tall, thin cluster behind the stone seats and a broad shade
  // tree at the opposite end are visible from both camera stations.
  return [
    {x:-598.2,z:189.85,k:1,s:.86},{x:-596.92,z:190.73,k:1,s:.95},
    {x:-595.26,z:189.56,k:1,s:1.04},{x:-607,z:188.2,k:1,s:.88},
    {x:-599.84,z:178.2,k:0,s:.74},{x:-590,z:178.1,k:0,s:.68}
  ];
}

// Low masonry and capped piers below the garden-facing apartments.
// Soil is higher beside the south block, where the opaque base is deeper.
export function gardenRail({block,point,ground,quad,walls},s,outline){
  const p=outline.map(([u,v])=>{
    const [x,,z]=point(u,0,v);
    return [x,z,ground(x,z)-s.base];
  });
  const top=Math.max(...p.map(q=>q[2]))+(s.index===33||s.index===57 ? .791 : .279);
  for(let j=1;j<p.length;j++){
    const [u,v]=outline[j-1],[U,V]=outline[j],a=p[j-1],b=p[j];
    const h=Math.min(a[2],b[2])-.35,l=Math.hypot(u-U,v-V),n=Math.ceil(l/3.86);
    const rail=(y,H,t,c,m)=>block((u+U)/2,y,(v+V)/2,u===U?t:l,H,u===U?l:t,c,m);
    rail(h,top-h,.182,'#b5ab9a');
    rail(top,.084,.241,'#ded4be');
    rail(top+.998,.043,.062,'#343330','metal');
    const at=(t,y)=>[u+(U-u)*t,top+y,v+(V-v)*t];
    quad('walkupIron',[at(0,.084),at(1,.084),at(1,1),at(0,1)],'#353328',
      [[0,0],[l,0],[l,1],[0,1]]);
    for(let i=0;i<n;i++){
      block(...at(i/n,h-top),.331,top+1.167-h,.331,'#dfd8c9');
      block(...at(i/n,1.129),.414,.082,.414,'#afa58d');
      block(...at(i/n,1.209),.387,.064,.387,'#eee8d7');
      block(...at((i+.5)/n,.046),.045,.975,.045,'#353328','metal');
    }
    walls.push([a[0],a[1],b[0],b[1]]);
  }
}

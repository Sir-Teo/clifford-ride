// Dense street trees, bare branching trees and travellers' palms, from the
// models and batches the streets already load.

// Mango, fig and banyan close their crowns to the twigs. Fill an open
// crown with leaf clumps from the shrub model, lifted into the branches.
const clumps=[[0,0,4.7,1],[-.52,.1,4,.74],[.55,-.12,4.15,.78],[.05,.05,6.3,.74],[.08,.5,4.1,.7],[-.1,-.5,4.3,.7]];
export function denseTree(x,z,s,c,{n=4,crown=1,azimuth=x*1.7,stretch=1,spread=4}={}){
  const out=[{k:0,x,z,s,crown,c,azimuth,stretch}],a=Math.cos(azimuth),b=Math.sin(azimuth);
  for(const [u,v,h,r] of clumps.slice(0,n))out.push({k:2,
    x:x+(u*a-v*b)*spread*s,z:z+(u*b+v*a)*spread*s,s:4.5*r*s*spread/4,
    lift:(h-.9)*s*stretch,stretch:1.12*stretch,c,azimuth:azimuth+h*2});
  return out;
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
export function limb({buf},[x,y,z],[X,Y,Z],r,R,tint,sides=5){
  const L=Math.hypot(X-x,Y-y,Z-z)||1,d=[(X-x)/L,(Y-y)/L,(Z-z)/L];
  const t=Math.abs(d[1])>.8?[1,0,0]:[0,1,0];
  let a=[d[1]*t[2]-d[2]*t[1],d[2]*t[0]-d[0]*t[2],d[0]*t[1]-d[1]*t[0]];
  const l=Math.hypot(...a);a=a.map(v=>v/l);
  const b=[d[1]*a[2]-d[2]*a[1],d[2]*a[0]-d[0]*a[2],d[0]*a[1]-d[1]*a[0]];
  const n=i=>{const t=i*2*Math.PI/sides,c=Math.cos(t),s=Math.sin(t);return a.map((v,k)=>v*c+b[k]*s)};
  const B=buf('plain',x,z),at=(p,m,r)=>p.map((v,k)=>v+m[k]*r);
  for(let i=0;i<sides;i++){
    const p=n(i),q=n(i+1);
    B.quad(at([x,y,z],p,r),at([x,y,z],q,r),at([X,Y,Z],q,R),at([X,Y,Z],p,R),n(i+.5),uv,tint);
  }
}

// Frangipani in December: thick grey branches forking two or three times.
export function bareTree(env,x,z,h,tint=[.36,.31,.26]){
  const grow=(p,yaw,lean,l,r,level)=>{
    const q=[p[0]+Math.cos(yaw)*Math.sin(lean)*l,p[1]+Math.cos(lean)*l,p[2]+Math.sin(yaw)*Math.sin(lean)*l];
    limb(env,p,q,r,r*.72,tint,level?4:6);
    if(level===4)return;
    const n=level===0?3:2;
    for(let i=0;i<n;i++)grow(q,yaw+(i-(n-1)/2)*(level?1.5:2.1)+.5*Math.sin(level*3+i*2+x),
      Math.min(1.25,.3+.2*level+.14*((i*3+level)%3)),l*(.78-.05*(i%2)),r*.66,level+1);
  };
  grow([x,env.ground(x,z)-.1,z],x,.16,h*.3,h*.032,0);
  env.solid(x,z,.35,.35);
}

// Travellers' palm: leaf stalks in one plane, pale green at the base with
// a skirt of brown sheaths, and long torn blades.
export function travellersPalm(env,x,z,h,yaw){
  const {buf,ground,cyl}=env,y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw),B=buf('plain',x,z),foot=h*.46;
  cyl('plain',x,y-.1,z,.17,foot+.1,'#6b6253',7,.14);
  const p=(u,v,w=0)=>[x+c*u-s*w,y+v,z+s*u+c*w];
  for(let i=0;i<15;i++){
    const a=(i-7)*.12+.04*Math.sin(i*5),u=Math.sin(a),v=Math.cos(a),r=h*(.62+.12*v),t=i%2?.05:-.05;
    const q=(d,e,f=0)=>p(u*d-v*e,foot-.35+v*d+u*e-.3*Math.max(0,d/r-.55)*Math.abs(u)*r*.5,t+f);
    B.quad(q(0,-.06),q(0,.06),q(r*.48,.028),q(r*.48,-.028),[-s,.2,c],uv,i%3?[.42,.44,.15]:[.34,.38,.13]);
    const w=.33+.04*(i%3),leaf=i%3===0?[.16,.26,.055]:i%3===1?[.085,.17,.032]:[.22,.3,.075];
    for(const k of [-1,1]){
      B.quad(q(r*.34,0),q(r*.48,w*k,.07),q(r*.84,w*.9*k,.07),q(r,0),[-s,.35,c],uv,leaf);
      B.quad(q(r*.58,w*.5*k,.04),q(r*.62,w*1.25*k,.1),q(r*.7,w*1.2*k,.1),q(r*.7,w*.5*k,.04),[-s,.2,c],uv,leaf.map(v=>v*.8));
    }
  }
  for(let i=0;i<11;i++){
    const u=(i-5)*.085,a=(i-5)*.17,l=h*(.13+.02*(i%3));
    B.quad(p(u-.07,foot-.75+Math.abs(i-5)*.05,.1),p(u+.07,foot-.75+Math.abs(i-5)*.05,.1),
      p(u+Math.sin(a)*l+.09,foot-.5+Math.cos(a)*l,.13),p(u+Math.sin(a)*l-.09,foot-.5+Math.cos(a)*l,.13),[-s,.1,c],uv,
      i%2?[.27,.17,.11]:[.38,.27,.17]);
  }
  env.solid(x,z,.35,.35);
}

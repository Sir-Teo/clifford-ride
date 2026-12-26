// Source outline of the excavation east of the Hongfu Road junction.
// The four levels in the game export were an area-based fallback. The
// aerial shows shoring and a crane. See docs/hongfu-site.md.
const hash=a=>a?.reduce((h,x)=>Math.imul(31,h)+x|0,0);
const match=(b,h)=>b?.[0]===0&&b[1]===4&&!b[3]&&hash(b[4])===h;
const floor=27.2;
export function atLuyi25({x,z,k}){
  return k<=2&&x> -100.2&&x< -95.9&&z> -440.3&&z< -432.9;
}

export function individualSites(data,terr,box,pts){
  const apartment=data.buildings[843],pit=data.buildings[1904];
  const luyi25=match(apartment,254015698)?apartment:null;
  if(!match(pit,-1773733610)||terr.step!==12||box[0]!==-2350||box[2]!==-1900)
    return luyi25?{...data,luyi25}:data;
  const p=pts(pit[4]);
  // The signed distance threshold exceeds one diagonal of the DEM grid.
  // Triangles affected by the cut lie entirely inside the perimeter.
  const {nx,step,H}=terr;
  for(let j=101;j<=113;j++)for(let i=262;i<=274;i++){
    const x=box[0]+i*step,z=box[2]+j*step;
    if(p.every(([a,b],k)=>{
      const [u,v]=p[(k+1)%p.length],dx=u-a,dz=v-b;
      return dz*(x-a)-dx*(z-b)>17*Math.hypot(dx,dz);
    }))H[j*nx+i]=floor-.16;
  }
  return {...data,luyi25,hongfu:pit};
}

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const gable='#9da7a5',yellow='#edab36',slate='#3b4b4c';
function frame({box},a,b,w,h,c){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],L=Math.hypot(x,y,z);
  box('metal',(a[0]+b[0])/2,(a[1]+b[1]-h)/2,(a[2]+b[2])/2,w,h,L,c,
    Math.atan2(x,z),-Math.asin(y/L));
}

function towerCrane(env,x,z){
  const {box,cyl}=env;
  const steel=(a,b,w,c=yellow)=>frame(env,a,b,w,w,c);
  box('pave',x,floor,z,5.2,.88,5.2,'#989991');
  const mast=[[-.85,-.85],[.85,-.85],[.85,.85],[-.85,.85]];
  const h=floor+35.88;
  for(const [i,[u,v]] of mast.entries()){
    const [U,V]=mast[(i+1)%4];
    box('metal',x+u,floor+.88,z+v,.18,35,.18,yellow);
    for(let n=0;n<14;n++){
      const a=floor+.88+n*2.5;
      steel([x+u,a,z+v],[x+U,a,z+V],.098);
      steel([x+u,a+(n%2)*2.5,z+v],[x+U,a+(1-n%2)*2.5,z+V],.101);
    }
  }
  cyl('metal',x,h,z,1.58,.62,slate,16);
  const dx=-.777,dz=-Math.sqrt(1-dx*dx),rot=Math.atan2(dx,dz);
  const boom=(s,y,d=0)=>[x+dx*s+dz*d,h+.62+y,z+dz*s-dx*d];
  const block=(s,y,d,w,H,l,c)=>box('metal',...boom(s,y,d),w,H,l,c,rot);
  // Short counter-jib, rear ballast, glazed operator's cab and pendant ropes.
  block(-5.4,0,0,2.44,.42,11.2,yellow);
  for(let i=0;i<5;i++)block(-10.35+i*.54,.42,0,2.23,1.94,.5,gable);
  block(.56,0,1.57,1.42,2.15,2.41,yellow);
  block(.56,.72,1.57,1.47,1.24,2.46,'#36545c');
  for(const d of [-.8,.8]){
    steel(boom(0,0,d),boom(0,5.55),.17);
    steel(boom(-8.8,.6,d),boom(0,5.55),.066,slate);
    steel(boom(0,5.55),boom(28,1.53,d*.29),.056,slate);
    steel(boom(0,0,d),boom(40,0,d),.123);
    for(let i=0;i<20;i++){
      steel(boom(2*i,0,d),boom(2*i+1,1.53),.081);
      steel(boom(2*i+1,1.53),boom(2*i+2,0,d),.081);
    }
  }
  steel(boom(0,1.53),boom(40,1.53),.12);
  for(let i=0;i<=20;i++)steel(boom(i*2,0,-.8),boom(i*2,0,.8),.073);
  block(24,-.28,0,1.88,.36,1.27,slate);
  for(const s of [23.68,24.32])steel(boom(s,-.28),boom(24,-13),.044,slate);
  block(24,-13.56,0,.52,.76,.52,yellow);
  return h+6.17;
}

export function hongfuSite(env,p){
  const {ground,box,buf,lin}=env;
  const at=(u,v)=>mix(mix(p[0],p[3],u),mix(p[1],p[2],u),v);
  let low=Infinity;
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%4],L=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(L/3.4);
    const rot=Math.atan2(a[1]-b[1],b[0]-a[0]);
    for(let k=0;k<n;k++){
      const [x,z]=mix(a,b,(k+.5)/n),g=ground(x,z);
      low=Math.min(low,g);
      box('metal',x,g-.66,z,L/n+.015,3.08,.18,k%4?'#427674':'#396a68',rot);
      box('metal',x,g+2.42,z,L/n+.026,.095,.25,'#efe4c8',rot);
      box('plain',x,g-.79,z,L/n+.02,1.08,.35,'#8b8980',rot);
      const [u,v]=mix(a,b,k/n);
      box('metal',u,ground(u,v)-.61,v,.16,3.24,.21,gable,rot);
    }
  }
  // Subdivide the working surface across the existing terrain triangles.
  // Keep the street grades fixed. The deeper part is behind the hoarding.
  const face=(a,b,c,d,color)=>{
    const points=[a,b,c,d];
    buf('pave',a[0],a[1]).quad(...points.map(([x,z])=>[x,Math.max(floor,ground(x,z)+.12),z]),
      [0,1,0],points.map(([x,z])=>[x/4,z/4]),lin(color));
  };
  for(let i=0;i<30;i++)for(let j=0;j<30;j++){
    const u=(i+.6)/31,v=(j+.6)/31,w=1/31;
    const inside=i>7&&i<23&&j>7&&j<23;
    face(at(u,v),at(u,v+w),at(u+w,v+w),at(u+w,v),inside?
      ['#9b897a','#ab9282','#9b8d7f'][(i*5+j*7)%3]:'#bba790');
  }
  // Two sets of parallel raking braces visible in the northern corners.
  for(const side of [0,1]){
    const s=side?-1:1;
    for(const size of [.14,.22,.3,.39]){
      const a=at(side+s*size,.012),b=at(side+s*.012,size);
      const A=[a[0],ground(...a)+.23,a[1]],B=[b[0],ground(...b)+.23,b[1]];
      frame(env,A,B,.91,.83,'#d3cebe');
      for(const t of [.25,.75]){
        const [x,y,z]=mix(A,B,t);
        box('plain',x,floor-.6,z,.62,y-floor+.6,.62,gable);
      }
    }
  }
  // Stacks of timber formwork and rebar below the working jib.
  for(let i=0;i<14;i++){
    const [x,z]=at(.35+.059*(i%6),.36+.075*Math.floor(i/6));
    const a=i*.43,h=Math.max(floor,ground(x,z)+.12);
    box('plain',x,h-.64,z,3.25,.92,3.18,'#918370',a);
    for(let j=-3;j<=3;j++){
      box('metal',x+j*.26*Math.cos(a),h+.28,z-j*.26*Math.sin(a),.22,.23,3.43,
        i%2?'#a97654':'#995747',a);
    }
  }
  const [x,z]=at(.47,.62);
  const top=towerCrane(env,x,z);
  return {lo:Math.min(low,floor),top};
}

// East side of the name stone. The arching planting hides the end of
// this branch, so the path returns to grass instead of assuming an exit.
const stations=[[1327.8,84.53],[1329.97,84.21],[1331.42,83.78],[1332.79,83.21],
  [1334.11,82.48],[1335.32,81.63],[1336.46,80.62]];
// Match the kerb first, then ease into the grade of the garden.
const rise=[.168,.123,.058,.058,.058,.058,.046];
export function pebbleLift(x,z){
  if(x<1327.8||x>1336.46||z<79||z>85)return 0;
  for(let i=1;i<stations.length;i++){
    const [u,v]=stations[i];
    if(u<x)continue;
    const [a,b]=stations[i-1],f=(x-a)/(u-a),d=z-b-f*(v-b);
    return d>=-1.58&&d<=-.18?rise[i-1]+f*(rise[i]-rise[i-1]):0;
  }
  return 0;
}

export function pebbleGarden({ground,buf,cyl,walls,lin}){
  const bed=buf('plain',1332,84),walk=buf('pave',1332,84);
  const tint=lin('#c3a275'),stone='#c4b7a0',dark='#393536';
  const at=(x,z,h)=>[x,ground(x,z)+h,z];
  const surface=(B,P,C,s)=>B.quad(...P,[0,1,0],P.map(([x,,z])=>[s*x,s*z]),C);
  // A local seed keeps the scatter independent of other planting.
  let seed=687;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const gravel=[[.49,.31,.16],[.72,.55,.36],[.29,.22,.12],[.78,.63,.45]];
  const iron=lin(dark);
  let before,lastY;
  for(const [i,[x,z]] of stations.entries()){
    const point=(d,h)=>at(x,z+d,h),q=[point(-1.58,rise[i]),point(-.18,rise[i]),point(.1,rise[i]+.017),
      point(.12,.04),point(2.23,.043),point(4.2,.04)];
    if(i){
      // Close the exposed edge where the paving rises above the lawn.
      const a=before[0],b=q[0],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
      const foot=([x,y,z],j)=>[x,y-rise[j]-.03,z];
      bed.quad(a,b,foot(b,i),foot(a,i-1),[dz/length,0,-dx/length],
        [[0,0],[length,0],[length,.15],[0,.15]],[.49,.42,.34]);
      for(let j=0;j<5;j++){
        if(i===1&&j>0)break;
        surface(j?bed:walk,[before[j],before[j+1],q[j+1],q[j]],
          j===0?[.76,.69,.6]:j<3?[.51,.46,.39]:tint,j<3?.73:2.2);
      }
    }
    const prev=before,start=lastY,y=ground(x,z);
    before=q;lastY=y;
    if(!i)continue;
    cyl('plain',x,y-.042,z,.124,.591,stone,9);
    cyl('metal',x,y+.549,z,.111,.032,'#625c55',9);
    cyl('plain',x,y+.581,z,.128,.095,stone,9,.102);
    if(i===1)continue;
    const [u,v]=stations[i-1];
    // Sample the two triangles of each strip, including the diagonal.
    // The terrain below can differ from the top of the gravel bed.
    for(let j=0;j<48;j++){
      const t=.05+.9*(j+random())/48,d=.29+random()*3.77,k=d<2.23?3:4;
      const f=k===3?(d-.12)/2.11:(d-2.23)/1.97;
      const h=(1-Math.max(t,f))*prev[k][1]+Math.min(t,f)*q[k+1][1]+
        Math.abs(t-f)*(t>f?q[k][1]:prev[k+1][1]);
      const p=u+(x-u)*t,w=v+(z-v)*t+d,r=.019+.034*random();
      const a=bed.nv,c=gravel[j%4],s=j%3?1:-1;
      bed.v(p-r,h+.005,w,0,1,0,0,0,...c);
      bed.v(p,h+.006,w+s*r,0,1,0,0,1,...c);
      bed.v(p+r,h+.004,w-s*r*.64,0,1,0,1,0,...c);
      bed.tri(a,s>0?a+1:a+2,s>0?a+2:a+1);
    }
    walls.push([u,v,x,z]);
    // Hang the chain from the posts independently of the terrain below.
    const span=Math.hypot(x-u,z-v);
    for(let k=0;k<=8;k++){
      const t=k/8,h=start+(y-start)*t+.51-.84*t*(1-t),a=bed.nv;
      for(const top of [0,1])bed.v(u+(x-u)*t,h+.027*top,v+(z-v)*t,
        (v-z)/span,0,(x-u)/span,t,top,...iron);
      if(k)bed.tri(a-2,a,a+1,a-2,a+1,a-1);
    }
  }
  // Hooded path light just inside the first post, beside the boulder.
  const lx=1330.16,lz=84.79,base=ground(lx,lz);
  cyl('metal',lx,base,lz,.091,.335,dark,6);
  cyl('plain',lx,base+.335,lz,.083,.14,'#e5e9ee',6);
  cyl('metal',lx,base+.398,lz,.089,.014,dark,6);
  cyl('metal',lx,base+.475,lz,.1,.065,dark,6,.073);
  for(const [x,z,r] of [[1330.22,85.83,.38],[1333.25,85.31,.17],[1335.1,85.4,.47],
    [1335.81,84.96,.33],[1336.36,84.61,.26]]){
    const y=ground(x,z);
    cyl('plain',x,y-.155,z,r,.155+.44*r,'#84735f',7,r*.911);
    cyl('plain',x,y+.44*r,z,r*.911,.36*r,'#998a79',7,r*.46);
  }
}

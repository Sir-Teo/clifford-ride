import {poolTone,basinRing} from './hupan-basins.js';
import {poolside} from './hupan-poolside.js';
// 湖畔豪庭. Keep the lot limits, slopes, pools and path openings of the
// detailed scene. Bake the pale coping and wall caps into existing batches.
import {hupanHeight} from './hupan-roofs.js';
import {hupanYard} from './hupan-east.js';
import {wallSeed} from './architecture.js';
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];

// The walls on either side of each passage have just two stacks of
// casements. Keep the same axes and floor pitch as hupanEast / hupanWest.
export function gardenReturnWall(s,i,n,{p,lo,top},bottom,body,glass,lin){
  if(!(i===1&&s.end&&s.group<5||i===3&&s.start&&s.group>0))return false;
  const [x,z]=p[i],X=p[(i+1)%4][0],west=s.front>0;
  const low=lo+(west?3.2:0),high=lo+9.6;
  const paint=lin('#f6f5ee'),plaster=uv.map(()=>[.15,.15]);
  const panel=(a,b,l,h,shade,slot)=>{
    const pane=slot!==undefined;
    // Layout 6 uses the narrow two-light window in the tower atlas.
    const id=pane?(wallSeed(s.seed,i,slot)&65520)+6:undefined;
    const tex=pane?[[0,0],[1,0],[1,west?2:3],[0,west?2:3]]:plaster;
    (pane?glass:body).quad([a,l,z],[b,l,z],[b,h,z],[a,h,z],n,tex,paint,id,shade);
  };
  panel(x,X,bottom,low,[.58,.58,.79,.79]);
  panel(x,X,high,top,[.92,.92,1,1]);
  const bays=west?[[-.191,1.42],[.213,1.42]]:[[-.204,1.53],[.29,1.95]];
  if(x>X)bays.reverse();
  let last=x;
  for(const [j,[v,w]] of bays.entries()){
    const centre=s.x+s.depth*v,d=Math.sign(X-x)*w;
    panel(last,centre-d,low,high,[.79,.79,.92,.92]);
    panel(centre-d,centre+d,low,high,[.79,.79,.92,.92],j);
    last=centre+d;
  }
  panel(last,X,low,high,[.79,.79,.92,.92]);
  return true;
}

export function compactHupanCourt({buf,lin,walls},s){
  const {outer,back,pitch,z,base,deck,foundation,index,group,start,end,pool}=s;
  const h=base+deck,lo=z-pitch/2,hi=z+pitch/2;
  const body=buf('plain',outer,z),pave=buf('pave',outer,z);
  const finish=lin('#e4e1d7'),cap=lin('#faf8f0');
  const slab=[[outer,h,lo],[outer,h,hi],[back,h,hi],[back,h,lo]];
  if(outer>back)slab.reverse();
  const [surface,tone]=hupanYard(s);
  buf(surface,outer,z).quad(...slab,up,slab.map(([x,,z])=>[x*.38,z*.38]),lin(tone),undefined,[.77,.86,.83,.73]);

  // The five cross passages already have their own walls. Add the rear
  // and the shared garden partitions, closing each end of the two rows.
  function wall(x,z,X,Z,y){
    walls.push([x,z,X,Z]);
    const l=Math.hypot(X-x,Z-z),nx=(Z-z)/l,nz=(x-X)/l;
    const a=(t,v)=>[x+t*nx,v,z+t*nz],b=(t,v)=>[X+t*nx,v,Z+t*nz];
    const top=y+.069,bottom=base+foundation;
    for(const d of [-1,1]){
      const q=.09*d;
      const p=[a(q,bottom),a(q,top),b(q,top),b(q,bottom)];
      if(d<0)p.reverse();
      body.quad(...p,[nx*d,0,nz*d],[[0,0],[0,1],[l*.37,1],[l*.37,0]],finish,undefined,[.65,1,1,.65]);
    }
    body.quad(a(.09,top),a(-.09,top),b(-.09,top),b(.09,top),up,uv,cap);
  }
  wall(outer,lo,outer,hi,h+1.76);
  const partition=base+Math.max(1.28,deck+1.91);
  if(!start||index===0)wall(outer,lo,back,lo,partition);
  if(end&&group===5)wall(outer,hi,back,hi,partition);
  if(s.front<0)compactRooflight(body,s,base+hupanHeight(s),lin);
  poolside({buf,lin,walls},s);
  if(!pool)return;

  // Preserve both the round and the L-shaped outlines. The same edges
  // define the swimming basin, tile border and collision in either mode.
  const {p}=pool,water=buf('white',outer,z),offset=water.nv;
  const tint=lin(poolTone(s));
  basinRing({buf,lin},s);
  for(const [x,z] of p)water.v(x,h+.033,z,0,1,0,x/5,z/5,...tint);
  const contour=p.map(([x,z])=>new Vector2(x,z));
  for(const tri of ShapeUtils.triangulateShape(contour,[]))
    water.tri(...tri.map(i=>offset+i));
  const stone=lin('#f0dfc3');
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
    walls.push([x,z,X,Z]);
    const len=Math.hypot(X-x,Z-z),u=(X-x)/len,v=(Z-z)/len;
    const pt=(d,t)=>[x+d*u-t*v,h+.058,z+d*v+t*u];
    pave.quad(pt(-.08,-.17),pt(-.08,.17),pt(len+.08,.17),pt(len+.08,-.17),up,
      [[0,0],[0,.17],[len*.5,.17],[len*.5,0]],stone);
  }
}

// The east row has a small rooflight near the street-facing end. In the
// film at 01:21 the pale surrounds are visible across the darker decks.
function compactRooflight(B,{x,z,width,depth},y,lin){
  const trim=lin('#f0efe6'),glass=lin('#51747c'),flat=uv.map(()=>[.15,.15]);
  const panel=(x,z,w,d,h,c)=>B.quad([x-w,h,z-d],[x-w,h,z+d],[x+w,h,z+d],[x+w,h,z-d],up,flat,c);
  const a=depth/2,b=width/2;
  for(const s of [-1,1]){
    panel(x+s*(a-.1),z,.1,b,y+.04,trim);
    panel(x,z+s*(b-.1),a-.2,.1,y+.04,trim);
  }
  const u=x-.256*depth,v=z+.189*width,h=y+.55;
  const corners=[[-1.28,-1.56],[-1.28,1.56],[1.28,1.56],[1.28,-1.56]];
  for(let i=0;i<4;i++){
    const [r,t]=corners[i],[R,T]=corners[(i+1)%4];
    B.quad([u+r,y,v+t],[u+R,y,v+T],[u+R,h,v+T],[u+r,h,v+t],
      [Math.sign(t-T),0,Math.sign(R-r)],flat,trim,undefined,[.74,.74,1,1]);
  }
  panel(u,v,1.37,1.65,h,trim);
  panel(u,v,1.05,1.34,h+.035,glass);
}

// Four broad garden fronts between the two cross paths in the film.
// Keep continuous casement UVs around the chords of each projecting bay.
// The original wall stays behind them and closes the ground floor.
export function gardenBays(body,facade,s,x,roof,id,lin){
  const trim=lin('#f6f3ea'),sand=lin('#b69c8d'),glass=lin('#c8d4ce');
  const h=roof-.065,base=h-6.6;
  for(const side of [-1,1]){
    const wide=side===(s.index%3===0?1:-1);
    const width=s.width*(wide?.438:.407),z=s.z+side*s.width*.23;
    const bow=wide?.71:.25,reach=wide?1.53:1.04;
    const edge=[[-.5,0],[-.5,reach-bow],[-.24,reach-.08],[.24,reach-.08],[.5,reach-bow],[.5,0]];
    for(let i=1;i<edge.length;i++){
      const [a,u]=edge[i-1],[b,v]=edge[i];
      const dz=(b-a)*width,dx=v-u,len=Math.hypot(dx,dz);
      const n=[dz/len,0,-dx/len];
      const A=y=>[x+u,y,z+a*width],B=y=>[x+v,y,z+b*width];
      const U=i===1?-.25:2*a+1,V=i===5?2.25:2*b+1;
      for(const y of [base,base+3.26]){
        const top=y===base?base+3.26:h-.23;
        facade.quad(A(y+.23),B(y+.23),B(top),A(top),n,
          [[U,0],[V,0],[V,1],[U,1]],glass,id,[.73,.73,1,1]);
      }
      for(const y of [base,base+3.26,h-.23])
        body.quad(A(y),B(y),B(y+.23),A(y+.23),n,uv,trim);
      if(!dz)continue;
      body.quad([x,h,z+a*width],[x,h,z+b*width],B(h),A(h),up,uv,sand);
      body.quad(A(base),B(base),[x,base,z+b*width],[x,base,z+a*width],[0,-1,0],uv,sand);
    }
  }
}

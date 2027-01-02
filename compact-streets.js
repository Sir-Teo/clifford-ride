// Street-level additions use the full survey coordinates, but omit the
// rear gardens, room furniture and individually meshed ironwork.
import {SphereGeometry} from './lib/three.module.min.js';
import {lampUV} from './compact-lanterns.js';
import {fuxiangCorner} from './aqu-corner.js';
import {aquSigns} from './aqu-ride.js';
import {fulinCorner} from './bqu-corner.js';
import {equPaths} from './equ-paths.js';
import {equGardens} from './equ-gardens.js';
import {drawEquHedges} from './equ-hedges.js';
import {compactEquStairs} from './equ-stairs.js';
import {equCars} from './equ-parking.js';
import {fitHupan,laneX} from './hupan-site.js';
import {compactHupanCourt} from './compact-hupan-courts.js';
import {hupanPaths} from './hupan-paths.js';
import {hupanRoad} from './hupan-road.js';
import {hupanTrees} from './hupan-trees.js';
import {hupanCars} from './hupan-cars.js';
import {hupanOpenings,hupanPortico,shadeDrive} from './compact-hupan.js';
import {villas} from './garden-lane.js';
import {ninthPorch} from './garden-ninth.js';
import {spatialHash} from './navigation.js';
import {raised,overDeck} from './lake-drive-plan.js';

function paving({buf,lin},x,z){
  const b=buf('pave',x,z);
  return (p,c,n=[0,1,0])=>b.quad(...p,n,p.map(([X,Y,Z])=>[X*.62,(Y+Z)*.62]),lin(c));
}

// Keep the same kerb and threshold elevations as the full terraces. Use
// longer panels over the level stretches and one face for each riser.
function eastCourts(site,sites){
  const natural=site.ground,ground=raised(natural),env={...site,ground},{roads}=env;
  const paths=equPaths(sites,ground,roads),cars=equCars(sites,ground,roads,paths);
  const plants=equGardens(sites,ground,roads,cars,paths,natural);
  drawEquHedges(env,sites,paths,cars);
  for(const s of sites)if(s.side)compactEquStairs(env,s);
  for(const {a,tx,tz,half:h,length,start,end,n,y,rise,point,height,site} of paths.walks){
    const pave=paving(env,...a);
    const p=(u,v,Y=height(u,v))=>{
      const [x,z]=point(u,v);
      return [x,Y,z];
    };
    const step=(l,r,Y)=>pave([p(l,-h,Y),p(r,-h,Y),p(r,h,Y),p(l,h,Y)],'#ddd4c2');
    if(n){
      step(0,start,y);
      for(let j=0;j<n;j++){
        const u=start+j*(end-start)/n,v=start+(j+1)*(end-start)/n,H=y-j*rise;
        step(u,v,H);
        pave([p(v,-h,H),p(v,h,H),p(v,h,H-rise),p(v,-h,H-rise)],'#908676',[tx,0,tz]);
      }
      for(const i of [-1,1])pave([p(0,i*h,y),p(end,i*h,y),p(end,i*h),p(0,i*h,ground(...a))],
        '#ada18a',[-tz*i,0,tx*i]);
    }
    const count=Math.ceil((length-end)/1.8);
    for(let j=0;j<count;j++){
      const u=end+(length-end)*j/count,v=end+(length-end)*(j+1)/count;
      pave([p(u,-h),p(v,-h),p(v,h),p(u,h)],site%2?'#c2b7a6':'#c3bfb5');
    }
  }
  const parking=spatialHash(6);
  for(const {x,z,s} of cars){
    const pave=paving(env,x,z),c=Math.cos(s),t=Math.sin(s);
    const p=(u,v)=>{
      const X=x+c*u+t*v,Z=z-t*u+c*v;
      return [X,ground(X,Z)+.056,Z];
    };
    for(let j=-1;j<1;j++){
      const a=j*2.58,b=a+2.58;
      pave([p(-1.19,a),p(1.19,a),p(1.19,b),p(-1.19,b)],'#aba597');
    }
    parking.put(x-3,z-3,x+3,z+3,{x,z,c,t});
  }
  const lift=(x,z)=>{
    const h=paths.lift(x,z);
    if(h>=.056)return h;
    for(const p of parking.get(x,z)){
      const u=x-p.x,v=z-p.z;
      if(Math.abs(u*p.c-v*p.t)<1.19&&Math.abs(u*p.t+v*p.c)<2.58)return .056;
    }
    return h;
  };
  return {walks:paths.walks,items:[...cars,...plants],lift:(x,z)=>overDeck(lift(x,z),natural,ground,x,z)};
}

// The western garages are low on the southern rise. Keep the drive
// separate from the pedestrian steps so the wheels follow a single slope.
function approach(env,s){
  const {ground}=env,{front:f,pitch,z,base,garageY}=s;
  const {west,car,half,door,front}=hupanOpenings(s);
  const x=front-.038*f,pave=paving(env,x,z);
  const trim=hupanPortico(env,s),[parked]=hupanCars([s]);
  const kerb=u=>{
    const Z=z+f*u,X=laneX(Z)-f*2.9;
    return [X,ground(X,Z)+.15,Z];
  };
  const edge=(u,h)=>[x,h,z+f*u];
  const stops=[-pitch/2,car-half,car+half,door-.92,door+.92,pitch/2].sort((a,b)=>a-b);
  const lower=Math.max(...[-.91,.91].map(u=>ground(x,z+f*(door+u))))+.09;
  const deck=base+garageY;
  for(let i=1;i<stops.length;i++){
    const u=stops[i-1],v=stops[i],d=(u+v)*.5;
    const h=Math.abs(d-door)<.91?lower:deck;
    const a=edge(u,h),b=kerb(u),c=kerb(v),d1=edge(v,h);
    const stone=['#e3d3bf','#cecbc1','#b9b6ae','#d9baa1','#cabeae'][s.index%5];
    const drive=Math.abs(d-car)<half;
    if(drive&&parked)shadeDrive(env,[a,b,c,d1],stone,parked);
    else pave([a,b,c,d1],drive?stone:'#b9b6ac');
    const basePoint=([X,,Z])=>[X,ground(X,Z)-.18,Z];
    if(i===1)pave([a,b,basePoint(b),basePoint(a)],'#94816b',[0,0,-f]);
    if(i===stops.length-1)pave([c,d1,basePoint(d1),basePoint(c)],'#94816b',[0,0,f]);
    if(h===lower)for(const j of [-1,1]){
      const U=door+j*.92;
      const A=edge(U,h),K=kerb(U),E=edge(U,deck);
      const p=[E[0]+.01*f,E[1]+.01,E[2]];
      if(Math.abs(deck-h)>.01)pave([A,K,p,E],'#90816f',[0,0,-j*f]);
    }
  }
  const [X,Y]=kerb(door),n=Math.max(1,Math.ceil((base-lower)/.17));
  const landing=west?.35:.75,top=base+.025;
  const run=Math.min(.314,(Math.abs(X-x)-landing-.12)/n);
  const rise=(top-lower-(Y-lower)*(landing+run*n)/Math.abs(X-x))/n;
  const pt=(d,h,u)=>[x+f*d,h,z+f*(door+u*.92)];
  for(let j=0;j<n;j++){
    const d=landing+run*(j+1),h=top-rise*j,l=j?d-run:0;
    pave([pt(l,h,-1),pt(d,h,-1),pt(d,h,1),pt(l,h,1)],'#eee2cd');
    pave([pt(d,h,-1),pt(d,h,1),pt(d,h-rise,1),pt(d,h-rise,-1)],'#a5937c',[f,0,0]);
    const lip=u=>pt(d+.009,h+u,-1),cap=u=>pt(d+.009,h+u,1);
    trim.quad(lip(-.036),cap(-.036),cap(.006),lip(.006),[f,0,0],
      [[0,0],[1,0],[1,1],[0,1]],env.lin('#f4f0e6'));
  }
  const wallBase=Math.min(lower,deck)-.28;
  for(const i of [-1,1])for(let j=0;j<n;j++){
    const d=j?landing+run*j:0,end=landing+run*(j+1),h=top-rise*j;
    pave([pt(d,h,i),pt(end,h,i),pt(end,wallBase,i),pt(d,wallBase,i)],'#bda994',[0,0,i*f]);
  }
}

function lakeVillas(env,sites){
  const {ground,box}=env;
  const lots=sites.map(s=>fitHupan(s,ground));
  hupanRoad(env);
  if(env.roads.length)hupanPaths(env,lots);
  for(const s of lots){
    approach(env,s);
    compactHupanCourt(env,s);
  }
  const plants=hupanTrees(lots).filter(t=>t.hupanPlanter||t.k!==2||t.x>154&&t.x<176);
  for(const t of plants){
    const {x,z,y}=t,lo=ground(x,z);
    if(t.hupanPlanter){
      const h=Math.max(y,lo+.18);
      box('plain',x,lo-.16,z,.96,h-lo+.16,.96,'#bbb3a6');
      box('white',x,h-.06,z,1.02,.08,1.02,'#f0ede6');
      t.y=h;
    }
  }
  return plants;
}

// Fuxiang Eighth Street has a single globe beside the two nameplates.
// A fixed UV picks the middle of the lit panel. Its default alpha leaves
// this public fixture on throughout the evening and night.
function signGlobe({buf,lin}){
  return (material,x,y,z,r,c)=>{
    const b=buf('compactHome',x,z),k=b.nv,rgb=lin(c);
    const sphere=new SphereGeometry(r,12,8);
    const {position,normal}=sphere.attributes;
    for(let i=0;i<position.count;i++)
      b.v(x+position.getX(i),y+position.getY(i),z+position.getZ(i),
        normal.getX(i),normal.getY(i),normal.getZ(i),...lampUV,...rgb);
    for(const i of sphere.index.array)b.tri(k+i);
    sphere.dispose();
  };
}

export function compactStreets(env){
  const {D}=env;
  if(D.buildings)for(const v of villas)if(v.row===17||v.row===18){
    const base=Math.max(...v.p.map(p=>env.ground(...p)))+.19;
    for(const g of v.quarters??[v])ninthPorch(env,g,base,true);
  }
  if(D.aqu)for(const args of aquSigns)fuxiangCorner({...env,ball:signGlobe(env)},...args);
  if(D.bqu)fulinCorner(env);
  return {
    hupanPlants:D.hupan?lakeVillas(env,D.hupan.sites):[],
    equGround:D.equ?eastCourts(env,D.equ.sites):null
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {Ray,Vector3} from '../lib/three.module.min.js';
import {adminEntry,threshold} from '../school-south-plan.js';
import * as W from '../world.js';
import {lawnRoots} from '../academy-lawn-trees.js';
import {galleryPair} from '../academy-gallery.js';
import {clippedLawns} from '../academy-lawn.js';
import {academyWall,academyLift} from '../academy-site.js';
import {makeAcademyPlaza,academyPlazaBlocked,setPlaza2018} from '../academy-plaza.js';

W.setData(data);
W.prepRoads();
const tops=[767,5776,5777].map(academy=>{
  const [,floors,,,ring]=W.D.buildings[academy],p=W.pts(ring);
  const lo=Math.max(...p.map(v=>W.ground(...v)))+.25;
  return {academy,p,floors,lo,top:lo+3.6*floors+1};
});
const cells={},parts=[],signs=[],solids=[],patches=[];
const finite=(...v)=>assert.ok(v.every(Number.isFinite),v.join(','));
const env={...W,tops,buf:m=>cells[m]??=new W.Buf(),
  box(m,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
    finite(x,y,z,w,h,d,ry,rx,rz);assert.ok(w>0&&h>0&&d>0);
    parts.push({m,x,y,z,w,h,d,ry,rx});
  },
  cyl(m,x,y,z,r,h,c,n){
    finite(x,y,z,r,h,n);assert.ok(r>0&&h>0);
    parts.push({m,x,y,z,w:r*2,h,d:r*2,ry:0});
  },
  solid(x,z,w,d,ry=0){finite(x,z,w,d,ry);solids.push({x,z,w,d,ry});},
  sign(s,x,y,z,ry,w,h,o){finite(x,y,z,w,h,ry);signs.push({s,x,y,z,ry,w,h});},
  patch(x,z,X,Z,k,draw,h){
    patches.push([x,z,X,Z,k,h]);
    const ctx=new Proxy({},{get:()=> (...args)=>finite(...args.filter(a=>typeof a==='number'))});
    draw(ctx,X-x,Z-z);
  }
};
const trees=makeAcademyPlaza(env);

test('the coping closes each lawn with matching mitres and upward-facing tops',()=>{
  const loops=[],turf=new W.Buf();
  let samples=0;
  clippedLawns({ground:(x,z)=>{samples++;return W.ground(x,z)},lin:W.lin,
    buf:m=>m==='academyTurf'?turf:{quad:(a,b,c,d,n)=>{if(n[1]===1)loops.push([a,b,c,d])}}});
  assert.ok(samples<=1650);
  assert.equal(loops.length,4*68);
  for(let i=0;i<loops.length;i++){
    const [a,b,c,d]=loops[i],next=loops[i%68===67?i-67:i+1];
    assert.deepEqual(c,next[1]);
    assert.deepEqual(d,next[0]);
    assert.ok((b[2]-a[2])*(d[0]-a[0])>(b[0]-a[0])*(d[2]-a[2]));
    assert.ok(Math.abs(a[1]-W.ground(a[0],a[2])-.251)<1e-6);
  }
});

test('the four lawn grids and the round bed share vertices and close the last ring',()=>{
  const turf=new W.Buf(),rim=new W.Buf();
  clippedLawns({ground:W.ground,lin:W.lin,buf:m=>m==='academyTurf'?turf:rim});
  assert.equal(turf.nv,4*25*11+1+3*80);
  assert.equal(turf.ni,2320*3);
  const indices=turf.I.subarray(0,turf.ni);
  assert.ok(indices.every(i=>i<turf.nv));
  assert.equal(new Set(indices).size,turf.nv);
  assert.deepEqual([...indices.slice(0,6)],[0,11,12,0,12,1]);
  assert.deepEqual([...indices.slice(-6)],[1260,1340,1261,1260,1261,1181]);
});

test('three academy tags are required before changing the school approach',()=>{
  for(const t of tops)assert.deepEqual(makeAcademyPlaza({tops:tops.filter(u=>u!==t)}),[]);
  assert.equal(patches.length,1);
  const [x,z,X,Z,k,h]=patches[0];
  assert.ok(x===254&&X===342&&Math.max(X-x,Z-z)*k<=2048);
  assert.ok(h>W.roadY(W.roads[408].c)&&h<W.roadY(W.roads[409].c));
  assert.ok(parts.some(p=>p.m==='hedge'&&p.x===307.65&&p.z===-152.45&&p.w>6));
  assert.equal(trees.length,9);
  assert.equal(trees.filter(p=>p.k===1&&p.x<290&&p.z> -145).length,2);
});

test('the two school signs and the administration sign face the circular lawn',()=>{
  const english=signs.filter(t=>/[A-Z]/.test(t.s));
  assert.deepEqual(english.map(t=>t.s),['ELEMENTARY','ELEMENTARY','ADMINISTRATION']);
  for(const [i,{x,y,z,ry}] of english.entries()){
    const dx=307.65-x,dz=-152.45-z;
    assert.ok((dx*Math.sin(ry)+dz*Math.cos(ry))/Math.hypot(dx,dz)>.995);
    assert.ok(y-W.ground(x,z)>(i===2?8:4.8));
    assert.ok(!tops.some(t=>W.inside(t.p,x,z)));
  }
});

test('Administration arch, projecting side lights and full-height tiled pillars',()=>{
  const sign=signs.find(t=>t.s==='ADMINISTRATION'),z=sign.z,base=W.ground(330.14,z)+.13;
  const bays=parts.filter(t=>t.x>330&&t.x<330.1&&t.w>4&&t.h>5);
  assert.equal(bays.length,2);
  const span=Math.abs(bays[0].z-bays[1].z)+bays[0].w;
  // The printed area is roughly one quarter of the portico at 00:07.
  assert.ok(sign.w*.95/span>.23&&sign.w*.95/span<.28);
  const crest=signs.find(t=>!t.s&&Math.abs(t.z-z)<.001&&t.y>sign.y);
  assert.ok(crest&&crest.y>sign.y+.6&&crest.w<span*.05);
  const sash=parts.find(t=>t.rx<-.4&&t.z<z-6&&t.x>328&&t.x<330&&t.w>.6);
  assert.ok(sash&&sash.x<bays[0].x-bays[0].d/2);
  for(const bay of bays){
    assert.ok(bay.x-bay.d/2<sign.x,'cornice projects past the crown');
    assert.ok(bay.y>base+3.5&&bay.y<base+3.7);
    const u=z+Math.sign(bay.z-z)*2.39;
    assert.ok(solids.some(p=>Math.abs(p.z-u)<.001&&p.w===.492));
    const {P,nv}=cells.white,ys=[];
    for(let i=0;i<3*nv;i+=3)
      if(Math.abs(Math.hypot(P[i]-330.154,P[i+2]-u)-.246)<.001)ys.push(P[i+1]);
    assert.ok(Math.min(...ys)<base&&Math.max(...ys)>base+8);
  }
});

test('Administration roof steps up on both sides of the arch, clear of the sightline',()=>{
  const {top,p}=tops.find(t=>t.academy===5777);
  const {z}=signs.find(t=>t.s==='ADMINISTRATION');
  const shoulders=parts.filter(b=>b.x>339&&b.w>6&&b.d>5&&b.y+b.h>top+1.5);
  assert.equal(shoulders.length,2);
  for(const side of [-1,1]){
    const box=shoulders.find(b=>(b.z-z)*side>0);
    assert.ok(box&&W.inside(p,box.x,box.z));
    const gap=Math.abs(box.z-z)-box.d/2;
    assert.ok(gap>9&&gap<10&&box.y<=top&&box.y+box.h<top+2.1);
  }
  const canopy=parts.find(b=>Math.abs(b.z-z)<.01&&b.x>336&&b.w>18&&b.y>top-.5);
  assert.ok(canopy&&canopy.y+canopy.h<=top&&canopy.d>4);
});

test('glazing follows the curved wall and the two square fronts',()=>{
  const panes=cells.foyer;assert.ok(panes.nv>500);
  const panels=new Set();
  for(let i=0;i<panes.nv;i+=4){
    let x=0,y=0,z=0;
    for(let j=i;j<i+4;j++){
      const [u,h,v]=panes.P.subarray(j*3,j*3+3);
      finite(u,v,h);x+=u/4;z+=v/4;y+=h/4;
    }
    const nx=panes.N[i*4]/127,nz=panes.N[i*4+2]/127;
    // Measure the offset from the front face of the actual masonry.
    if(nx<-.99&&x>329&&x<333){
      assert.ok(parts.some(p=>p.m==='plain'&&p.x-p.d/2>x&&p.x-p.d/2-x<.06&&
        y>p.y&&y<p.y+p.h&&Math.abs(z-p.z)<p.w/2),[x,z].join());
      continue;
    }
    const t=tops.find(t=>W.inside(t.p,x-.63*nx,z-.63*nz));
    assert.ok(t&&y<t.top&&y>W.ground(x,z),[x,z]);
    assert.ok(!W.inside(t.p,x,z),[x,z]);
    assert.ok(t.p.some((a,j)=>{
      const b=t.p[(j+1)%t.p.length];
      if(!academyWall(t.academy,a,b))return false;
      const dx=b[0]-a[0],dz=b[1]-a[1],v=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);
      return v>=0&&v<=1&&Math.hypot(x-a[0]-dx*v,z-a[1]-dz*v)<.62;
    }),[x,z]);
    panels.add(t.academy);
  }
  assert.deepEqual([...panels].sort(),[5776,5777,767]);
});

test('Administration cheek walls follow the steps and leave a clear approach between the shrubs',()=>{
  const z=-153.28,centre=t=>Math.abs(t.z-z)<.001;
  const steps=[],caps=[],b=cells.plain;
  for(let i=0;i<b.nv;i+=4){
    const k=i*3,x=b.P[k];
    if(x>339&&x<341.68&&b.N[i*4]===-127&&b.N[(i+4)*4]===-127&&Math.abs(b.P[k+2]-z+1.16)<.001){
      // Four successive quads, each 12 coordinates. Compare the far
      // corner of the riser, pale front, pale top and remaining tread.
      const w=b.P[k+5]-b.P[k+2],y=b.P[k+19];
      assert.ok(Math.abs(y-b.P[k+7]-.024)<.001);
      assert.ok(Math.abs(w-2.32)<.001);
      assert.equal(b.N[(i+12)*4+1],127);
      assert.equal(b.N[(i+8)*4+1],127);
      assert.ok(Math.abs(b.P[k+30]-x-.035)<.001);
      assert.ok(Math.abs(b.P[k+42]-x-.228)<.001);
      assert.equal(b.P[k+43],y);
      assert.equal(b.P[k+31],y);
      steps.push({x:x+.114,y,w});
    }
    if(b.P[i*3]<338||b.N[i*4]>=0||b.N[i*4+1]<=0)continue;
    caps.push(Array.from({length:4},(_,j)=>Array.from(b.P.subarray(3*(i+j),3*(i+j+1)))));
  }
  assert.equal(steps.length,11);
  assert.equal(caps.length,2);
  for(const [i,s] of [-1,1].entries()){
    const [[x,y],[,,u],[X,Y]]=caps[i];
    assert.ok((u-z)*s>1.16&&x<steps[0].x&&X>steps.at(-1).x&&X<342);
    for(const t of steps){
      const height=y+(Y-y)*(t.x-x)/(X-x)-t.y;
      assert.ok(height>.76&&height<.96,[t.x,height]);
    }
    const pots=parts.filter(p=>p.x>330&&p.x<335&&p.w>.8&&p.w<1&&
      Math.abs(p.z-z-s*5.83)<.01&&p.h<.15);
    assert.equal(pots.length,1);
    assert.ok(solids.some(p=>p.x===pots[0].x&&p.z===pots[0].z&&p.w>.9));
  }
  assert.ok(solids.some(t=>centre(t)&&t.x>339&&t.x<339.3&&t.w>=steps[0].w-.001));
  assert.ok(!solids.some(t=>t.x>330&&t.x<339&&Math.abs(t.z-z)<1.1));
});

test('the theatre stays open at the landing and hides the outdoors beyond the room',()=>{
  const {x,z}=adminEntry,y=threshold(adminEntry,W.ground),b=cells.plain;
  const faces=[];
  for(let i=0;i<b.nv;i+=4){
    if(b.P[i*3]<x-.33||b.P[i*3]>355)continue;
    faces.push(Array.from({length:4},(_,j)=>new Vector3().fromArray(b.P,3*(i+j))));
  }
  function distance(origin,dir){
    const ray=new Ray(origin,dir.normalize()),hit=new Vector3();
    let nearest=Infinity;
    for(const [a,b,c,d] of faces){
      if(ray.intersectTriangle(a,b,c,true,hit)||ray.intersectTriangle(a,c,d,true,hit))
        nearest=Math.min(nearest,origin.distanceTo(hit));
    }
    return nearest;
  }
  for(const dx of [-.315,-.01]){
    const down=distance(new Vector3(x+dx,y+1,z),new Vector3(0,-1,0));
    assert.ok(Math.abs(down-1)<.001);
  }
  // From the threshold, look toward each of the five room surfaces.
  const eye=new Vector3(x-.1,y+1.5,z);
  for(const [dir,expected] of [
    [[1,0,0],12.51],[[1,1,0],2.496*Math.SQRT2],[[1,-1,0],1.5*Math.SQRT2],
    [[1,0,-1],2.11*Math.SQRT2],[[.5,0,1],12.406*Math.hypot(.5,1)]
  ]){
    const d=distance(eye,new Vector3(...dir));
    assert.ok(d>expected&&d<expected+.08,[dir,d,expected]);
  }
});

test('support collisions and tree trunks leave the dropoff and all pedestrian approaches clear',()=>{
  assert.ok(solids.length>40);
  for(const id of [408,409,581,582,583,584]){
    const r=W.roads[id];
    for(let n=0;n<=r.len;n+=.25){
      const [x,z]=W.at(r,n);
      for(const p of [...solids,...trees.map(t=>({...t,w:.6,d:.6,ry:0}))]){
        const c=Math.cos(p.ry),s=Math.sin(p.ry),u=x-p.x,v=z-p.z;
        const gap=Math.hypot(Math.max(0,Math.abs(c*u-s*v)-p.w/2),Math.max(0,Math.abs(s*u+c*v)-p.d/2));
        assert.ok(gap>r.w/2+.23,[id,x,z,p.x,p.z,gap]);
      }
    }
  }
  for(const [a,b,k,s] of W.D.items){
    const x=a/10,z=b/10;
    if(k>2||x<270||x>345||z< -200||z> -121)continue;
    const radius=k===2?.78*s/100:2.4*s/100;
    if(solids.some(p=>Math.hypot(p.x-x,p.z-z)<radius+Math.max(p.w,p.d)/2))
      assert.ok(academyPlazaBlocked({x,z,k,s:s/100}),[x,z]);
  }
});

test('all four pergolas have paired supports, open east beams and walkable bays',()=>{
  const posts=solids.filter(p=>p.w===.47&&p.d===.47&&Math.abs(p.x-307.65)>2);
  assert.equal(posts.length,56);
  const beamTop=W.ground(307.65,-152.45)+3.63;
  const bars=parts.filter(p=>p.d===.307&&p.h===.291&&Math.abs(p.y-beamTop-.033)<.001);
  assert.equal(bars.length,28);
  const canopy=parts.filter(p=>p.m==='hedge'&&p.d===2.67);
  assert.equal(canopy.length,12);
  assert.ok(canopy.every(p=>p.x<307.65));
  for(const {x,z} of bars){
    const bank=posts.filter(p=>Math.abs(Math.hypot(p.x-x,p.z-z)-1.35)<.001);
    assert.equal(bank.length,2);
    assert.ok(Math.hypot(bank[0].x-bank[1].x,bank[0].z-bank[1].z)>2.69);
    for(const p of solids){
      const c=Math.cos(p.ry),s=Math.sin(p.ry),u=x-p.x,v=z-p.z;
      const gap=Math.hypot(Math.max(0,Math.abs(c*u-s*v)-p.w/2),Math.max(0,Math.abs(s*u+c*v)-p.d/2));
      assert.ok(gap>.7);
    }
  }
  assert.ok(academyPlazaBlocked({x:330.9,z:-132.7,k:0,s:.97}));
});

test('all four slotted channels follow the straight paths and turn at the mitres',()=>{
  const g=cells.metal;
  assert.equal(g.ni/3,816);
  const sides=new Set();
  for(let i=0;i<g.nv;i++){
    const [x,y,z]=g.P.subarray(i*3,i*3+3);
    const u=x-307.65,v=z+152.45,r=Math.hypot(u,v),d=Math.min(Math.abs(u),Math.abs(v));
    const gap=Math.max(3.27-d,r-20.36,7.51-r);
    assert.ok([.17,.366].some(offset=>Math.abs(gap-offset)<.001));
    assert.ok(Math.abs(y-W.ground(x,z)-.135)<.001);
    sides.add([Math.sign(u),Math.sign(v)].join());
    if(i%4===1){
      const first=i-1-(i-1)%408,next=first+(i+3-first)%408;
      assert.ok(Math.hypot(x-g.P[3*next],z-g.P[3*next+2])<.0001);
    }
  }
  assert.equal(sides.size,4);
});

test('north walk climbs a single step and passes between the two tiled columns',()=>{
  const posts=solids.filter(p=>p.w===.47&&Math.abs(p.x-307.65)<2);
  assert.equal(posts.length,2);
  for(const p of posts)assert.ok(Math.abs(p.z+174.64)<.001);
  const sightline=solids.filter(p=>p.z< -173&&p.z> -187);
  for(const p of sightline)assert.ok(Math.abs(p.x-307.65)-p.w/2>1.1);
  const lift=z=>academyLift(307.65,z,W.ground);
  assert.equal(lift(-173),.116);
  assert.ok(Math.abs(lift(-175)-.224)<.001);
  assert.equal(lift(-178),.116);
  for(let z=-178;z< -173;z+=.05)assert.ok(Math.abs(lift(z)-lift(z+.05))<.014);
});

test('round lamps sit against both recessed beams and face the lawn',()=>{
  const {P,N,nv}=cells.white;
  for(const nz of [1,-1]){
    const north=nz===1;
    const beam=parts.find(p=>p.x===307.65&&Math.abs(p.z-(north?-177.2:-130.92))<.001&&
      p.w===(north?7.36:7.338));
    assert.ok(beam&&beam.y-W.ground(beam.x,north?-174.15:-132.36)-.224>3.6);
    const face=beam.z+nz*beam.d/2;
    for(const u of north?[0]:[-2.65,0,2.65]){
      let sides=0,bevel=0,lens=0;
      const cx=beam.x+u;
      for(let i=0;i<nv;i+=4){
        const x=P[i*3],y=P[i*3+1],z=P[i*3+2];
        if(Math.abs(x-cx)>.125||Math.abs(z-face)>.08||y<=beam.y||y>=beam.y+beam.h)continue;
        const depth=(z-face)*nz;
        if(depth<0){
          assert.ok((P[i*3+8]-face)*nz>0);
          sides++;
        }else if(N[i*4+2]===127*nz){
          assert.ok(depth>.06&&Math.abs(x-cx)<.001);
          lens++;
        }else bevel++;
      }
      assert.deepEqual([sides,bevel,lens],[8,8,4]);
    }
    if(north){
      const trims=parts.filter(p=>p.x===beam.x&&p.w===beam.w&&p.z>face&&p.z<face+.03);
      assert.equal(trims.length,2);
      assert.ok(trims.every(t=>t.z-t.d/2<face&&t.y+t.h<beam.y+.315));
    }
  }
});

test('2018 film and school gallery each show one name on the north gable',()=>{
  const signs=[],noop=()=>{};
  const make=()=>makeAcademyPlaza({...env,box:noop,solid:noop,patch:noop,cyl:noop,
    buf:m=>m==='academyTurf'?new W.Buf():{quad:noop},sign:(s,x,y,z,yaw,w,h,opts)=>{
      if(opts?.materialOnly)return {s};
      const mesh={material:{s},isMesh:true,visible:true};
      if(s&&z< -173&&z> -174)signs.push(mesh);
      return mesh;
    }});
  const visible=()=>{
    assert.equal(signs.length,3);
    return signs.filter(p=>p.visible).map(p=>p.material.s);
  };
  try{
    make();
    assert.deepEqual(visible(),['小','学','ELEMENTARY']);
    for(const p of signs)p.visible=false;
    setPlaza2018(true);
    assert.deepEqual(visible(),[]);
    for(const p of signs)p.visible=true;
    assert.deepEqual(visible(),['中','学','SECONDARY']);
    signs.length=0;make();
    assert.deepEqual(visible(),['中','学','SECONDARY']);
    setPlaza2018(false);
    assert.deepEqual(visible(),['小','学','ELEMENTARY']);
  }finally{setPlaza2018(false)}
});

test('both profiles keep the same three portals and the raised beds clear of the spokes',async()=>{
  const {default:outlines}=await import('../data/compact.json',{with:{type:'json'}});
  const {MeshStandardMaterial,Texture}=await import('../lib/three.module.min.js');
  const noop=()=>{};
  for(const compact of [true,false]){
    const mats={white:new MeshStandardMaterial(),foyer:new MeshStandardMaterial()};
    const batches={},night=[],size=[],names=[],walls=[];
    const site={...env,mats,night,compact,tops:compact?outlines:tops,
      buf:m=>batches[m]??=new W.Buf(),
      box:noop,cyl:noop,solid:(x,z,w,d,ry=0)=>walls.push({x,z,w,d,ry}),
      sign:text=>{if(text)names.push(text)},
      patch:(x,z,X,Z,k)=>{if(compact)assert.ok((X-x)*(Z-z)*k*k<210000)},
      cv:(w,h)=>{size.push(w*h);return [{width:w,height:h},new Proxy({},{get:()=>noop})]},
      tx:c=>new Texture(c)};
    assert.equal(makeAcademyPlaza(site).length,9);
    assert.deepEqual(names.filter(s=>/[A-Z]/.test(s)),['ELEMENTARY','ELEMENTARY','ADMINISTRATION']);
    assert.deepEqual(walls,solids);
    assert.equal(size.length,4);
    assert.equal(batches.academyGrate.ni/3,816);
    // Shared porch tile, 58 capped shafts, four raised runs and the
    // taller pair running into the Administration lintel.
    assert.equal(batches.northTile.ni/3,384+58*18*9+2*428+2*344+2*18*6);
    if(compact)assert.ok(size.every(n=>n<=96*96));
    for(const m of ['academyPane','academyQuiet','academyVine','academyTurf','hedge']){
      const B=batches[m];
      assert.ok(B.nv>30);
      assert.ok(B.P.subarray(0,B.nv*3).every(Number.isFinite));
    }
    assert.equal(mats.academyPane.map,mats.academyQuiet.map);
    assert.equal(mats.academyQuiet.emissiveIntensity,0);
    let crown=0;
    for(const B of [batches.hedge,batches.academyTurf])for(let i=0;i<B.nv;i++){
      const [x,y,z]=B.P.subarray(i*3,i*3+3);
      const dx=Math.abs(x-307.65),dz=Math.abs(z+152.45);
      if(Math.hypot(dx,dz)>25&&y<W.ground(x,z)+.2){
        // Corner gardens sit flush with the outer paving.
        const lift=academyLift(x,z,W.ground);
        assert.ok(lift===.116&&Math.abs(y-W.ground(x,z)-lift)<.029);
      }else assert.ok(y>W.ground(x,z)+.2);
      // Photo 1 places one clipped shrub inside the north entrance.
      if(B===batches.hedge&&Math.hypot(x-305.34,z+186.004)<.46){
        assert.ok(dx>1.89&&y>33.71&&y<34.55);
        crown++;
      }else if(Math.hypot(dx,dz)>3.1)assert.ok(Math.min(dx,dz)>3.24);
    }
    assert.equal(crown,120);
  }
});


test('the rider follows the circular lawn, raised quarters and lower stone paths',()=>{
  const rise=(x,z)=>academyLift(307.65+x,-152.45+z,W.ground);
  assert.ok(Math.abs(rise(0,0)-.287)<.001);
  for(const d of [-1,1]){
    assert.equal(rise(d*5,0),.116);
    assert.ok(Math.abs(rise(d*7,9)-.231)<.001);
    for(let x=0;x<21;x+=.05)
      for(const z of [0,9])assert.ok(Math.abs(rise(d*x,z)-rise(d*(x+.05),z))<.02);
  }
  // The pale approach tiles continue uphill past the mast to road 409.
  assert.equal(rise(-37,0),.116);
  for(const side of [-1,1])assert.equal(rise(-37,side*2.5),0);
});

test('both tiled north arcs meet the porch and climb smoothly between the posts',()=>{
  const lift=(x,z)=>academyLift(x,z,W.ground);
  const h=.224;
  for(const side of [-1,1]){
    // Start under the gable and follow the middle of each covered bay.
    const posts=solids.filter(({x,z,w})=>w===.47&&z< -160&&side*(x-307.65)>8);
    const route=parts.filter(p=>p.d===.307&&p.h===.291&&p.z< -160&&side*(p.x-307.65)>8)
      .sort((a,b)=>a.z-b.z);
    assert.equal(route.length,7);
    assert.equal(posts.length,14);
    let last={x:307.65,z:-175.7};
    for(const {x,z} of route){
      for(let t=0;t<=1;t+=.025){
        const X=last.x+(x-last.x)*t,Z=last.z+(z-last.z)*t;
        assert.ok(Math.abs(lift(X,Z)-h)<.001);
        assert.ok(posts.every(p=>Math.hypot(p.x-X,p.z-Z)>1));
      }
      last={x,z};
    }
    for(let i=0;i<6;i++){
      const a=(route[i].x+route[i+1].x)/2,b=(route[i].z+route[i+1].z)/2;
      const d=Math.hypot(a-307.65,b+152.45);
      const cross=t=>lift(a+t*(a-307.65)/d,b+t*(b+152.45)/d);
      assert.equal(cross(-2.15),.116);
      assert.equal(cross(2.15),.116);
      for(let t=-2.15;t<2.15;t+=.05)assert.ok(Math.abs(cross(t)-cross(t+.05))<.016);
    }
  }
});

test('the plaza loop and four spokes meet the drive at one shared walking node',()=>{
  const drive=W.roads[409],loop=W.roads[408],west=W.roads[584];
  assert.deepEqual(drive.p[4],west.p[1]);
  assert.equal(drive.L.length,drive.p.length);
  assert.ok(Math.abs(drive.len-113.34)<.02);
  for(const r of [drive,west]){
    for(let j=1;j<r.p.length;j++){
      const [x,z]=r.p[j-1],[u,v]=r.p[j];
      assert.ok(Math.abs(r.L[j]-r.L[j-1]-Math.hypot(x-u,z-v))<1e-7);
    }
  }
  for(const path of W.roads.slice(581,585)){
    assert.equal(path.c,9);
    assert.ok(path.p.some(a=>loop.p.some(b=>b.join()===a.join())));
  }
  const canopy=trees.filter(t=>t.x>320&&t.k===0);
  assert.equal(canopy.length,6);
  assert.ok(canopy.every(t=>t.crownPose.stretch<1&&t.s>=1.79));
});

test('east lawn frames enclose the middle panes and clear the upper sills',()=>{
  const lower=tops.find(t=>t.academy===767),H=(lower.top-lower.lo-.85)/3;
  const wall=parts.filter(b=>b.x>320&&b.x<338&&b.z< -125.4&&b.z> -127);
  const headers=wall.filter(b=>b.d===.48&&b.h===1.04);
  assert.equal(headers.length,4);
  for(const header of headers){
    const jambs=wall.filter(b=>b.d===.48&&b.w===.39&&Math.abs(b.x-header.x)<2);
    assert.equal(jambs.length,2);
    const sills=wall.filter(b=>b.d===.31&&b.h===.14&&Math.abs(b.x-header.x)<.1)
      .sort((a,b)=>a.y-b.y);
    assert.equal(sills.length,3);
    assert.ok(header.y>sills[1].y+H-1.47);
    assert.ok(header.y+header.h<sills[2].y);
    assert.ok(header.z-header.d/2<sills[1].z-sills[1].d/2);
  }
});

test('flared roots stay clear of the curved walking line',()=>{
  const roots=new W.Buf();
  const group=trees.filter(t=>t.x>320&&t.z> -145&&t.k===0);
  assert.equal(group.length,3);
  for(const tree of group)lawnRoots({...W,buf:()=>roots},tree);
  assert.ok(roots.ni>0&&roots.ni/3<=400);
  for(let i=0;i<=120;i++){
    const [[a,b],[c,d]]=galleryPair(1,i/20,true);
    for(let j=0;j<roots.nv*3;j+=3){
      assert.ok(Math.hypot(roots.P[j]-(a+c)/2,roots.P[j+2]-(b+d)/2)>2);
    }
  }
});

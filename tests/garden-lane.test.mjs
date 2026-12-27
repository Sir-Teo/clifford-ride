import {streetPan,panDuration,panOffset} from '../garden-pan.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import {lids,signBase,streetConcrete,scooterHat} from '../garden-corner.js';
import * as G from '../garden-lane.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';
import {parkedModel} from '../parking-pose.js';
import {luyiCars} from '../luyi-verge.js';
import {schoolDeckHeight} from '../school-garage.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads);
const {COURT:c,gardenSpaces:spaces,gardenView:view,villas}=G;
const boxes=[],walls=[],tops=[],cells={},letters=[];
const buf=k=>cells[k]??=new W.Buf();
const cv=(w,h)=>[{width:w,height:h},{fillRect(){},beginPath(){},ellipse(){},fill(){},
  arc(){},strokeRect(){},fillText(s){letters.push(s)}}];
const box=(m,x,y,z,w,h,d,col,s=0)=>{
  assert.ok([x,y,z,w,h,d,s].every(Number.isFinite)&&w>0&&h>0&&d>0);
  boxes.push({x,y,z,w:w/2,d:d/2,s,h});
};
G.gardenLane({ground:W.ground,roadGap:W.roadGap,box,buf,walls,tops,rng:W.rng,lin:W.lin,night:[],
  mats:{gardenLeaf:true},fits:[],cv,tx:v=>v});

// Half widths and half lengths follow the park and ride collision models.
function overlaps(a,b){
  const extent=(p,u,v)=>p.w*Math.abs(u*Math.cos(p.s)-v*Math.sin(p.s))+
    p.d*Math.abs(u*Math.sin(p.s)+v*Math.cos(p.s));
  const shared=(u,v)=>Math.abs((a.x-b.x)*u+(a.z-b.z)*v)<extent(a,u,v)+extent(b,u,v);
  return [a.s,b.s].every(s=>shared(Math.cos(s),-Math.sin(s))&&shared(Math.sin(s),Math.cos(s)));
}
function footprint(p){
  const xs=p.map(v=>v[0]),zs=p.map(v=>v[1]);
  const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...zs),b=Math.max(...zs);
  return {x:(l+r)/2,z:(a+b)/2,w:(r-l)/2,d:(b-a)/2,s:0};
}

test('the full garden strip follows the change from six to four homes per row',()=>{
  assert.equal(tops.length,136);
  assert.equal(data.buildings.filter(G.replacedGardenBuilding).length,49);
  assert.equal(data.yards.filter(([a,b,z])=>G.replacedGardenYard(a,z)).length,49);
  for(let r=0;r<25;r++)assert.equal(villas.filter(v=>v.row===r).length,r<18?6:4);
  assert.equal(tops.filter(t=>t.gardenVilla.feature).length,1);
  const roads=['绿怡花园十七街','绿怡花园十八街','绿怡花园十九街']
    .map(n=>W.roads.find(r=>r.n===n));
  const original=data.buildings.filter(b=>!G.replacedGardenBuilding(b)).map(b=>footprint(W.pts(b[4])));
  const homes=tops.map(t=>footprint(t.p));
  const zone=W.pts(data.zones.find(([n])=>n==='祈福新邨绿怡花园')[3]);
  for(const [i,h] of homes.entries()){
    assert.ok(!original.some(b=>overlaps(h,b)));
    assert.ok(!homes.some((b,j)=>j!==i&&overlaps(h,b)));
    for(const [x,z] of tops[i].p){
      assert.ok(W.inside(zone,x,z));
      assert.ok(W.roadGap(x,z)>1,[i,x,z]);
      assert.ok(G.gardenTurf(x,z));
    }
    assert.equal(tops[i].floors,3);
    assert.ok(tops[i].top>tops[i].lo+11);
  }
  for(let i=0;i<2;i++){
    const [south,north]=roads.slice(i,i+2).map(r=>r.p[0][1]);
    const strip=homes.filter(h=>h.z-h.d>north&&h.z+h.d<south);
    assert.equal(strip.length,12);
    assert.equal(strip.filter(h=>h.z<(north+south)/2).length,6);
  }
  // Each roof type has its own topology. Attribute every actual tile to
  // exactly one building, independent of emission order or vertex counts.
  const {P,nv}=cells.tile;
  const roofs=villas.map(()=>[]);
  for(let i=0;i<nv;i++){
    const x=P[i*3],z=P[i*3+2];
    const near=villas.filter(v=>Math.abs(x-v.x)<v.width/2+.5&&Math.abs(z-v.z)<v.depth/2+.5);
    assert.equal(near.length,1,[x,z]);
    roofs[villas.indexOf(near[0])].push([x,z]);
  }
  for(const [i,v] of villas.entries()){
    assert.equal(roofs[i].length,v.quarters?28:v.row===1||v.row===2?24:22,v.seed);
    roofs[i]=footprint(roofs[i]);
  }
  for(const [i,r] of roofs.entries())assert.ok(!roofs.some((q,j)=>j!==i&&overlaps(q,r)),villas[i].seed);
});

function balconyCamera(pose=view,aspect=4/3){
  const {x,z,p,yaw,d,fov=G.gardenFov,focus=0}=pose,y=W.ground(x,z)+focus;
  const cam=new PerspectiveCamera(fov,aspect,.05,1000);
  cam.position.set(x+Math.sin(yaw)*Math.cos(p)*d,y+Math.sin(p)*d,z+Math.cos(yaw)*Math.cos(p)*d);
  cam.lookAt(x,y,z);
  cam.updateMatrixWorld();
  return cam;
}

test('the balcony framing matches both lower gate hinges in the 4:3 photo',()=>{
  const cam=balconyCamera();
  // Match the outer stiles and the lower rail in garden-gate.js.
  const stiles=boxes.filter(b=>b.w===.026&&b.d===.028);
  for(const [u,px,py] of [[1.654,420,748],[-1.654,692,690]]){
    const [X,Z]=G.courtPoint(u,0);
    const post=stiles.find(b=>Math.hypot(b.x-X,b.z-Z)<.001);
    assert.ok(post&&post.y>W.ground(X,Z)+.128);
    const q=new Vector3(X,post.y,Z).project(cam);
    assert.ok(Math.hypot((1+q.x)*640-px,(1-q.y)*480-py)<10);
  }
  const horizon=480*(1-Math.tan(view.p)/Math.tan(G.gardenFov*Math.PI/360));
  assert.ok(Math.abs(horizon-249)<5);
});

test('street and portrait photos retain the gate, hoop, lettering and balcony horizon',()=>{
  const sill=Math.max(...[-1.7,0,1.7].map(u=>W.ground(...G.courtPoint(u,0))));
  function check(cam,point,height,x,y,delta){
    const q=point.project(cam),X=(1+q.x)*cam.aspect*height*.5,Y=(1-q.y)*height*.5;
    assert.ok(q.z<1&&Math.hypot(X-x,Y-y)<delta,[X,Y,x,y].join(','));
  }
  const street=balconyCamera(G.gardenLook('#no2'),16/9);
  for(const [u,x,y] of [[-1.935,520,451],[1.935,779,460]]){
    const [X,Z]=G.courtPoint(u,0);
    check(street,new Vector3(X,sill+1.757,Z),720,x,y,30);
  }
  // Check the narrow post against the photograph, independently of
  // the two globe centres. Its cap is below the dark hedge.
  const returnCap=boxes.find(b=>b.w===.132&&b.d===.132&&b.z< -514&&b.x>214&&b.x<215);
  assert.ok(returnCap);
  check(street,new Vector3(returnCap.x,returnCap.y+returnCap.h,returnCap.z),720,96,470,25);
  // Photo 8 just includes the near corner of the upper cornice. The
  // arrow visible from the filmed turn is already out of frame here.
  check(street,new Vector3(208.5,33.52,-507.44),720,289,9,35);
  const {P}=cells.gardenSign;
  const arrow=new Vector3().fromArray(P,60).lerp(new Vector3().fromArray(P,66),.5);
  assert.ok(arrow.project(street).x< -1.15,String(arrow.x));
  const portico=balconyCamera(G.gardenLook('#portico'),9/16);
  const home=tops.find(t=>t.gardenVilla.feature);
  const {x,z}=home.gardenVilla;
  // Project the physical coping and backboard. A large overstep at
  // the corner can otherwise put the visible wall far behind its cap.
  const vertices=b=>Array.from({length:b.nv},(_,i)=>new Vector3().fromArray(b.P,i*3));
  const cap=vertices(cells.no2Ceramic).filter(p=>p.y>home.lo+9.79&&p.z<z-6.91);
  assert.ok(cap.length);
  check(portico,cap.sort((a,b)=>b.x-a.x)[0],1280,481,78,12);
  const acrylic=vertices(cells.no2Acrylic);
  const high=acrylic.filter(p=>p.y>home.lo+8.5).sort((a,b)=>b.x-a.x);
  check(portico,high[0],1280,536,211,21);
  const board=acrylic.filter(p=>p.y<home.lo+3).sort((a,b)=>b.x-a.x);
  const centre=board[0].clone().lerp(board[1],.5);
  centre.z-=.387;centre.y+=.167;
  check(portico,centre,1280,167,637,12);
  check(portico,new Vector3(x+.716,home.lo+2.679,z-5.996),1280,458,694,14);
  // Second portrait. The meeting stile is offset to the right and both
  // pier feet land on the same grade, despite the sloping garden.
  const seam=boxes.find(b=>b.w===.0095&&b.d===.0045&&b.h===2.497);
  check(portico,new Vector3(seam.x,seam.y,seam.z),1280,432,990,13);
  for(const [u,px,py] of [[-2.24,280,1041],[.66,635,1032]])
    check(portico,new Vector3(x-u,home.lo-.218,z-5.98),1280,px,py,13);
  const aspect=9/16,adjust=G.portraitBalcony(aspect);
  const cam=balconyCamera({...view,fov:adjust.fov},aspect);
  const yaw=view.yaw+adjust.yaw,p=view.p+adjust.pitch;
  cam.lookAt(cam.position.clone().add(new Vector3(
    -Math.sin(yaw)*Math.cos(p),-Math.sin(p),-Math.cos(yaw)*Math.cos(p))));
  cam.updateMatrixWorld();
  check(cam,new Vector3(c.x,sill+1.951,c.z),1280,200,1060,30);
  assert.equal(G.portraitBalcony(4/3).fov,G.gardenFov);
  assert.equal(Math.abs(G.portraitBalcony(16/9).pitch),0);
});

test('the service lane carries a round no-entry disc above a readable blue plate in the terrace view',()=>{
  const cam=balconyCamera(G.gardenLook('#terrace'),16/9);
  function screen(v){
    const q=v.project(cam);
    return [640*(1+q.x),360*(1-q.y)];
  }
  const {P}=cells.gardenSign;
  const face=i=>[0,1,2,3].map(j=>new Vector3().fromArray(P,3*(4*i+j)));
  const projected=i=>face(i).map(v=>screen(v));
  // Outer edges in the 1280 × 720 photograph. The painted circle
  // occupies nearly the entire quad, unlike the two school-facing discs.
  for(const [i,l,t,r,b] of [[0,782,294,838,307],[1,791,255,816,280]]){
    const p=projected(i);
    for(const [j,[x,y]] of [[l,b],[r,b],[r,t],[l,t]].entries()){
      assert.ok(Math.abs(p[j][0]-x)<10&&Math.abs(p[j][1]-y)<4,p[j].join(','));
    }
  }
  // Ensure the disc no longer masks the rear glass of the white car.
  const [grey,white]=luyiCars(),infiniti=G.fenceCars[1];
  const centres=[grey,white,infiniti].map(({x,z})=>screen(new Vector3(x,W.ground(x,z)+1,z))[0]);
  const disc=projected(1);
  assert.ok(centres[0]<centres[1]-35&&centres[1]<disc[0][0]-15&&centres[2]>disc[1][0]+25);
  // The end of the filmed sweep contains a different pair of discs.
  const eye=G.gardenLook('#pan18'),phone=new PerspectiveCamera(eye.fov,9/16,.05,100);
  for(let i=219;i<=252;i++){
    const {dx,dy,dz}=panOffset(i/29),{p,yaw,roll}=streetPan(i/29);
    phone.position.set(eye.x+dx,W.ground(eye.x+dx,eye.z+dz)+eye.focus+dy,eye.z+dz);
    phone.rotation.set(-p,yaw,-roll,'YXZ');phone.updateMatrixWorld();
    for(const corner of [...face(0),...face(1)])assert.ok(corner.project(phone).x>1);
  }
});

test('the 16:9 rail view lines up the gate crest and no-entry sign',()=>{
  const cam=balconyCamera(G.gardenLook('#terrace'),16/9);
  const screen=v=>{
    const q=v.project(cam);
    assert.ok(q.z<1);
    return [(1+q.x)*640,(1-q.y)*360];
  };
  const sill=Math.max(...[-1.7,0,1.7].map(u=>W.ground(...G.courtPoint(u,0))));
  const [gx,gy]=screen(new Vector3(c.x,sill+1.951,c.z));
  // Use the centre of the actual round sign above the blue street plate.
  const {P}=cells.gardenSign;
  const [sx,sy]=screen(new Vector3().fromArray(P,12).lerp(new Vector3().fromArray(P,18),.5));
  // Fit the two stationary landmarks independently of the parked cars.
  assert.ok(Math.abs(gx-705)<8&&Math.abs(gy-446)<8,[gx,gy]);
  assert.ok(Math.abs(sx-803)<8&&Math.abs(sy-269)<8,[sx,sy]);
  assert.ok(sx>gx&&sy<gy-145);
  const rail=boxes.filter(b=>Math.abs(b.x-207)<.1&&b.z< -508&&Math.abs(2*b.d-.033)<.001&&
    b.w>.6&&b.w<.75);
  assert.equal(rail.length,1);
  const {x,y,z,h,w,s}=rail[0];
  const ends=[-w,w].map(t=>screen(new Vector3(x+t*Math.cos(s),y+h/2,z-t*Math.sin(s)))).sort((a,b)=>a[0]-b[0]);
  for(const [i,[u,v]] of ends.entries()){
    assert.ok(Math.abs(v-(514-.047*u))<18,[i,u,v]);
    assert.ok(i?u>1050:u<148,[i,u,v]);
  }
  // Sample each physical stile at the lower edge of the handrail opening.
  // The 1280 x 720 reference shows three separate pairs, not four uprights.
  const bars=boxes.filter(b=>b.s===s&&b.h===1.158&&b.w===.006&&b.d===.006);
  const stiles=bars.map(b=>screen(new Vector3(b.x,y+h/2-.097,b.z))).sort((a,b)=>a[0]-b[0]);
  assert.equal(stiles.length,6);
  for(const [i,[x,y]] of stiles.entries()){
    assert.ok(Math.abs(x-[154,441,523,770,845,1060][i])<7);
    assert.ok(Math.abs(y-[585,572,569,557,551,540][i])<7);
  }
  const t=cells.no2Ceramic,caps=[];
  for(let i=0;i<t.nv;i++){
    if(t.N[4*i+1]!==127||Math.abs(t.P[3*i+1]-y-h/2-.088)>.001)continue;
    caps.push(screen(new Vector3().fromArray(t.P,3*i)));
  }
  assert.equal(caps.length,8);
  for(const [X,Y] of [[32,478],[117,403],[1055,390],[1198,442]]){
    assert.ok(caps.some(([x,y])=>Math.hypot(x-X,y-Y)<29));
  }
});

test('both planted beds frame the parked vehicles, gate and globes on the balcony',()=>{
  const cam=balconyCamera();
  const point=new Vector3();
  const sill=Math.max(...[-1.7,0,1.7].map(u=>W.ground(...G.courtPoint(u,0))));
  const lamps=[1.935,-1.935].map(u=>{
    const [x,z]=G.courtPoint(u,0);
    const p=new Vector3(x,sill+1.757,z).project(cam);
    return [(1+p.x)*640,(1-p.y)*480];
  });
  let left=0,right=0;
  const fringe=new Set();
  for(const {P,nv} of [cells.gardenLeaf,cells.gardenSpray])for(let i=0;i<nv;i++){
    point.fromArray(P,3*i);
    const along=-(point.x-c.x)*c.dz+(point.z-c.z)*c.dx;
    if(along>4)continue;  // Other gardens are beyond the lane.
    point.project(cam);
    const u=(1+point.x)*640,v=(1-point.y)*480;
    // The current dark SUV replaces the car on the older image.
    // Protect the glass and roof of the nearer car, then the no-entry disc.
    if(v>408&&v<482&&u>505&&u<602 ||
       v>332&&v<377&&u>583&&u<637)
      assert.fail('foliage cuts into the junction at '+[u,v]);
    if(v>530&&v<755&&u>410&&u<702 ||
       lamps.some(([x,y])=>Math.hypot(u-x,v-y)<16))
      assert.fail('foliage cuts into the gate or lamps at '+[u,v]);
    // A few fine tips reach over the bonnet in the balcony picture.
    // Each occupied cell spans five pixels on the reference photograph.
    if(u>730&&u<760&&v>426&&v<517)
      fringe.add(Math.floor((u-730)/5)+','+Math.floor((v-426)/5));
    if(v>400&&v<680){
      if(u>50&&u<320)left++;
      if(u>810&&u<1130)right++;
    }
  }
  assert.ok(fringe.size>15&&fringe.size<54,'the narrow fringe on the right is open and irregular');
  assert.ok(left>10000&&right>10000,'both upper canopies should remain visible');
});

test('the balcony looks across the east end of 十八街 toward the school',()=>{
  const feature=tops.find(t=>t.gardenVilla.feature),home=footprint(feature.p);
  const cross=W.roads.find(r=>r.n==='绿怡花园十八街');
  const [east,edge]=cross.p.at(-1);
  const side=W.roads.find(r=>!r.n&&r.p.some(([x,z])=>x===east&&z===edge));
  assert.ok(side&&Math.abs(edge+520.7)<.1);
  for(const r of W.roads.filter(r=>/^绿怡花园十[七八九]街$/.test(r.n))){
    for(const [x,z] of r.p)
      assert.ok(W.roads.some(q=>!q.n&&q.p.some(([u,v])=>u===x&&v===z)));
  }
  const eye=[view.x+Math.sin(view.yaw)*Math.cos(view.p)*view.d,
    view.z+Math.cos(view.yaw)*Math.cos(view.p)*view.d];
  assert.ok(home.z>eye[1]&&eye[1]>c.z&&c.z>edge+cross.w/2);
  assert.ok(eye[0]<c.x&&c.x<east&&-c.dz>0&&c.dx<-.9);
  // The camera peers over the projecting balcony, within its side rails.
  const rail=boxes.find(q=>q.d===.028 && q.w>2 && Math.abs(q.x-home.x)<home.w &&
    q.z<home.z-home.d && q.z>home.z-home.d-1.5);
  assert.ok(rail && Math.abs(eye[0]-rail.x)<rail.w);
  assert.ok(eye[1]>=rail.z-.3 && eye[1]<rail.z-rail.d,'the lens clears the handrail');
  const ends=[...G.courtPoint(-2.17,0),...G.courtPoint(2.17,0)];
  assert.ok(walls.some(row=>row.every((n,i)=>Math.abs(ends[i]-n)<1e-5)));
  const perimeter=Math.max(...walls.flatMap(([x,z,u])=>[x,u]));
  const street=W.roads.find(r=>r.n==='学院路');
  const [,west,north,,south]=data.sport.find(([k,x])=>k==='track'&&x===259);
  assert.ok(c.z>north&&c.z<south);
  assert.ok(perimeter<Math.min(...street.p.map(q=>q[0]))-street.w/2);
  assert.ok(west>Math.max(...street.p.map(q=>q[0]))+street.w/2);
  assert.ok(schoolDeckHeight(W.ground)>W.ground(street.p[0][0],c.z)+4);
  const [glc,g9]=G.streetCars;
  const [van,background]=G.fenceCars;
  assert.deepEqual([glc,g9,van,background].map(parkedModel),[1,6,3,6]);
  assert.ok(glc.x<c.x&&g9.x>c.x&&g9.x<east);
  assert.ok(van.x>east&&background.x>east&&background.z<edge&&van.z>edge);
  assert.ok(glc.z<edge&&g9.z<edge);
  for(const car of G.streetCars.slice(0,-1))assert.ok(Math.sin(car.s)<-.99);
  // Rear of the coupé immediately west of the raised strip. Keep it clear
  // of the rubber modules so the tyres can all rest on the road instead.
  assert.ok(glc.x+2.39<208.6-.175&&glc.x+2.39>208);
  assert.ok(g9.x-2.72>208.6+.175);
  assert.ok(Math.abs(g9.s-van.s)>1);
  const shut=W.kerbCuts(G.gardenCuts);
  assert.ok(shut(c.x,edge+cross.w/2,cross,0));
  assert.ok(shut(east+side.w/2,van.z,side,0));
  for(const car of spaces){
    assert.ok(!blocksTravelLane(car.x,car.z,roadH,car.s));
    for(const a of [-2.6,2.6])for(const b of [-1.2,1.2]){
      const x=car.x+a*Math.sin(car.s)+b*Math.cos(car.s);
      const z=car.z+a*Math.cos(car.s)-b*Math.sin(car.s);
      if(G.streetCars.includes(car)&&car!==G.streetCars.at(-1)){
        const {z:center}=car;
        const lane=cross.p[0][1]+(x-cross.p[0][0])*(edge-cross.p[0][1])/(east-cross.p[0][0]);
        assert.ok(z<lane-.35&&center>lane-cross.w/2+.85,[x,z]);
      }else assert.ok(W.roadGap(x,z)>0,[x,z]);
      assert.ok(x<G.gardenFenceX(z)-.19);
    }
    assert.ok(!boxes.some(q=>Math.abs(car.x-q.x)<8&&Math.abs(car.z-q.z)<8&&
      overlaps({...car,w:1.05,d:2.48},q)),[car.x,car.z]);
  }
  for(const [x,z,u,v] of walls)for(let j=0;j<=8;j++)
    assert.ok(W.roadGap(x+(u-x)*j/8,z+(v-z)*j/8)>.5);
  for(const k of ['tile','gardenTile','gateStone','pave']){
    const {P,nv}=cells[k];
    for(let i=0;i<nv;i++)assert.ok(W.roadGap(P[3*i],P[3*i+2])>.07,[k,P[3*i],P[3*i+2]]);
  }
});

test('sign text runs left to right from the intended viewing side',()=>{
  assert.ok(letters.includes('绿怡花园十八街')&&letters.includes('2'));
  const {P,N,U,nv}=cells.gardenSign;
  assert.equal(nv,36);
  assert.ok(letters.includes('20')&&letters.includes('18街2号'));
  for(let i=0;i<nv;i+=4){
    const nx=N[i*4],nz=N[i*4+2];
    if(i===12||i===16)assert.ok(nx>0&&nz<-.9);
    if(i===20||i===24)assert.ok(nx===127&&nz===0,'the first pole faces 学院路');
    if(i>=28)assert.ok(nx===126&&nz===16,'the opposite plates turn towards the junction');
    const x=P[(i+1)*3]-P[i*3],z=P[(i+1)*3+2]-P[i*3+2],u=U[(i+1)*2]-U[i*2];
    assert.ok((x*nz-z*nx)*u>0,'reversed street plate');
  }
});

test('four school-facing round plates have blank west backs and paired clamps',()=>{
  const face=cells.gardenSign,{P,N,nv}=cells.metal;
  let plates=0;
  for(let i=0;i<face.nv;i+=4){
    if(face.N[i*4]<126)continue;
    const nx=face.N[i*4]/127,nz=face.N[i*4+2]/127;
    const [x,y,z]=[0,1,2].map(k=>(face.P[i*3+k]+face.P[i*3+k+6])/2);
    let rim=0;
    for(let j=0;j<nv;j++){
      const dx=x-P[3*j],dz=z-P[3*j+2],depth=nx*dx+nz*dz;
      if(depth<.004||depth>.02||N[4*j]!==-face.N[i*4]||N[4*j+2]!==-face.N[i*4+2])continue;
      const r=Math.hypot(y-P[3*j+1],nx*dz-nz*dx);
      if(Math.abs(r-.30)<.001)rim++;
    }
    assert.ok(rim>=16,'missing back disc matching the printed circle');
    const clamps=boxes.filter(q=>Math.abs(nx*(q.z-z)-nz*(q.x-x))<.001&&x-q.x>.03&&x-q.x<.08&&
      q.d>.03&&q.d<.05&&Math.abs(q.y-y)<.2);
    assert.ok(clamps.some(q=>q.y<y)&&clamps.some(q=>q.y>y));
    plates++;
  }
  assert.equal(plates,4);
});

test('original props and marked parking leave the new garden walls and parked cars clear',()=>{
  const spacesAsBoxes=spaces.map(o=>({...o,w:1.2,d:2.6}));
  for(const [X,Z,k,A] of [...data.items,...data.bays.map(([x,z,s])=>[x,z,5,s])]){
    const x=X/10,z=Z/10;
    if(x<132||x>236||z< -580||z>76)continue;
    if(k===5?G.gardenBayBlocked(x,z):G.gardenBlocked({x,z,k}))continue;
    const s=k>=4?A/100:0;
    if(k>=4&&blocksTravelLane(x,z,roadH,s))continue;
    const w=k===5?1.75:k===4?1.2:k===2?.58:.36;
    const p={x,z,w,d:k===5?2.9:k===4?2.6:w,s};
    assert.ok(!spacesAsBoxes.some(q=>overlaps(q,p)),[X,Z,k].join(','));
    assert.ok(!boxes.some(q=>Math.abs(x-q.x)<12&&Math.abs(z-q.z)<12&&overlaps(q,p)),[X,Z,k].join(','));
  }
});

test('kerbs stay open across each paved apron at the fitted corner',()=>{
  const cross=W.roads.find(r=>r.n==='绿怡花园十八街');
  const east=cross.p.at(-1);
  const side=W.roads.find(r=>!r.n&&r.p.some(([x,z])=>x===east[0]&&z===east[1]));
  const shut=W.kerbCuts(G.gardenCuts);
  for(const [i,[west,east,north,south]] of G.gardenAprons.entries()){
    const road=i===0?cross:side;
    const n=Math.round(road.len/1.5);
    let last,covered=0;
    // Match the sampled kerb ribbons. A raised segment survives only
    // when neither sample is within the cut for a road or driveway.
    for(let k=0;k<=n;k++){
      const [x,z,tx,tz]=W.at(road,road.len*k/n),offset=road.w/2+.08;
      const dir=i===3?-1:1;
      const u=x-dir*tz*offset,v=z+dir*tx*offset;
      const atApron=i===0?u>=west&&u<=east:v>=north&&v<=south;
      const cut=shut(u,v,road,-.05);
      if(atApron)covered++;
      if(last&&(last.atApron||atApron))assert(last.cut||cut,'raised kerb across apron '+i);
      last={atApron,cut};
    }
    assert(covered>=3);
  }
});

test('both sides of 18th Street have connected, planted entrances',()=>{
  const neighbours=villas.filter(v=>[1,2].includes(v.row)&&!v.feature);
  assert.equal(neighbours.length,11);
  const types=new Set();
  for(const {x,edge,front} of neighbours){
    // Trace a line up the driveway. Only a gate crossing the middle
    // can close this span. A pair of isolated walls would leave it open.
    const gates=walls.filter(([a,b,c,d])=>b===edge&&d===edge&&a<x&&c>x);
    assert.equal(gates.length,1,x);
    const [a,,b]=gates[0];
    assert.ok(b-a>2.2&&b-a<3.1);
    types.add((b-a).toFixed(1));
    const kerb=edge+front*1.32;
    for(const u of [a,(a+b)/2,b])assert.equal(W.drivewayKerb(u,kerb),0);
    for(const u of [a-.4,b+.4])assert.ok(W.drivewayKerb(u,kerb)>0&&W.drivewayKerb(u,kerb)<.12);
    for(const u of [a-.9,b+.9])assert.equal(W.drivewayKerb(u,kerb),.12);
    const sides=G.gardenTrees.filter(t=>t.k===2&&Math.abs(t.x-x)<5.5&&
      (edge-t.z)*front>.9&&(edge-t.z)*front<4);
    assert.ok(sides.some(t=>t.x<a)&&sides.some(t=>t.x>b));
  }
  assert.ok(types.size>=4);
  for(const side of [-1,1]){
    const [X,Z]=G.courtPoint(side*c.width/2,-c.depth);
    assert.ok(walls.some(([a,b,u,v])=>a===X&&b===Z&&v>Z&&Math.abs(u-209.16)<4.68));
  }
});

test('the paved surfaces under the two fence vehicles follow the slope and darken under the tyres',()=>{
  const {P,C,nv}=cells.lane;
  for(const item of G.fenceCars){
    let centre=0,rim=0;
    for(let i=0;i<nv;i++){
      const [x,y,z]=P.subarray(3*i,3*i+3);
      const u=x-item.x,v=z-item.z;
      if(Math.hypot(u,v)>2)continue;
      assert.ok(Math.abs(y-W.ground(x,z)-.124)<.001);
      if(Math.hypot(u,v)<.25&&C[4*i]<.2*32768)centre++;
      if(Math.abs(u*Math.cos(item.s)-v*Math.sin(item.s))>1.5&&C[4*i]>.38*32768)rim++;
    }
    assert.ok(centre&&rim);
  }
});

test('both rows put their projecting glazed bays at the west end',()=>{
  for(const row of [1,2]){
    const homes=villas.filter(v=>v.row===row);
    const hands=new Set(),rises=new Set();
    for(const {x,z,front,p,plan} of homes){
      assert.equal(p.length,6);
      const side=Math.sign(p[4][0]-x);
      assert.equal(side,front*(plan?.mirror??1));
      assert.equal(Math.sign(p[4][1]-z),front);
      assert.ok(Math.abs(Math.abs(p[3][1]-p[2][1])-2.2)<1e-6);
      hands.add(side);
      rises.add(plan?.rise??2.15);
      // Match the projecting front bay to actual glazed vertices at
      // the furthest face, not the recessed verandas or their screens.
      const {P,nv}=cells.dquPane;
      let count=0;
      for(let i=0;i<nv;i++){
        const u=P[3*i]-x,v=front*(P[3*i+2]-z);
        if(Math.abs(u)>4.8||v<6.2||v>6.4)continue;
        assert.equal(Math.sign(u),side);
        count++;
      }
      assert.ok(count>=12);
    }
    assert.deepEqual([...hands],[-1]);
    assert.ok(rises.size>=5);
  }
});

test('the repair follows the long slab edge and the tar remains under one centimetre wide',()=>{
  const {P,U,nv}=cells.crack;
  assert.equal(nv,4);
  const start=new Vector3().fromArray(P);
  const span=i=>start.distanceTo(new Vector3().fromArray(P,3*i));
  assert.ok(span(3)>1.8&&span(1)<.24);
  assert.ok(U[0]===U[2]&&U[1]===U[7]);
  // The sealed line is 15 texels wide in the 1024-pixel road atlas.
  assert.ok(span(1)*15/(1024*Math.abs(U[1]-U[3]))<.01);
});

test('courtyard paving follows grade and darkens at both beds and gate piers',()=>{
  const {P,C,nv}=cells.gateStone;
  const sample=(u,v)=>{
    const [x,z]=G.courtPoint(u,v);
    let nearest=.15,index=-1;
    for(let i=0;i<nv;i++){
      const d=Math.hypot(x-P[i*3],z-P[i*3+2]);
      if(d<nearest){nearest=d;index=i}
    }
    assert.ok(index>=0);
    const [a,y,b]=P.subarray(3*index,3*index+3);
    const datum=W.ground(a,b)+.061;
    if(v>=-5)assert.ok(Math.abs(y-datum)<.001);
    else {
      const landing=tops.find(t=>t.gardenVilla?.feature).lo-.123;
      assert.ok(y>datum+.065&&Math.abs(landing-y-.095)<.015);
    }
    return C[index*4]/32768;
  };
  const centre=sample(0,-3);
  assert.ok(centre>.8);
  assert.ok(sample(0,-.04)<centre*.5);
  assert.ok(sample(0,-7.9)<centre*.65);
  assert.ok(sample(0,-5)>sample(0,-7.9));
  for(const side of [-1,1]){
    const edge=sample(2.45*side,-3);
    assert.ok(edge>.3&&edge<sample(2*side,-3)&&edge<centre*.88);
    assert.ok(sample(1.97*side,-.04)<sample(0,-.04)*.7);
  }
});

test('the gate approach and both fence aprons exclude freestanding finds',()=>{
  for(const [a,b,c,d] of G.gardenAprons){
    for(const x of [a-.5,(a+b)/2,b+.5]){
      for(const z of [c-.5,(c+d)/2,d+.5]){
        assert.ok(G.gardenDriveway(x,z));
      }
    }
  }
  assert.ok(G.gardenDriveway(208.9,-520.6));
  assert.ok(!G.gardenDriveway(195,-520.6));
  assert.ok(!G.gardenDriveway(226,-529));
});

test('both fixed corner views share one eye point, clear of cars, with the lids on the south side',()=>{
  const west=G.gardenLook('#street18'),north=G.gardenLook('#canopies');
  assert.equal(west.d,0);
  assert.equal(north.d,0);
  for(const k of ['x','z','focus'])assert.equal(west[k],north[k]);
  const cam=new PerspectiveCamera(west.fov,9/16,.05,100);
  cam.position.set(west.x,W.ground(west.x,west.z)+west.focus,west.z);
  // Approximate pan angle in the frame 3.75 seconds into the clip.
  cam.lookAt(west.x-Math.cos(.257),cam.position.y-.026,west.z+Math.sin(.257));
  cam.updateMatrixWorld();
  for(const [i,[x,z]] of lids.entries()){
    const point=new Vector3(x,W.ground(x,z)+.141,z).project(cam);
    const u=(1+point.x)*360,v=(1-point.y)*640;
    assert.ok(Math.hypot(u-[442,305][i],v-[912,1117][i])<35,[u,v]);
  }
  assert.equal(cells.laneIron.nv,8);
  const sign=G.courtPoint(...signBase);
  assert.ok(W.roadGap(...sign)>.5);
  const clear=(a,b)=>!overlaps({...a,d:a.halfLength??2.51,w:1.08},b);
  for(const [i,car] of spaces.entries()){
    assert.ok(clear(car,{...west,w:.24,d:.24,s:0}));
    for(const other of spaces.slice(i+1))
      assert.ok(clear(car,{...other,d:other.halfLength??2.51,w:1.08}),[car.x,other.x]);
    for(const p of G.gardenScooters)assert.ok(clear(car,{...p,d:.895,w:.31}),[car.x,p.x]);
  }
});

test('the slab joints stay flush and clear both iron covers along the approach',()=>{
  const road=W.roads.find(r=>r.n==='绿怡花园十八街');
  const lane=new W.Buf();
  streetConcrete({buf:()=>lane,ground:W.ground,at:W.at},road,W.roadY(road.c),[1,1,1]);
  const {P,C,nv}=lane,seen=lids.map(()=>0);
  let centre=0,interior=0;
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    const [X,Z,tx,tz]=W.at(road,0),offset=(z-Z)*tx-(x-X)*tz;
    for(const [j,[a,b]] of lids.entries()){
      if(Math.hypot(x-a,z-b)>.44)continue;
      const clearance=W.ground(x,z)+.141-y;
      assert.ok(clearance>.005&&clearance<.018,[x,z,clearance]);
      seen[j]++;
    }
    // Compare the seam and slab interiors away from kerb and transverse cuts.
    const along=((x-X)*tx+(z-Z)*tz)%3;
    if(along<.3||along>2.7)continue;
    if(Math.abs(offset)<.001)centre=Math.max(centre,C[4*i]);
    if(Math.abs(offset)>.45&&Math.abs(offset)<1.4)interior=Math.max(interior,C[4*i]);
  }
  assert.ok(seen.every(n=>n>3));
  assert.ok(centre>0&&centre<.8*interior);
});

test('the phone pan follows 53 visible sign, lamp and cover centres at 720 × 1280',()=>{
  const eye=G.gardenLook('#pan18'),cam=new PerspectiveCamera(eye.fov,9/16,.05,100);
  const {P}=cells.gardenSign;
  const face=i=>new Vector3().fromArray(P,i*12).lerp(new Vector3().fromArray(P,i*12+6),.5);
  const sill=Math.max(...[-1.7,0,1.7].map(u=>W.ground(...G.courtPoint(u,0))));
  function lamp(u){
    const [x,z]=G.courtPoint(u,0);
    return new Vector3(x,sill+1.757,z);
  }
  const covers=lids.map(([x,z])=>new Vector3(x,W.ground(x,z)+.141,z));
  function error(t,point,u,v){
    const {dx,dy,dz}=panOffset(t),{yaw,p,roll}=streetPan(t);
    const x=eye.x+dx,z=eye.z+dz;
    cam.position.set(x,W.ground(x,z)+eye.focus+dy,z);
    cam.rotation.set(-p,yaw,-roll,'YXZ');cam.updateMatrixWorld();
    const q=point.clone().project(cam);
    assert.ok(q.z<1);
    return Math.hypot(360*(1+q.x)-u,640*(1-q.y)-v);
  }
  assert.ok(letters.includes('LÜYIHUAYUAN 18 JIE'));
  // Manually read from the phone recording. Frame index, pixel x and y,
  // optional tolerance for foreshortening and partially hidden objects.
  const marks=[
    [face(5),[0,387,580],[25,296,562],[48,173,530],[58,114,519,41]],
    [face(6),[0,384,700],[25,292,678],[48,169,654],[58,108,641,38]],
    [lamp(-1.935),[25,650,680,82],[48,522,653,63],[58,468,641,62],[76,345,630,54],
      [89,265,613,50],[101,183,596,42],[109,132,588,45],[126,19,566,52]],
    [lamp(1.935),[48,682,657,39],[58,624,649,36],[76,494,635],[89,415,620],
      [101,341,602],[109,289,598,45],[126,184,576,43]],
    [covers[0],[76,652,960,18],[89,569,938,18],[101,480,918,18],[109,435,909,18],
      [126,336,889,18],[145,156,912,18],[156,50,894,18]],
    [covers[1],[58,650,1205,18],[76,524,1165,18],[89,435,1142,18],[101,350,1124,18],
      [109,299,1118,18],[126,192,1107,18]],
    [face(2),[188,696,442],[206,499,413,38],[225,376,430],[232,364,430],
      [242,325,430],[250,303,430],[252,317,430]],
    [face(7),[225,639,377],[232,630,382],[242,591,386],[250,568,385],[252,586,385]],
    [face(8),[225,635,501],[232,627,501],[242,587,505],[250,565,506],[252,582,506]]
  ];
  const distances=[];
  for(const [point,...samples] of marks)for(const [frame,u,v,limit=32] of samples){
    const d=error(frame/29,point,u,v);
    assert.ok(d<limit,[frame,u,v,d]);
    distances.push(d);
  }
  assert.equal(distances.length,53);
  const mean=distances.reduce((sum,d)=>sum+d,0)/distances.length;
  assert.ok(mean<22,mean);
  // The second cover is just outside the crop here. Also check the
  // fractional times reached by the game's hundredth-second slider.
  assert.ok(error(145/29,covers[1],-8,1146)<18);
  for(const [i,point] of covers.entries())assert.ok(error(3.75,point,[442,305][i],[912,1117][i])<32);
  assert.ok(error(8.62,face(2),303,430)<32);
  assert.ok(error(8.62,face(7),568,385)<32);
  assert.ok(error(8.62,face(8),565,506)<32);
});

test('the handheld turn keeps a continuous eye path through the last wrist correction',()=>{
  assert.equal(panDuration,8.73);
  assert.deepEqual(streetPan(-1),streetPan(0));
  assert.deepEqual(streetPan(12),streetPan(panDuration));
  assert.deepEqual(panOffset(-1),panOffset(0));
  assert.deepEqual(panOffset(99),panOffset(252/29));
  assert.deepEqual(streetPan(252/29),streetPan(panDuration));
  assert.ok(streetPan(252/29).yaw>streetPan(249/29).yaw);
  assert.ok(panOffset(181/29).dz<-.4&&panOffset(109/29).dy>.05);
  let prev=streetPan(0),prior=panOffset(0);
  assert.equal(prev.yaw,G.gardenLook('#pan18').yaw);
  for(let i=1;i<=873;i++){
    const t=i/100,next=streetPan(t);
    if(t<=249/29)assert.ok(next.yaw<=prev.yaw);
    assert.ok(Math.abs(prev.yaw-next.yaw)<.0065&&Math.abs(prev.p-next.p)<.002);
    assert.ok(Math.abs(next.roll)<.033&&Math.abs(next.roll-prev.roll)<.0022);
    const {dx,dy,dz}=panOffset(t),eye=G.gardenLook('#pan18');
    assert.ok(Math.hypot(dx-prior.dx,dy-prior.dy,dz-prior.dz)<.0055);
    assert.ok(Math.hypot(dx,dz)<.7&&Math.abs(dy)<.08);
    prior={dx,dy,dz};
    assert.ok(spaces.every(({x,z})=>Math.hypot(eye.x+dx-x,eye.z+dz-z)>3));
    prev=next;
  }
});

test('the bound straw brim hangs below the grip of the scooter by the green SUV',()=>{
  const scooter=G.gardenScooters[1],{x,z,s}=scooter;
  const mesh=new W.Buf();
  scooterHat({buf:()=>mesh,ground:W.ground,lin:W.lin},scooter);
  let bottom=Infinity,top=0;
  for(let i=0;i<mesh.nv;i++){
    const [a,y,b]=mesh.P.subarray(3*i,3*i+3);
    const side=(a-x)*Math.cos(s)-(b-z)*Math.sin(s);
    const length=(a-x)*Math.sin(s)+(b-z)*Math.cos(s);
    assert.ok(side>.12&&side<.39&&length>-.015&&length<.52);
    const h=y-W.ground(x,z)-.13;
    bottom=Math.min(bottom,h);top=Math.max(top,h);
  }
  assert.ok(bottom>.45&&bottom<.49);
  assert.ok(top>1.025&&top<1.05);
});

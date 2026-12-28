import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {laneX} from '../hupan-site.js';
import {shots,garden,ninth,haojing,kornville,pearl,haiqing,watermark,yueming,shanquan,arch,hujing,fulin,pose} from '../tools/ride-footage.cjs';
import {haiqingDrive} from '../haiqing-site.js';
import {yueDrives,yueTour} from '../yue-roads.js';
import {seg} from '../navigation.js';
import {COURT} from '../garden-lane.js';
import {schoolLaneX} from '../school-garage.js';

test('the seven reference camera runs stop after 48 seconds',()=>{
  assert.equal(shots.length,7);
  let frame=0;
  for(const shot of shots){
    frame+=shot[1];
    for(let j=0;j<shot[1];j++){
      const p=pose(shot,j);
      assert.ok(Object.values(p).every(Number.isFinite));
      const next=pose(shot,j+1);
      const speed=Math.hypot(next.x-p.x,next.z-p.z)*24;
      assert.ok(Math.abs(speed-(p.v+next.v)*.5)<.0001,shot[0]+' camera speed');
    }
  }
  assert.equal(frame,48*24);
});

test('school camera clears the booth and the last street frame faces the gate',()=>{
  const school=shots.find(s=>s[0]==='school');
  for(let i=0;i<school[1];i++){
    const {x,z,h}=pose(school,i);
    assert.equal(x,schoolLaneX(x,z,h));
  }
  const street=shots.find(s=>s[0]==='street');
  const p=pose(street,street[1]-1);
  const target=Math.atan2(COURT.x-p.x,p.z-COURT.z);
  assert.ok(Math.abs(target-(p.h-p.pan))<Math.PI/180);
  assert.ok(p.v<.13&&p.x<COURT.x);
});


test('the 20-second garden ride follows the gate approach at two thirds of its speed',()=>{
  const original=shots.find(s=>s[0]==='street');
  assert.equal(garden[1],20*24);
  for(let i=0;i<garden[1];i++){
    const a=pose(garden,i),b=pose(original,i*2/3),c=pose(garden,i+1);
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.0001);
    assert.ok(Math.abs(a.v-b.v*2/3)<.00001);
    assert.ok(Math.abs(a.v+c.v-48*Math.hypot(c.x-a.x,c.z-a.z))<.0001);
    assert.ok(Math.abs(a.pan-b.pan)<.0001&&Math.abs(a.tilt-b.tilt)<.0001);
  }
});

test('the 12 second Ninth Street take looks from the detached homes to the shared roofs at a steady pace',async()=>{
  const W=await import('../world.js');
  const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8'));
  W.setData(data);W.prepRoads();
  const road=W.roads.find(r=>r.n==='绿怡花园九街');
  const [[x,z],[X,Z]]=road.p;
  assert.equal(ninth[1],12*24);
  for(let i=0;i<ninth[1];i++){
    const here=pose(ninth,i),next=pose(ninth,i+1);
    const centre=z+(here.x-x)*(Z-z)/(X-x);
    assert.ok(Math.abs(centre-here.z)<.02);
    assert.ok(here.x>Math.min(x,X)&&here.x<Math.max(x,X));
    assert.ok(Math.abs(Math.hypot(next.x-here.x,next.z-here.z)*24-2.54)<1e-6);
    assert.ok(Math.abs(next.pan-here.pan)*24<.24);
    assert.ok(next.pan<=here.pan);
  }
  assert.ok(pose(ninth,0).pan>.5&&pose(ninth,287).pan<-.6);
});

test('Haojing West Road stays northbound at 9 km/h while looking from west to east',()=>{
  assert.equal(haojing[1],12*24);
  for(let i=0;i<haojing[1];i++){
    const a=pose(haojing,i),b=pose(haojing,i+1);
    assert.ok(Math.abs(a.x-laneX(a.z))<.2);
    assert.ok(b.z<a.z);
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)*24-2.5)<1e-6);
    assert.ok(a.pan>=b.pan&&a.pan-b.pan<.009);
  }
  assert.ok(pose(haojing,0).pan>.5&&pose(haojing,287).pan<-.5);
});

test('Kornville keeps the same wheel speed through the straight and the fountain arc',()=>{
  assert.equal(kornville[1]+pearl[1],12*24);
  for(const shot of [kornville,pearl])for(let i=0;i<shot[1];i++){
    const a=pose(shot,i),b=pose(shot,i+1);
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)*24-2.38)<.00001);
    assert.ok(Math.abs(a.pan-b.pan)*24<.26);
    if(shot===pearl){
      assert.ok(Math.abs(Math.hypot(a.x+593.35,a.z-511)-19.45)<1e-6);
      assert.ok(b.h<a.h);
    }else assert.ok(b.x>a.x&&Math.abs(a.z-425.6)<.15);
  }
});

test('Haiqing looks up at the flats, then coasts to a stop facing the fountain',async()=>{
  const W=await import('../world.js');
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url),'utf8')));
  W.prepRoads();
  assert.equal(haiqing[1],7.5*24);
  assert.equal(watermark[1],4.5*24);
  for(const shot of [haiqing,watermark]){
    const east=shot===haiqing,sign=east?1:-1;
    const road=W.roads[east?467:haiqingDrive],p=road.p;
    const gap=(x,z)=>Math.min(...p.slice(1).map((q,j)=>seg(x,z,p[j],q)[0]));
    for(let i=0;i<shot[1];i++){
      const a=pose(shot,i),b=pose(shot,i+1);
      if(east){
        // The 2.4 m paved walk winds between the two apartment rows.
        // The bike rounds each join and the camera looks farther left.
        assert.ok(gap(a.x,a.z)<.16);
        for(const d of [-1.12,1.12])
          assert.ok(gap(a.x+d*Math.sin(a.h),a.z-d*Math.cos(a.h))<road.w/2-.8);
        const yaw=(b.h-a.h)*24,gaze=yaw-(b.pan-a.pan)*24;
        assert.ok(gaze<0&&gaze>-.19);
        assert.ok(Math.abs(yaw-a.v*Math.tan(a.st)/1.12)<1e-9);
        assert.ok(Math.abs(a.v*yaw-9.81*Math.tan(a.lean))<1e-9);
        const tangent=Math.atan2(b.x-a.x,a.z-b.z);
        assert.ok(Math.abs(tangent-(a.h+b.h)/2)<1e-9);
      }else assert.ok(seg(a.x,a.z,...p.slice(-2))[0]<1e-6);
      assert.ok(sign*(b.x-a.x)>0);
      assert.ok(sign*(b.pan-a.pan)>=0&&Math.abs(b.pan-a.pan)*24<.19);
      assert.ok(sign*(b.tilt-a.tilt)>=0&&Math.abs(b.tilt-a.tilt)*24<.04);
      if(east||i<=shot[1]*.62)assert.equal(a.v,2.28);
      assert.ok(b.v>=0&&b.v<=a.v);
      // Compare the frame displacement with the mean wheel speed.
      // Simpson's rule is exact on each cubic part of the brake curve.
      const mean=(a.v+4*pose(shot,i+.5).v+b.v)/6;
      assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)*24-mean)<1e-5);
    }
  }
  const flats=pose(haiqing,haiqing[1]-1),stop=pose(watermark,watermark[1]);
  assert.ok(flats.pan>1.08&&flats.tilt>.4);
  // Intersect the last sightline with the projecting garden facade.
  const outline=W.pts(W.D.buildings[5406][4]);
  const z=Math.max(...outline.map(p=>p[1]));
  const x=flats.x+(flats.z-z)*Math.tan(flats.h-flats.pan);
  assert.ok(W.inside(outline,x,z-.01)&&!W.inside(outline,x,z+.01));
  assert.equal(stop.v,0);
  const fountain=Math.atan2(-706-stop.x,stop.z-148.3);
  assert.ok(Math.abs(stop.h-stop.pan-fountain)<Math.PI/180);
});

test('Yueming follows the bend west at 7.92 km/h and turns smoothly up and right',()=>{
  const drive=yueDrives[yueTour];
  assert.equal(yueming[1],12*24);
  for(let i=0;i<yueming[1];i++){
    const a=pose(yueming,i),b=pose(yueming,i+1);
    const gap=Math.min(...drive.slice(1).map((p,j)=>seg(a.x,a.z,drive[j],p)[0]));
    assert.ok(gap<.35,'bike stays near the centre of the winding drive');
    assert.ok(b.x<a.x&&b.z<a.z);
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)*24-2.2)<1e-6);
    assert.ok(a.pan>=b.pan&&(a.pan-b.pan)*24<.17);
    assert.ok(b.tilt>=a.tilt&&(b.tilt-a.tilt)*24<.04);
  }
  const start=pose(yueming,0),end=pose(yueming,yueming[1]-1);
  assert.ok(start.pan>-.21&&end.pan<-1.27);
  assert.ok(start.tilt<.17&&end.tilt>.41);
});

test('Spring Garden follows the drive north and brakes on the walk beside the arched bridge',()=>{
  assert.equal(shanquan[1],180);
  assert.equal(arch[1],108);
  for(const shot of [shanquan,arch])for(let i=0;i<shot[1];i++){
    const a=pose(shot,i),b=pose(shot,i+1);
    if(shot===shanquan){
      assert.ok(seg(a.x,a.z,[-1191.5,365.9],[-1191.1,223.8])[0]<.01);
      assert.ok(b.z<a.z&&b.pan>=a.pan);
    }else{
      assert.equal(a.z,163);
      assert.ok(a.x>=-1244&&b.x<a.x&&b.pan<=a.pan);
    }
    const mean=(a.v+4*pose(shot,i+.5).v+b.v)/6;
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)*24-mean)<1e-5);
    assert.ok(Math.abs(b.pan-a.pan)*24<.31&&a.v<=2.1);
  }
  const end=pose(arch,arch[1]);
  assert.equal(end.v,0);
  assert.ok(Math.abs(end.h-end.pan-Math.atan2(-1246.76-end.x,end.z-156))<.13);
});

test('Lake View travels west for 24 metres with a gradual look up to the right',async()=>{
  const W=await import('../world.js');
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const r=W.roads[650];
  assert.equal(r.n,'湖景十八街');
  assert.equal(hujing[1],288);
  for(let i=0;i<hujing[1];i++){
    const a=pose(hujing,i),b=pose(hujing,i+1);
    assert.ok(seg(a.x,a.z,...r.p)[0]<1);
    assert.equal(a.v,2);
    assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)*24-a.v)<1e-6);
    assert.ok(a.x>b.x && a.pan>=b.pan && a.pan-b.pan<.008 && b.tilt>=a.tilt);
  }
  const end=pose(hujing,hujing[1]);
  assert.ok(Math.abs(end.pan+1.295)<1e-6 && Math.abs(end.tilt-.321)<1e-6);
});

test('Fulin coasts over the rubber strip then stops looking at the two street signs',async()=>{
  const W=await import('../world.js');
  const {fulinPosts}=await import('../bqu-corner.js');
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const r=W.roads[261];
  assert.equal(fulin[1],288);
  for(let i=0;i<fulin[1];i++){
    const a=pose(fulin,i),b=pose(fulin,i+1);
    assert.ok(seg(a.x,a.z,r.p[1],r.p[2])[0]<1.12);
    assert.ok(a.v<=2.12&&b.v<=a.v&&b.v>=0);
    const mean=(a.v+4*pose(fulin,i+.5).v+b.v)/6;
    assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)*24-mean)<.00001);
    assert.ok(b.x<a.x&&b.pan>=a.pan&&b.pan-a.pan<.008);
  }
  const end=pose(fulin,fulin[1]);
  assert.equal(end.v,0);
  for(const [x,z] of fulinPosts){
    const direction=Math.atan2(x-end.x,end.z-z);
    assert.ok(Math.abs(direction-(end.h-end.pan))<.29);
  }
});

test('the 千色园 take follows the walk and looks at the tortoise and rabbit in order',async()=>{
  const {qianse}=await import('../tools/ride-footage.cjs');
  const {parkPaving,parkCentre:[x,z]}=await import('../park-walk.js');
  const {rideStart}=await import('../ride-starts.js');
  const start=rideStart('#parkride'),first=pose(qianse,0);
  assert.equal(qianse[1],16*24);
  assert.ok(Math.hypot(first.x-start.x,first.z-start.z)<.6);
  for(let i=0;i<qianse[1];i++){
    const a=pose(qianse,i),b=pose(qianse,i+1);
    const mean=(a.v+4*pose(qianse,i+.5).v+b.v)/6;
    assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)*24-mean)<.0001);
    assert.ok(b.z>a.z&&Math.abs(a.pan-b.pan)<.044);
    assert.ok(Math.abs(a.st)<.15&&Math.abs(a.lean)<.08);
    assert.ok(Math.abs(a.st-b.st)<.01&&Math.abs(a.lean-b.lean)<.006);
    for(const d of [-.55,.55])
      assert.ok(parkPaving(a.x+d*Math.sin(a.h),a.z-d*Math.cos(a.h)));
  }
  const {tortoise,rabbit}=await import('../park-animals.js');
  for(const [time,{u,d}] of [[10.75,tortoise],[12.625,rabbit]]){
    const X=x-u,Z=z+d;
    const a=pose(qianse,time*24);
    const bearing=Math.atan2(X-a.x,a.z-Z);
    assert.ok(Math.cos(bearing-a.h+a.pan)>.99);
  }
  assert.ok(pose(qianse,qianse[1]).z>z+4);
});

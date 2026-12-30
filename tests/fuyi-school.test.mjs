import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg,roadIndex,roadLift,blocksTravelLane} from '../navigation.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {laneMarks} from '../road-markings.js';
import {parkingHeights} from '../parking-pose.js';
import {schoolStripe,westStripe} from '../fuyi-crossings.js';
import {schoolFurniture,schoolPlan,schoolLift} from '../fuyi-school.js';
import {trackStop} from '../fuyi-track-stop.js';
import {bicycle} from '../cuiyi-south-details.js';
import {estatesBlocked,estatesMap} from '../estates-school.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const west=roads[6],south=roads[649],marks=zebraCrossings(roads),crossings=[];
for(const [r,ds] of marks)for(const d of ds)crossings.push([...W.at(r,d).slice(0,2),r.w/2]);
const cut=W.kerbCuts(D.bays);

test('the school corner and both traffic approaches are inside 祈福新邨',()=>{
  for(const x of [-535,-440])for(const z of [28,143]){
    assert.ok(W.inside(estate,x,z));
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>338);
  }
  assert.equal(schoolPlan(D),D);
  assert.equal(schoolPlan(data),data);
  assert.equal(D.fuyiSchool.cars.length,6);
  const strip=W.at(south,schoolStripe);
  assert.ok(Math.abs(strip[1]-W.at(roads[224],762.9)[1])<.002);
  for(const [r,d] of [[west,westStripe],[south,schoolStripe]]){
    assert.ok(marks.get(r).includes(d));
    assert.ok(!laneMarks(r,marks.get(r)).some(([a,b])=>a<d+1.6&&b>d-1.6));
  }
  for(const s of [-1,1])assert.ok(warningStrip(west,westStripe,s,cut,()=>false));
  const stale=roads.with(649,{...south,one:0});
  assert.ok(!zebraCrossings(stale).get(west).includes(westStripe));
  assert.ok(!zebraCrossings(stale).get(stale[649])?.includes(schoolStripe));
});

test('the crossing sits between the two west ridges, just downstream of the southbound table',()=>{
  const all=speedHumps(roads,roadH,crossings),lift=humpField(all);
  for(const [r,d,table,stripe] of [[west,184.5,false,westStripe],[west,193.5,true,westStripe],[south,943.5,true,schoolStripe]]){
    const t=all.find(s=>s.r===r&&s.d===d);
    assert.equal(!!t.table,table);
    assert.ok(Math.abs(d-stripe)>4.1);
    for(const v of [-3.88,-2,0,2,3.88]){
      assert.ok(Math.abs(lift(...t.point(0,v))-.05)<.0001);
      for(const u of [-1,1,stripe-d])assert.equal(lift(...t.point(u,v)),0);
    }
  }
  assert.equal(lift(...W.at(south,940.5)),0);
  assert.ok(!speedHumps(roads,roadH,[[...W.at(south,943.5).slice(0,2),4.7]]).some(s=>s.r===south&&s.d===943.5));
});

test('parked cars, green signposts, camera mast and lamp stay outside the moving lanes',()=>{
  const signs=[],posts=[],texts=[];
  schoolFurniture({...W,buf:()=>new W.Buf(),sign:(...p)=>signs.push(p),solid:(...p)=>posts.push(p),
    box(){},cyl(){},V:(...p)=>p,beam(){}});
  assert.equal(signs.length,5);
  const bicycles=posts.splice(posts.findIndex(([x])=>x < -620),7);
  const [bike]=posts.splice(posts.findIndex(([x,z])=>x===-499.46&&z===72.04),1);
  assert.deepEqual(bike,[-499.46,72.04,1.75,.32,-Math.PI/2]);
  for(const u of [-.88,0,.88]){
    assert.equal(roadLift(roadH,bike[0],bike[1]+u,W.roadY),.26);
    assert.ok(bike[0]+bike[3]/2< -498.79-.45);
  }
  assert.equal(posts.length,11);
  for(const [x,z,w,d,angle] of bicycles){
    assert.equal(w,1.75);
    for(const u of [-.9,0,.9])for(const v of [-.24,.24]){
      const X=x+u*Math.cos(angle)+v*Math.sin(angle),Z=z-u*Math.sin(angle)+v*Math.cos(angle);
      assert.equal(schoolLift(X,Z),.104);
      assert.ok(Math.abs(Z-72)>.67);
    }
  }
  for(const [x,z] of posts)assert.equal(Math.max(schoolLift(x,z),roadLift(roadH,x,z,W.roadY)),.26);
  signs.at(-1).at(-1).draw({fillRect(){},fillText:t=>texts.push(t)},160,138);
  assert.deepEqual(texts,['学校路段','车辆慢行']);
  assert.ok(signs[2][2]<signs[3][2]);
  const cars=D.fuyiSchool.cars;
  for(const t of cars){
    const [X,Z,,angle]=t,x=X/10,z=Z/10;
    assert.ok(D.qiBays.paint.has(t));
    assert.ok(!blocksTravelLane(x,z,roadH,angle/100));
    assert.ok(crossings.every(([u,v,h])=>Math.hypot(x-u,z-v)>h+4.6));
    for(const [a,b] of posts)assert.ok(Math.hypot(a-x,b-z)>3.25);
    for(const p of cars)if(p!==t)assert.ok(Math.hypot(p[0]-X,p[1]-Z)>=29);
  }
  for(const [x,z,k] of D.items)if(k<4)assert.notEqual(schoolLift(x/10,z/10),.147);
});

test('the track stop has two inward walks through the rails and a clear walk under the canopy',()=>{
  const signs=[],posts=[],parts=[],texts=[];
  trackStop({...W,sign:(...p)=>signs.push(p),solid:(...p)=>posts.push(p),box:(...p)=>parts.push(p)});
  for(const [,,y,z,yaw,,,o] of signs){
    o.draw({fillRect(){},fillText:t=>texts.push(t)},110,70);
    assert.equal(yaw,Math.PI/2);
    assert.ok(y>W.ground(-498,z)+2.6);
  }
  assert.deepEqual(texts,['5,6','8']);
  for(const flag of signs){
    const marks=[];
    flag[7].draw({fillRect:(...p)=>marks.push(p),fillText:(_,x,y,w)=>{
      assert.ok(x+w/2<.677&&y<.5);
    }},1,1);
    assert.equal(marks.filter(([x,y])=>x>=.677&&y<.6).length,4);
    assert.equal(marks.filter(([,y])=>y>.7).length,8);
  }
  assert.ok(signs[0][3]>signs[1][3]);
  assert.ok(parts.length<80);
  // Flags hang below the short tips of both posts. Each group of bars
  // spans one collision strip, leaving the boarding gaps open.
  const base=W.ground(-498.7,66)+.26;
  const mint=parts.filter(p=>p[7]==='#77b6a3');
  const poles=mint.filter(p=>p[5]>3);
  assert.equal(poles.length,2);
  for(const post of poles){
    const arm=mint.find(p=>p[6]>.8&&Math.abs(p[3]-post[3])<.5);
    assert.ok(post[2]+post[5]>arm[2]+arm[5]+.05);
  }
  const feet=parts.filter(p=>p[4]===.112);
  assert.equal(feet.length,10);
  for(const [,x,y,z,w,h,d] of feet)for(const dx of [-w/2,w/2])for(const dz of [-d/2,d/2]){
    const X=x+dx,Z=z+dz;
    const deck=W.ground(X,Z)+roadLift(roadH,X,Z,W.roadY);
    assert.ok(y<deck&&y+h>deck+.03,'mounting plate at '+z);
  }
  const plates=parts.filter(p=>p[6]===.44);
  assert.equal(plates.length,3);
  for(const [,x,y,z,w,h,d] of plates){
    const contact=parts.filter(([,u,v,t,W,H,D])=>W===.036&&Math.abs(x-u)<(w+W)/2&&
      Math.abs(z-t)+d/2<=D/2&&y<v+H&&y+h>v);
    assert.equal(contact.length,2,'backplate meets both upper tubes');
  }
  const rails=posts.filter(p=>p[3]>1);
  assert.equal(rails.length,4);
  for(const [x,z,,d] of rails){
    const bars=parts.filter(p=>p[1]===x&&p[3]===z&&p[6]===d);
    const [low,mid,top]=bars.map(p=>p[2]-base);
    assert.equal(bars.length,3);
    assert.ok(low>.4&&low<mid&&mid-low<top-mid&&top<1.1);
  }
  for(const [x,z,w,d] of posts){
    assert.ok(W.roadGap(x,z)>w/2);
    assert.ok(Math.abs(x+498.79)-w/2>.56);
    if(x> -498.79)for(const v of [62.2,67])assert.ok(Math.abs(z-v)-d/2>.56);
  }
  for(const [,x,y,z,w,,d] of parts)if(Math.abs(x+498.79)-w/2<.41)
    assert.ok(y-W.ground(x,z)>2.4);
});

test('both halves of the 福怡路 zebra now join across the island without planted obstructions',()=>{
  for(const z of [75.6,76.7,77.8])for(let i=0;i<=62;i++){
    const x=-488+i/10;
    assert.equal(Math.max(roadLift(roadH,x,z,W.roadY),schoolLift(x,z)),.26);
  }
  for(const [x,z,k] of D.items)if(k<3&&x> -4880&&x< -4820)assert.ok(Math.abs(z-767)>17);
  for(const z of [74.8,78.6])assert.equal(schoolLift(-485,z),0);
});

for(const compact of [true,false])test('tyres, ironwork and Photo 3 crossing panels fit their surfaces in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const [x,z,,s] of D.fuyiSchool.cars)for(const u of [-.93,.93])for(const v of [-1.65,1.65]){
    X.push(.1*x+u*Math.cos(s/100)+v*Math.sin(s/100));
    Z.push(.1*z-u*Math.sin(s/100)+v*Math.cos(s/100));
  }
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    assert.equal(schoolLift(X[i],Z[i]),.147);
    assert.ok(Math.abs(y-W.ground(X[i],Z[i])-.147)<.016);
  }
  // The two red groups must stay on the pavement, clear of the
  // automatic tactile tiles and the unpainted gap facing the zebra.
  const paving=scene.children.filter(t=>t.material===W.mats.pave||t.material===W.mats.lane);
  const sample=z=>new T.Raycaster(new T.Vector3(-482.85,30,z),new T.Vector3(0,-1,0))
    .intersectObjects(paving,false);
  for(const start of [73.73,77.77])for(let j=0;j<3;j++){
    const z=start+j*.48+.251,hits=sample(z);
    const lid=hits[0],walk=hits.find(t=>t.object.material===W.mats.pave);
    assert.equal(lid.object.material,W.mats.lane);
    assert.ok(walk&&lid.point.y-walk.point.y>.002&&lid.point.y-walk.point.y<.017);
    assert.equal(roadLift(roadH,-482.85,z,W.roadY),.26);
  }
  for(const z of [75.26,76.7,77.72])assert.equal(sample(z)[0].object.material,W.mats.pave);
  const [a,b,tx,tz]=W.at(west,194.995);
  let walkway=0,hatch=0;
  for(const {geometry:g,material:m} of scene.children){
    if(m!==W.mats.pave&&m!==W.mats.plain)continue;
    const p=g.attributes.position;
    for(let i=0;i<g.index.count;i+=3){
      const j=g.index.getX(i),x=p.getX(j),z=p.getZ(j);
      if(x< -700||x> -521.421||z<68||z>83.37)continue;
      const h=schoolLift(x,z);
      if(!h)continue;
      const u=g.index.getX(i+1),v=g.index.getX(i+2);
      const area=((p.getZ(u)-z)*(p.getX(v)-x)-(p.getX(u)-x)*(p.getZ(v)-z))/2;
      if(m===W.mats.plain){
        if(x< -655.56||x> -643.44||z<70||z>82)continue;
        hatch+=area;
      }else walkway+=area;
      assert.ok(Math.abs(p.getY(j)-W.ground(x,z)-h-(m===W.mats.plain?.012:0))<.005,[x,z].join());
    }
  }
  assert.ok(walkway>970&&walkway<1090,String(walkway));
  assert.ok(Math.abs(hatch-16.992)<.01,String(hatch));
  let lids=0,grate=0;
  for(const {geometry:g,material:m} of scene.children){
    if(m!==W.mats.kerb&&m!==W.mats.laneIron)continue;
    const p=g.attributes.position;
    for(let i=0;i<g.index.count;i+=3){
      const j=g.index.getX(i),x=p.getX(j),z=p.getZ(j);
      if(z<84||z>95||x< -519||x> -498)continue;
      if(m===W.mats.kerb&&(Math.abs((x-a)*tx+(z-b)*tz)>.426||Math.abs((z-b)*tx-(x-a)*tz)>4.951))continue;
      assert.ok(Math.abs(p.getY(j)-W.ground(x,z)-.15)<.035);
      const u=g.index.getX(i+1),v=g.index.getX(i+2);
      const area=Math.abs((p.getX(u)-x)*(p.getZ(v)-z)-(p.getZ(u)-z)*(p.getX(v)-x))/2;
      if(m===W.mats.kerb)grate+=area;
      else lids+=area;
    }
  }
  assert.ok(Math.abs(lids-6*.92**2)<.002,lids);
  assert.ok(Math.abs(grate-18*.85*.55)<.002,grate);
});

test('the red track walk joins the stop and both spurs without crossing the palm lawn',()=>{
  const palms=schoolFurniture({...W,buf:()=>new W.Buf(),sign(){},solid(){},box(){},cyl(){},V:(...p)=>p,beam(){}});
  assert.equal(palms.length,3);
  for(const {x,z,k,c,azimuth,stretch} of palms){
    assert.ok(k===1&&c.length===3&&Number.isFinite(azimuth+stretch));
    assert.ok(x> -519&&x< -507&&z>72&&z<74);
    assert.equal(schoolLift(x,z),0);
  }
  // A move behind the iron fence would silently drop those source
  // plants and change the seeded order of later trees and vehicle paint.
  for(const k of [0,2]){
    const count=items=>items.filter(([x,z,type])=>k===type&&x>=-5350&&x< -4990&&z>=660&&z<=830&&
      !estatesBlocked({x:x/10,z:z/10,k})).length;
    // The pre-existing parking row already placed one shrub at Z 68.4.
    assert.equal(count(D.items),count(data.items)-(k===2?1:0));
  }
  for(const [x,z,k] of D.items)if(k<3&&z>=690&&z<760&&x>=-5214&&x< -4997)
    assert.equal(schoolLift(x/10,z/10),0,'blocked path '+[x,z]);
  const height=(x,z)=>schoolLift(x,z)||roadLift(roadH,x,z,W.roadY);
  for(const x of [-520.51,-504.85]){
    for(let z=70;z<76.5;z+=.1)
      assert.ok(height(x,z)>.1&&Math.abs(height(x,z+.1)-height(x,z))<.009);
    assert.equal(height(x,76.5),.26);
  }
  for(let x=-520.51;x< -498.8;x+=.1)
    assert.ok(height(x,70)>.1&&Math.abs(height(x+.1,70)-height(x,70))<.009);
  assert.equal(height(-498.79,70),.26);
  assert.equal(schoolLift(-505,68.6),0);
});

test('Photo 3 rail bands and the trailing flowers stay off both boarding gaps',()=>{
  const bands=[],sides=[0,0];
  let faces=0;
  trackStop({...W,solid(){},sign(){},box:(...p)=>{if(p[7]==='#ae2532')bands.push(p)},
    buf:key=>({quad(a,b,c,d,n){
      assert.equal(key,'plain');
      assert.ok(n[0]===1||n[2]===1);
      sides[n[2]]++;
      faces++;
      for(const [x,y,z] of [a,b,c,d]){
        assert.ok(y>W.ground(x,z)+1&&y<W.ground(x,z)+2.5);
        if(n[2])assert.ok(z>68.54&&z<68.66&&x< -500);
        else assert.ok(x< -499.67&&x>-499.79&&z<68);
      }
    }})});
  assert.ok(sides.every(n=>n>50));
  assert.equal(bands.length,3);
  for(const [,x,y,z,w,h,d] of bands){
    assert.equal(x,-497.84);
    assert.equal(z,71.76);
    assert.ok(y>W.ground(x,z)+.26&&h<.18&&W.roadGap(x,z)>w*.5);
    assert.ok(z-d*.5>70.56&&z+d*.5<73);
  }
  assert.ok(faces*2+bands.length*12<=440);
});

test('the full trackside walk clears all visible planting and meets both 绿怡南路 landings',()=>{
  const field=items=>items.filter(([x,z,k])=>k<3&&x>=-7000&&x< -5214&&z>=690&&z<=840&&
    !estatesBlocked({x:x/10,z:z/10,k}));
  const plants=field(D.items);
  for(const [x,z] of plants)assert.equal(schoolLift(x/10,z/10),0,[x,z].join());
  for(const k of [0,2])assert.equal(plants.filter(t=>t[2]===k).length,
    field(data.items).filter(t=>t[2]===k).length+(k===0?3:0)); // parking row transplants
  for(let i=0;i<1786;i++)for(const z of [69.3,70,71,72,73])
    assert.equal(schoolLift(-700+i/10,z),.104);
  for(const x of [-699.6,-698,-696.4,-655,-649.5,-644]){
    let prev=.104;
    for(let i=0;i<125;i++){
      const z=73+i/10,h=schoolLift(x,z)||roadLift(roadH,x,z,W.roadY);
      assert.ok(Math.abs(prev-h)<.005,[x,z,h].join());
      prev=h;
    }
    assert.equal(prev,.26);
  }
  assert.equal(schoolLift(-649.5,67.99),0);
});

test('Photo 3 shade runs behind the queue without planting the track or walking strip',()=>{
  const row=estatesMap.trees.filter(t=>t.k===0&&t.x> -509&&t.x< -500&&t.z>56&&t.z<68);
  assert.equal(row.length,3);
  for(const t of row){
    assert.ok(t.x> -505||t.z>60);
    assert.ok(t.s>1&&Number.isFinite(t.azimuth+t.stretch)&&t.c.length===3);
  }
});

test('both bicycle variants have joined treads with ground contact under each axle',()=>{
  for(const shared of [true,false]){
    const faces=[];
    let boxes=0;
    bicycle({ground:()=>3,solid(){},box(){boxes++},buf:()=>({quad:(...p)=>faces.push(p)})},0,0,0,shared);
    assert.ok(2*faces.length+12*boxes<=(shared?872:668));
    for(const x of [-.563,.563]){
      const tread=faces.filter(([a,b,c,d])=>[a,b,c,d].every(([u,v])=>
        Math.abs(Math.hypot(u-x,v-3-(shared?.151:0)-.329)-.329)<1e-6));
      assert.equal(tread.length,24);
      const base=Math.min(...tread.map(([a])=>a[1]));
      assert.ok(Math.abs(base-3-(shared?.151:0))<1e-6);
      for(const [i,face] of tread.entries()){
        const next=tread[(i+1)%tread.length];
        assert.deepEqual(face[1],next[0]);
        assert.deepEqual(face[2],next[3]);
      }
    }
  }
});

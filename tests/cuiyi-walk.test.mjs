import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {estateWalkers} from '../estate-life.js';
import {luyiStops} from '../luyi-stops.js';
import {cuiyiWalk,cuiyiWalkSite,cuiyiWalkCut,cuiyiWalkLift} from '../cuiyi-walk.js';
import {cruiseRoad,mapPlaces,roadIndex,roadLift} from '../navigation.js';
import {routePlanner} from '../routing.js';
import {cuiyiSouthProfile} from '../cuiyi-south.js';
import {courtSigns} from '../cuiyi-signs.js';
import {nineProfile} from '../luyi-nine.js';
import {signSites} from '../street-signs.js';
import {cuiyiEastLift} from '../cuiyi-east.js';
import {zebraCrossings} from '../tactile.js';
import {luyiTables} from '../luyi-tables.js';
import {humpField} from '../speed-humps.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]),r=W.roads[578],{roadH}=roadIndex(W.roads);

for(const id of [577,578,579])test('garden walk '+id+' keeps its junctions and excludes motor traffic',()=>{
  const r=W.roads[id],p=W.pts(data.roads[id][5]);
  assert.deepEqual([r.c,r.w,r.one],[9,1.8,0]);
  assert.ok(!cruiseRoad(r)&&r.len>229&&r.len<234);
  assert.deepEqual([r.p[0],r.p.at(-1)],p);
  for(const [j,i] of [8,580].entries()){
    const [x,z]=p[j];
    assert.ok(Math.abs(W.roadGap(x,z)+W.roads[i].w/2)<.008);
    if(id!==577)assert.ok(W.roads[i].p.some(q=>q.join()===p[j].join()));
  }
  const stale={...data,roads:data.roads.with(id,data.roads[576])};
  assert.equal(cuiyiWalkSite(stale),stale);
  assert.equal(cuiyiWalkSite(W.D),W.D);
});

test('all 380 trips stay connected after excluding both garden shortcuts from Cruise',()=>{
  const places=mapPlaces(W.D,W.roads),plan=routePlanner(W.roads,places,roadIndex(W.roads));
  assert.equal(places.length,20);
  for(const [id,delta] of [[578,.80418],[579,.50509]]){
    const p=W.pts(data.roads[id][5]),len=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);
    const old=W.roads.with(id,{...W.roads[id],p,c:7,w:4.6,L:[0,len],len});
    const previous=routePlanner(old,places,roadIndex(old)),detours=[];
    for(const i of places.keys())for(const j of places.keys())if(i!==j){
      const a=previous(i,j),b=plan(i,j);
      assert.ok(a&&b);
      if(a.segments.some(s=>s.r.i===id)){
        detours.push([i,j]);
        assert.ok(Math.abs(b.length-a.length-delta)<.00001);
        const through=b.segments.find(s=>s.r.i===597);
        assert.equal(through.r.n,'绿怡十五街');
        assert.equal(through.dir,-1);
      }else assert.equal(a.length,b.length);
      assert.ok(b.segments.every(s=>![575,576,577,578,579].includes(s.r.i)));
    }
    // 康怡居 now has a shorter exit across the shared 青怡路 junction.
    assert.deepEqual([...new Set(plan(14,3).segments.map(s=>s.r.i))],[85,6,119,8]);
    assert.deepEqual(detours,[[13,3]]);
  }
});

function site(){
  const mesh={},boxes=[],posts=[],signs=[];
  return {...W,mesh,boxes,posts,signs,buf:m=>mesh[m]??=new W.Buf(),
    box:(...a)=>boxes.push(a),cyl:(...a)=>boxes.push(a),solid:(...a)=>posts.push(a),
    sign:(...a)=>signs.push(a)};
}
for(const compact of [true,false])test('pavilion, scooter and planting leave both directions open in '+(compact?'compact':'full'),()=>{
  const s=site(),items=cuiyiWalk(s,compact);
  assert.equal(items.length,6);
  assert.equal(items.filter(t=>t.k===4&&t.x>94&&t.z> -276&&t.z< -252).length,1);
  const crowns=items.filter(t=>t.k===0);
  assert.equal(crowns.length,2);
  for(const tree of crowns){
    assert.ok(W.roadGap(tree.x,tree.z)>.8&&W.inside(estate,tree.x,tree.z));
    assert.ok(tree.c&&Number.isFinite(tree.azimuth)&&tree.stretch>0);
  }
  const [bike]=items;
  assert.equal(bike.k,5);
  // Both contact patches and the canopy stay on the carriageway.
  for(const x of [bike.x-.86,bike.x+.87])for(const z of [bike.z-.4,bike.z+.4]){
    assert.ok(W.roadGap(x,z)<0);
    assert.equal(roadLift(roadH,x,z,W.roadY),.15);
    assert.equal(cuiyiWalkLift(x,z),0);
  }
  assert.ok(s.mesh.tile.nv>=128&&s.mesh.white.nv>=300);
  assert.equal(s.posts.filter(([x,z])=>x< -95&&x> -102&&z< -334).length,5);
  for(const [x,z] of [[-120.85,-74.86],[-116.9,-72.6]]){
    assert.ok(s.posts.some(([a,b])=>a===x&&b===z));
    assert.ok(W.roadGap(x,z)>2.5);
  }
  for(const m of Object.values(s.mesh))for(let i=0;i<m.nv;i++){
    const [x,y,z]=m.P.subarray(3*i,3*i+3);
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  }
  for(const [,x,y,z] of s.boxes)assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
  const plants=W.D.items.filter(([x,z,k])=>k<3&&x> -1300&&x<1000&&z>=-5350&&z<=-2700);
  const shut=W.kerbCuts([]);
  for(const dir of [-1,1]){
    assert.ok(shut(-124.37,-338.5+dir*.65,W.roads[8],-.05));
    assert.ok(shut(94.4,-339.45+dir*.65,W.roads[580],-.05));
    assert.ok(!cuiyiWalkCut(-135,-338.5,8)&&!cuiyiWalkCut(103.45,-339.45,580));
    for(const id of [575,576,577,578,579])checkLine(W.roads[id],dir);
  }
  function checkLine(r,dir){
    // The existing east curve has its own 0–30 m tyre and trunk test in
    // cuiyi-east.test.mjs. Start at its straight landing with 8 m overlap.
    const start=r.i===576?22:0;
    let last=start?.09:.15;
    for(let d=start;d<r.len;d+=.1){
      const [a,b,u,v]=W.at(r,d),x=a-dir*v*.65,z=b+dir*u*.65;
      assert.ok(W.inside(estate,x,z));
      const opening=cuiyiWalkLift(x,z)||cuiyiEastLift(x,z),lift=opening||roadLift(roadH,x,z,W.roadY);
      if(opening)assert.ok(shut(x,z,W.roads[x<0?8:580],-.05));
      assert.ok(lift>.085&&Math.abs(lift-last)<.021,[d,x,z,last,lift].join());
      last=lift;
      for(const [X,Z] of plants)if(Math.abs(X/10-x)<1)assert.ok((X/10-x)**2+(Z/10-z)**2>1,[r.i,d,x,z,X,Z].join());
      for(const tree of crowns)assert.ok(Math.hypot(tree.x-x,tree.z-z)>1);
      for(const [X,Z,w,h] of s.posts)assert.ok(Math.abs(X-x)>w/2+.54||Math.abs(Z-z)>h/2+.54);
      assert.ok(Math.abs(x-bike.x)>1.26||Math.abs(z-bike.z)>.85);
    }
  }
});

test('579 paving heights reach both side paths and stop at the Twelfth Street fence',()=>{
  const s=site();
  cuiyiWalk(s,true);
  const apron=s.mesh.plain,h=.098;
  for(const [x,a,b,w] of [[-112.28,-287,-272,.83],[88.26,-285.4,-281.2,1.12]]){
    let tiles=0;
    for(let i=0;i<apron.nv;i++){
      const [u,y,z]=apron.P.subarray(3*i,3*i+3);
      // The east edge of the western spur also carries the landing.
      if(Math.abs(u-x+w/2)>.0001||z<a-2||z>b+.005||y<W.ground(u,z))continue;
      assert.ok(z>=a-.0001);
      assert.ok(Math.abs(y-W.ground(u,z)-h)<.0001);
      tiles++;
    }
    assert.ok(tiles>=24);
    for(let z=a+.001;z<b;z+=.07){
      for(const t of [-.41,0,.41]){
        const u=x+w*t;
        assert.equal(cuiyiWalkLift(u,z),h);
        for(const [X,Z,d,l] of s.posts)assert.ok(Math.abs(u-X)>d/2+.29||Math.abs(z-Z)>l/2+.29);
      }
    }
    assert.equal(cuiyiWalkLift(x,a-.01),0);
  }
  for(const [x,z,w] of [[-109.8,-283.47,2.68],[-108.88,-278.08,1.74]]){
    assert.ok(s.posts.some(([u,v,a,b])=>u===x&&v===z&&a===.2&&b===w+.2));
    assert.equal(cuiyiWalkLift(x,-280.54),.101);
    assert.equal(cuiyiWalkLift(x,z),0);
  }
});

test('east and west traffic posts alternate sides with the photographed signs on 十二街 and 十三街',()=>{
  for(const i of [595,596]){
    const profile=cuiyiSouthProfile(i),road=W.roads[i],s=site();
    assert.ok(profile.fitted(road));
    assert.equal(signSites([road],roadH).length,0);
    assert.equal(signSites([{...road,p:road.p.with(4,[-107,-310])}],roadH).length,2);
    courtSigns(s,profile);
    assert.equal(s.posts.length,2);
    for(const [x,z] of s.posts){
      assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.52);
      assert.ok(Math.sign(z-profile.axis(x))===-Math.sign(x));
    }
    const dir=i===595?1:-1;
    assert.equal(s.signs.length,2);
    const [arrow,limit]=s.signs;
    assert.ok(arrow[2]>limit[2]+.7);
    for(const [,x,,z,a] of s.signs)assert.ok(Math.sign(x)===dir&&Math.sin(a)===dir&&W.inside(estate,x,z));
    const bars=s.boxes.filter(q=>q[7]==='#fffaf1');
    assert.equal(bars.length,1);
    assert.equal(Math.sin(bars[0][8]),-dir);
    const words=[];
    limit[7].draw(new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})}),128,128);
    assert.deepEqual(words,['20']);
  }
});

test('Fifth, Seventh, Ninth and Eleventh have ironwork number plates and east-facing no-entry discs',()=>{
  for(const [id,n] of [[587,'5'],[589,'7'],[592,'9'],[594,'11']]){
    const road=W.roads[id],f=nineProfile(id),s=site();
    assert.ok(f.fitted(road));
    const sites=signSites([road],roadH);
    assert.equal(sites.length,1);
    assert.equal(sites[0].meadows,true);
    assert.equal(signSites([{...road,p:road.p.with(3,[0,-205])}],roadH).length,2);
    courtSigns(s,f);
    assert.equal(s.posts.length,3);
    assert.equal(s.signs.length,3);
    const [[X,Z],[west,wz],[east,ez]]=s.posts;
    assert.deepEqual([X,Z],[sites[0].x,sites[0].z]);
    assert.ok(X>90&&Z>f.axis(X)&&west< -110&&wz>f.axis(west)&&east>90&&ez<f.axis(east));
    for(const [x,z] of s.posts)assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.52);
    const [number,arrow,limit]=s.signs;
    assert.ok(Math.sin(number[4])>.9&&Math.sin(arrow[4])===-1&&arrow[2]>limit[2]+.7);
    const bars=s.boxes.filter(q=>q[7]==='#fffaf1');
    assert.equal(bars.length,1);
    assert.equal(Math.sin(bars[0][8]),1);
    const words=[],colors=[];
    const g=new Proxy({fillText:t=>words.push(t),fillRect(){colors.push(this.fillStyle)}},
      {get:(o,k)=>o[k]??(()=>{})});
    number[7].draw(g,240,160);
    assert.deepEqual(colors,['#185247','#185247']);
    limit[7].draw(g,128,128);
    assert.deepEqual(words,['绿怡',n,'MEADOWS','STREET','街','20']);
  }
});

for(const [id,n,x] of [[586,'3',81.21],[590,'8',80.88],[591,'6',80.34]])
test('the west exit of '+n+' faces the avenue, the east arrow precedes the striped hump',()=>{
  const road=W.roads[id],f=nineProfile(id),s=site();
  assert.ok(f.fitted(road));
  const sites=signSites([road],roadH);
  assert.equal(sites.length,1);
  assert.ok(sites[0].x< -118&&sites[0].meadows);
  courtSigns(s,f);
  assert.equal(s.posts.length,3);
  assert.deepEqual(s.posts[0].slice(0,2),[sites[0].x,sites[0].z]);
  for(const [x,z] of s.posts)assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.52);
  const [bar]=s.boxes.filter(q=>q[7]==='#fffaf1');
  assert.ok(bar[1]< -110&&Math.sin(bar[8])===-1);
  assert.equal(s.signs.length,3);
  const [number,...east]=s.signs,words=[];
  number[7].draw(new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})}),240,160);
  assert.deepEqual(words,['绿怡',n,'MEADOWS','STREET','街']);
  assert.ok(Math.sin(number[4])<-.9);
  for(const [,x,,z,a] of east)assert.ok(x>90&&z<f.axis(x)&&Math.sin(a)===1);
  const strips=luyiTables(W.roads,[]),lift=humpField(strips);
  const strip=strips.find(t=>t.r===road);
  assert.equal(strip.count,18);
  assert.ok(strip.diagonal&&Math.abs(strip.x-x)<.01&&strip.d+1.5<road.L[5]);
  for(const dir of [-1,1]){
    assert.equal(lift(...strip.point(0,dir*1.59)),.05);
    assert.equal(lift(...strip.point(0,dir*1.61)),0);
  }
});

test('Second Street has two green 2 signs and a striped hump on the west approach',()=>{
  const road=W.roads[588],f=nineProfile(588),s=site();
  assert.ok(f.fitted(road));
  const sites=signSites([road],roadH);
  assert.equal(sites.length,2);
  assert.ok(sites.every(t=>t.meadows));
  courtSigns(s,f);
  assert.equal(s.posts.length,4);
  assert.deepEqual(s.posts.slice(0,2).map(q=>q.slice(0,2)),sites.map(t=>[t.x,t.z]));
  for(const [x,z] of s.posts)assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.52);
  assert.equal(s.signs.length,4);
  for(const plate of s.signs.slice(0,2)){
    const words=[];
    plate[7].draw(new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})}),240,160);
    assert.deepEqual(words,['绿怡','2','MEADOWS','STREET','街']);
    assert.equal(Math.sign(Math.sin(plate[4])),Math.sign(plate[1]));
  }
  for(const [,x,,z,a] of s.signs.slice(2))assert.ok(x< -110&&z>f.axis(x)&&Math.sin(a)===-1);
  const [bar]=s.boxes.filter(q=>q[7]==='#fffaf1');
  assert.ok(bar[1]>90&&Math.sin(bar[8])===1);
  const strip=luyiTables(W.roads,[]).find(t=>t.r===road);
  assert.ok(strip.diagonal&&strip.count===18&&Math.abs(strip.x+115.18)<.01);
  assert.ok(strip.d>road.L[2]+1.5&&strip.d<road.L[3]-1.5);
  const lift=humpField([strip]);
  for(const dir of [-1,1]){
    assert.equal(lift(...strip.point(0,dir*1.59)),.05);
    assert.equal(lift(...strip.point(0,dir*1.61)),0);
  }
});

test('the garden table stays beside the entrance, and the narrow bands stop before the bend on 十二街',()=>{
  const strips=luyiTables(W.roads,[]),lift=humpField(strips);
  const table=strips.find(s=>s.r.i===8&&s.d===377),band=strips.find(s=>s.r.i===595);
  assert.ok(table.table&&table.centred&&Math.abs(table.z-r.p[0][1])<2.7);
  assert.ok(band.diagonal&&!band.table&&band.count===18&&band.d+.175<band.r.L[8]);
  for(const s of [table,band])for(const v of [-s.half+.01,s.half-.01]){
    assert.ok(W.inside(estate,...s.point(0,v)));
    assert.equal(lift(...s.point(0,v)),.05);
    assert.equal(lift(...s.point(0,v+Math.sign(v)*.02)),0);
  }
});


test('the fork on 575 leaves the main walk clear and both sites retain real thresholds',()=>{
  const path=W.roads[575],west=W.roads[576],s=site();
  assert.equal(path.c,9);
  assert.ok(path.w===1.8&&path.len>188&&path.len<190&&!cruiseRoad(path));
  assert.deepEqual([path.p[0],path.p.at(-1)],W.pts(data.roads[575][5]));
  assert.ok(west.w===2&&west.len>233&&west.len<234);
  for(const id of [575,576]){
    const other={...data,roads:data.roads.with(id,data.roads[577])};
    assert.equal(cuiyiWalkSite(other),other);
  }
  cuiyiWalk(s,true);
  assert.ok(s.posts.some(([x,z])=>x===85&&z===-526.2));
  const crosses=zebraCrossings(W.roads);
  for(const [i,d] of [[8,144.5],[580,613.79]]){
    const q=W.roads[i],[x,z,u,v]=W.at(q,d);
    assert.ok(crosses.get(q).includes(d)&&W.inside(estate,x,z));
    const stale={...q,w:q.w+1};
    assert.ok(!zebraCrossings(W.roads.with(i,stale)).get(stale)?.includes(d));
    if(i===580)assert.ok(cuiyiWalkCut(x-5,z,i));
    else assert.ok(s.posts.some(([X,Z])=>Math.hypot(X-(x-v*6.55),Z-(z+u*6.55))<2));
  }
  for(const z of [-458.62,-100.25]){
    const rows=s.posts.filter(([x,Z])=>x< -121&&Math.abs(Z-z)<3);
    assert.equal(rows.length,z< -400?5:4);
    assert.ok(rows.every(([x,Z])=>W.roadGap(x,Z)>.42));
  }
  assert.ok(s.posts.some(([x,z,w,d,a])=>z===-87.52&&a>.5&&W.roadGap(x,z)>1.6));
});

test('the two stop bins face the road at opposite ends and leave the crossings clear',()=>{
  const s=site();
  luyiStops(s);
  const bins=s.posts.filter(([,,w,d])=>w===.45&&d===.45);
  assert.equal(bins.length,2);
  assert.ok(bins[0][1]< -460.29&&bins[1][1]> -96.63);
  for(const [x,z] of bins){
    assert.ok(W.roadGap(x,z)>.7);
    const base=s.boxes.find(([m,X,,Z])=>m==='metal'&&X===x&&Z===z);
    const lift=cuiyiWalkLift(x,z)||.26;
    assert.ok(Math.abs(base[2]+.08-W.ground(x,z)-lift)<.029);
  }
  assert.ok(s.posts.some(([x,z,w,d])=>x===-120.78&&z===-108.25&&d===2.1));
  assert.ok(W.D.items.some(([x,z,k])=>x===-1209&&z===-1057&&k===0));
  for(const [x,z,w,d] of s.posts){
    for(const Z of [-463.15,-103.1])assert.ok(Math.abs(z-Z)>d/2+1);
    if(z< -450)assert.ok(x+w/2< -122.44);
  }
  for(const [name,limit] of [['plain',-104.4],['hedge',-454.2]]){
    const b=s.mesh[name];
    assert.ok(b.nv>0&&b.nv<=180);
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      assert.ok(z<limit&&W.roadGap(x,z)>1);
      if(name==='hedge')assert.ok(x> -122.44&&z> -461.6);
    }
  }
});

test('the two clipped rows facing 580 leave wall visible below the leaves and stop before the walk',()=>{
  for(const compact of [true,false]){
    const s=site();
    cuiyiWalk(s,compact);
    for(const [x,a,b] of [[92.08,-394.21,-388.92],[91.84,-416.3,-410.7]]){
      const heights=(mesh,r)=>{
        const result=[];
        for(let j=0;j<mesh.nv;j++){
          const [u,y,v]=mesh.P.subarray(3*j,3*j+3);
          if(Math.abs(u-x)<r&&v>a+.01&&v<b-.01)result.push(y-W.ground(x,v));
        }
        return result;
      };
      const leaves=heights(s.mesh.hedge,.31),stems=heights(s.mesh.plain,.01);
      assert.ok(leaves.length&&Math.min(...leaves)>.6&&Math.max(...leaves)<.9);
      assert.ok(stems.length&&Math.min(...stems)<.1&&Math.max(...stems)>.65);
    }
  }
});

test('avenue passengers remain on shelter paving clear of benches, panels and garden crossings',()=>{
  const s=site();
  cuiyiWalk(s,true);
  const waiting=estateWalkers({cuiyiWalk:W.D.cuiyiWalk,cuiyiStop:W.D.cuiyiStop},c=>c);
  assert.ok(waiting.every(o=>o.path.day));
  assert.deepEqual(waiting.map(o=>o.path.area),['northStop','seventh','seventh','twelfth']);
  for(const {path:{x,z,area,speed}} of waiting){
    assert.equal(speed,0);
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>.6);
    for(const [X,Z,w,d] of s.posts)
      assert.ok(Math.abs(X-x)>w/2+.25||Math.abs(Z-z)>d/2+.25,area);
    for(const u of [-.15,.15])for(const v of [-.15,.15]){
      const lift=cuiyiWalkLift(x+u,z+v,true)||roadLift(roadH,x+u,z+v,W.roadY);
      assert.equal(lift,area==='seventh'?.26:.274);
    }
  }
  for(let z=-460;z<=-455;z+=.1)assert.equal(cuiyiWalkLift(-124,z),.274);
});

test('both rear shelter passages stay on paving at the outer edge of 祈福大道',async()=>{
  const {northAvenueWalk}=await import('../north-avenue-walk.js');
  const s=site();
  luyiStops(s);
  const r=W.roads[8],mesh=s.mesh.pave;
  for(const station of [141,500]){
    let last;
    for(let d=station-5;d<=station+5;d+=.025){
      const [x,z,u,v]=W.at(r,d),w=northAvenueWalk(8,d).offset;
      const X=x-v*w,Z=z+u*w;
      const h=cuiyiWalkLift(X,Z)||roadLift(roadH,X,Z,W.roadY);
      assert.ok(h>=.104&&h<=.274,[X,Z,h].join());
      if(last)assert.ok(Math.abs(h-last)<.015,[X,Z,h,last].join());
      last=h;
    }
  }
  for(let j=0;j<mesh.nv;j++){
    const [x,y,z]=mesh.P.subarray(3*j,3*j+3);
    const h=y-W.ground(x,z);
    assert.ok(Math.abs(h-.265)<.001||Math.abs(h+.02)<.001);
    assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>1);
  }
});

test('the four end sheets meet the uprights and each post reaches the rolled roof',()=>{
  const s=site();
  luyiStops(s);
  const {P,N,nv}=s.mesh.white;
  for(const [x,z] of [[-123.69,-458.62],[-122.34,-100.25]])for(const d of [-1,1]){
    const Z=z+d*1.67,y=W.ground(x,z)+.278;
    let area=0,panels=0;
    for(let j=0;j<nv;j+=4){
      if(Math.abs(P[3*j+2]-Z)>.001||!N[4*j+2])continue;
      const w=P[3*j+3]-P[3*j],h=P[3*j+7]-P[3*j+1];
      assert.ok(w>0&&h>0&&P[3*j]>=x-.571&&P[3*j+3]<=x+.571);
      area+=w*h;
      panels++;
    }
    assert.ok(Math.abs(area-1.14*(2.27-1.18))<.001);
    assert.ok(panels>5&&panels*2<48);
    for(const side of [-1,1]){
      const post=s.boxes.find(([,u,,v,r])=>u===x+.605*side&&v===Z&&r===.04);
      const roof=y+2.38+.24*(1-.605**2);
      assert.ok(post[2]+post[5]>=roof-.034&&post[2]+post[5]<roof);
    }
  }
});

test('the Sixth Street door opens into the garden with a solid frame and a clear upper pane',()=>{
  const s=site();
  luyiStops(s);
  const door=s.posts.find(([,,w,d])=>w===.83&&d===.049);
  const [x,z,w,d,yaw]=door;
  const leaf=s.boxes.filter(([m,,,,,,depth,,a])=>m==='white'&&a===yaw&&depth===d);
  assert.equal(leaf.length,4);
  const y=W.ground(-121.2,-87.52)+.08;
  assert.ok(leaf.filter(([,,,,width])=>width===w).every(([,,Y,,,h])=>Y+h<=y+1.021||Y>=y+2));
  for(const u of [-w/2,w/2]){
    const X=x+u*Math.cos(yaw),Z=z-u*Math.sin(yaw);
    assert.ok(X>-121&&Z>-87.52&&W.roadGap(X,Z)>2);
    assert.ok(W.inside(estate,X,Z));
  }
});

test('the west pavilion trim turns all four corners above the open walk to the seat',()=>{
  const s=site(),x=-98.9,z=-336.07,y=W.ground(x,z);
  cuiyiWalk(s,false);
  const near=(u,v)=>Math.abs(u-x)<2.5&&Math.abs(v-z)<2.5;
  const around=mesh=>{
    const quads=[];
    for(let i=0;i<mesh.nv*3;i+=12){
      const p=mesh.P;
      if(near(p[i],p[i+2])&&p[i+1]>y+2.6)
        quads.push([0,3,6,9].map(k=>Array.from(p.subarray(i+k,i+k+3))));
    }
    return quads;
  };
  const trim=around(s.mesh.plain),tiles=around(s.mesh.tile);
  assert.equal(trim.length,8);
  for(let i=0;i<8;i++){
    const [a,b,c]=trim[i];
    assert.deepEqual(b,trim[(i+2)%8][0]);
    if(i%2===0)assert.deepEqual(c,trim[i+1][1]);
    assert.ok(a[1]>=y+2.71&&c[1]<y+2.89);
  }
  const boxes=s.boxes.filter(([,u,,v])=>near(u,v));
  assert.ok(boxes.length*12+(trim.length+tiles.length)*2<=468);
  for(let v=-339.9;v<=-335.6;v+=.1){
    for(const [u,V,w,d] of s.posts)
      assert.ok(Math.abs(x-u)>w/2+.46||Math.abs(v-V)>d/2+.46);
  }
});

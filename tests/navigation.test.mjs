import {gateLoop} from '../academy-entrance-plan.js';
import {westernLane} from '../kangyi-ends.js';
import {courtPath} from '../diewu-court.js';
// Road-network regressions run directly against the same data and landing
// selection as the game. No renderer, network access or external packages.
import test from 'node:test';
import {bridgeWalk} from '../haiqing-bridge-plan.js';
import {eastLane} from '../haiqing-lane-plan.js';
import {sixthBends} from '../qingyi-east.js';
import {sixthLine} from '../haiqing-sixth-plan.js';
import {channelWalk} from '../haiqing-channel-plan.js';
import {circleWalk} from '../haiqing-circle-plan.js';
import {bendLine} from '../haiqing-bend-plan.js';
import {twinLine} from '../haiqing-twin-plan.js';
import {orchardLine} from '../haiqing-orchard-plan.js';
import {upperLine} from '../haiqing-upper-plan.js';
import {gardenWalk} from '../haiqing-walk.js';
import {gardens} from '../cuiyi-walk.js';
import {west576} from '../cuiyi-east.js';
import {roadFollower} from '../follower.js';
import {key,buildGraph,distances} from '../tools/route_graph.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {junctions} from '../data/junctions.js';
import * as W from '../world.js';
import {laneWidth} from '../kornville-lane.js';
import {cruiseRoad,rideable,mapPlaces,roadIndex,seg,withinRoadDistance} from '../navigation.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();

test('junctions preserve the original node order and endpoints before the garden fit',()=>{
  for(const [i,[before,after]] of junctions){
    assert.deepEqual(data.roads[i][5],before, 'Stale junction data for road '+i);
    const path=W.pts(after);
    assert.deepEqual(after.slice(0,2),before.slice(0,2));
    assert.deepEqual(after.slice(-2),before.slice(-2));
    let j=0;
    for(const [k,[x,z]] of path.entries()){
      if(i===632&&k===2){
        assert.deepEqual([x,z],[239.8,-305.5]);
        assert.deepEqual(W.roads[i].p.at(-1),[227.2,-305.4]);
      }else if(i===695){
        // 福华三街 ends at 福荫路, short of the school wall.
        if(k)assert.deepEqual(W.roads[i].p[k-1],[x,z]);
      }else if(k)assert(W.roads[i].L[k]>W.roads[i].L[k-1]);
      if(x===before[j]/10 && z===before[j+1]/10)j+=2;
    }
    assert.equal(j,before.length);
  }
  for(const name of ['绿怡南路','学院路']){
    assert(W.roads.some(r=>r.n===name && r.p.some(([x,z])=>x===238.9 && z===89.1)));
  }
});

test('fifteen shared garden junctions and the avenue approach match the fitted network',()=>{
  const moved=new Map([
    ['137.9,-575',[137.9,-581.3]],['220.4,-575.3',[220.4,-581.6]],
    ['138.1,-515.2',[138.1,-520.4]],['220.6,-515.5',[221.22,-520.7]],
    // Both mouths of the drop-off loop at the main school gate.
    ['239.5,-180.4',[239.5,-175.3]],['239.4,-128.1',[239.4,-130.7]],
    // The lane behind the wire of 学院路, beside that wire.
    ['222.7,43.6',[226.4,43.6]],['222.6,15.5',[226.47,15.5]],['222.5,-12.5',[226.53,-12.5]],
  ['222.4,-40.6',[226.6,-40.6]],['222.3,-68.6',[226.66,-68.6]],['222.2,-96.7',[226.73,-96.7]],
  ['222.1,-124.7',[226.79,-124.7]],['221.9,-169.9',[226.88,-169.9]],['221.7,-215.1',[226.98,-215.1]],
  ['221.6,-260.2',[227.09,-260.2]],['221.4,-305.4',[227.2,-305.4]],['221.2,-350.6',[227.3,-350.6]],
  ['221.1,-395.8',[227.4,-395.8]],
    ...[[97.6,20.2],[97.7,-12.7],[97.8,-46.9],[97.9,-80.3],[98.1,-113.2],[98.2,-144.7],
      [98.3,-179.7],[98.4,-212.6],[98.6,-243.5]].map(([x,z])=>[[x,z].join(),[z===-243.5?100:100.5,z]]),
    ['138.3,-455.3',[138.3,-460.1]],['220.9,-455.6',[227.53,-460.4]]
  ]);
  const uses=new Map();
  for(const [i,r] of W.roads.entries()){
    // Kornville's internal drives follow the original export in the scene.
    const record=i<data.roads.length?data.roads[i]:W.D.roads[i];
    const raw=W.pts(junctions.get(i)?.[1]??record[5]);
    const expected=raw.map(p=>{
      const key=p.join(',');
      if(!moved.has(key))return p;
      uses.set(key,(uses.get(key)??0)+1);
      return moved.get(key);
    });
    // Keep the school-side junction and ring end of 五街. Only
    // the formerly straight section between them changes.
    if(i===12)expected.splice(2,0,[-1199,106.62],[-1223,109.18],[-1231,109.36],
      [-1256,105.8],[-1278,104.15],[-1284,104.31],[-1302,106.28],[-1308.5,104.87]);
    // 十三街 ends behind the continuous fence beside 学院路.
    if(i===632)assert.deepEqual(expected.pop(),[239.8,-305.5]);
    // 福华三街 ends at 福荫路 instead of under the school wall.
    if(i===695)assert.deepEqual(expected.shift(),[406.7,-492.5]);
    // The approach leaves the old chord at the start of the angled
    // parking and meets the adjacent node on the same roundabout.
    if(i===67)expected.splice(6,0,[-315.8,-591.5]);
    if(i===647)expected.splice(3,0,[-451.9,849.8]);
    // A through street gains a vertex where the side arm meets it.
    const school=[278.014859437751,-152.3],fountain=[-300.6914691943128,478.9];
    if(i===409)expected.splice(0,Infinity,...gateLoop.slice(0,4),school,...gateLoop.slice(4));
    // 鸿福路 as measured against the street view. See hongfu-plan.js.
    if(i===569)expected.splice(1,Infinity,[-97,-594.3],[99.9,-594],[181,-593.5]);
    if(i===568)expected.splice(-2,2,[191.7,-599.3],[181,-593.5]);
    if(i===11)expected.splice(0,2,[181,-593.5],[191.7,-589.8]);
    if(i===570)expected.splice(-1,1,[191.7,-599.3]);
    if(i===267)expected.splice(1,0,[317,-598],[333,-600.4]);
    if(i===580)expected.splice(-1,1,[99.9,-594]);
    if(i===584)expected[1]=school;
    if(i===85)expected.splice(7,0,fountain);
    if(i===618)expected[1]=fountain;
    if(i===85)expected[0]=[-309.9,812-142.2*2.3/301.5];
    if(i===494)expected.splice(1,0,[-309.9,812-142.2*2.3/301.5]);
    if(i===6)expected.splice(4,0,[-456.3,90.2-20.6*.73/141.9],[-335,89.47],[-313.3,89.5],[-300,89.29]);
    if(i===7){
      expected.pop();
      expected.push([-153.8+6.5*38.4/284.2,-205],[-153.1,-200],[-154.4,-187],
        [-155.2,-176],[-155.4,-168],[-155.4,15],[-155.6,26],W.roads[119].p[2]);
    }
    // The 翠怡居 walk turns north around a planted bed as it reaches
    // 绿怡东路. The western beds curve back towards 祈福大道.
    // Guide the rider around the west side of the 青怡居 island.
    if(i===479)expected.splice(1,0,[-313.8,86.1],[-314.9,82.7],[-316.2,79.3],[-316.8,76.4],
      [-317,73.5],[-317,65],[-316.55,61.8],[-315.25,59.1],[-313.95,56.4],[-313.5,53.8]);
    if(i===580)expected.splice(11,0,[98.65,-253.5]);
    if(i===576)expected.splice(0,1,[99.4,-466.5],[93,-466.5],[91.2,-466.4],[89.4,-465.9],
      [87.8,-465.2],[86,-464.2],[84.2,-463.2],[82.3,-462.3],[80.3,-461.7],...west576.slice(1).reverse());
    // Preserve both junctions when following the walk between rear gardens.
    if(i===498)expected.splice(0,expected.length,...westernLane(raw));
    if(i===480)expected.splice(1,0,...courtPath);
    if(i===78)expected.splice(1,0,...sixthBends);
    if(i===460)expected.splice(1,0,...sixthLine.slice(1,-1));
    if(i===462)expected.splice(1,0,...eastLane.slice(1,-1));
    if(i===464)expected.splice(1,0,...bridgeWalk.slice(1,-1));
    if(i===463)expected.splice(1,0,...channelWalk.slice(1,-1));
    if(i===465)expected.splice(1,0,...circleWalk.slice(1,-1));
    if(i===472)expected.splice(1,0,...twinLine.slice(1,-1));
    if(i===470)expected.splice(1,1,...bendLine.slice(1,-1));
    if(i===471)expected.splice(1,0,...orchardLine.slice(1,-1));
    if(i===473)expected.splice(1,0,...upperLine.slice(1,-1));
    if(i===467)expected.splice(1,0,...gardenWalk.slice(1,-1));
    if(gardens[i])expected.splice(1,0,...gardens[i].slice(1,-1));
    // The centre of 绿怡一街 runs between the four-storey rows.
    if(i===585)expected.splice(1,0,[-97.5,57.7],[-93.8,56.7],[-83.6,51.4],[-80,50],[-76,49.4],
      [-71.1,49.2],[-41.3,49],[49,48.9],[93.9,48.6]);
    if(i===586)expected.splice(1,0,[-124,-13.5],[-121,-14.1],[-110,-18.3],[-106,-19],
      [83.3,-19.3],[87.8,-19],[91.7,-17.1],[95.4,-13.6]);
    if(i===587)expected.splice(1,0,[-124,-47.7],[-121,-47.8],[-113,-48.5],[-108,-48.7],
      [83,-49.5],[87,-49.4],[94,-48.1],[96.5,-47.1]);
    if(i===588)expected.splice(1,0,[-123,19.4],[-120,18.9],[-109,14.7],[-105,14.3],
      [83.3,14.2],[87.8,14.5],[91.7,16.3],[95.4,19.4]);
    if(i===589)expected.splice(1,0,[-124,-114],[-121,-114.4],[-113,-116.8],[-108,-117.3],
      [83,-117.8],[87,-117.4],[94,-114.3],[96.5,-113.4]);
    if(i===590)expected.splice(1,0,[-124,-145.5],[-121,-145.9],[-113,-149.2],[-108,-149.8],
      [83,-150.7],[87,-150.3],[94,-146],[96.5,-145]);
    if(i===591)expected.splice(1,0,[-124,-81.1],[-121,-81.5],[-113,-84.1],[-108,-84.5],
      [82,-85.3],[86.6,-85],[93.5,-81.5],[95.6,-80.6]);
    if(i===592)expected.splice(1,0,[-124,-180.5],[-121,-180.9],[-113,-182.9],[-108,-183.2],
      [83,-184.2],[87,-183.9],[94,-180.8],[96.5,-179.9]);
    if(i===635)expected.splice(-2,0,[227.6,-499],[221.6,-513]);
    if(i===593)expected.splice(1,0,[-124.7,-213.4],[-121,-214.1],[-114,-216],[-110,-216.4],
      [-40,-216.7],[43,-217.2],[82,-217.3],[86,-216.6],[93.4,-213.1],[96.2,-212.7]);
    if(i===594)expected.splice(1,0,[-124,-244.3],[-121,-244.9],[-110,-249.8],[-106,-250.6],
      [-104,-250.7],[80,-249.9],[84,-249.5],[91.6,-245.9],[96.1,-243.7]);
    // The south parking rows on Twelfth and Thirteenth turn in opposite directions.
    if(i===595)expected.splice(1,0,[-124,-307.3],[-119,-308.1],[-110.5,-311.6],[-107.3,-312.3],
      [-104.8,-312.5],[-14,-312.5],[-4,-311.4],[84,-311.4],[86.2,-311.2],[88.1,-310.6],
      [93.1,-308.1],[95.4,-307.1],[97.2,-306.5]);
    if(i===596)expected.splice(1,0,[-124,-369.1],[-119.4,-369.8],[-111.6,-373],[-108,-373.8],
      [-105.5,-374],[-14,-374],[-4,-373.1],[84,-373.1],[86.3,-372.8],[88.5,-372.1],
      [93,-369.9],[95.3,-368.9],[97.2,-368.3]);
    // The north parking strip leaves a narrow south garden at the east end.
    if(i===597)expected.splice(1,0,[-124.5,-430.6],[-116,-431.1],[-14,-431.1],[-4,-431.8],
      [88.2,-431.8],[90.3,-431.6],[92.9,-430.9],[95.8,-430],[97.4,-429.7]);
    // Leave space for the photographed angled bays on the south side.
    if(i===598)expected.splice(1,0,[-125,-493.6],[-121,-494.2],[-111,-497.6],[-107,-498.4],
      [-104.5,-498.6],[-36.3,-498.6],[-23.2,-498.2],[-11.9,-498.2],[-4.2,-497.4],[78.4,-497.4],
      [82.5,-497.1],[86.8,-496.2],[94.4,-493.2],[97.5,-492.6]);
    // The traffic line passes north of the photo row without moving
    // either end of 绿怡十七街.
    if(i===599)expected.splice(1,0,[-70.8,-555.3],[-68.7,-555.5],[-66.1,-556.1],
      [-64,-556.2],[-33.6,-556.1],[-29.4,-556.7],[-23.7,-558.1],[-20.8,-558.4],
      [-5,-558.4],[-1.3,-557.8],[2.9,-556.2],[4,-556.1],[5.2,-556.4],[9.9,-558],
      [11.8,-558.3],[69.6,-558.3],[72.3,-558],[82.8,-555.1],[84.8,-554.6]);
    if(i===474)expected.splice(-1,0,[-610,353-3.6*269.2/370.2],[-606,350.59],[-602,351.14],
      [-598,351.93],[-594,352.72],[-590,353.24],[-586,353.47],[-580,353.47],[-545,353.19],
      [-520,352.99],[-516,352.76],[-514,352.18],[-512,351.23]);
    // The northbound approach passes around the landing's corner post.
    if(i===713)expected.splice(4,2,[559.4,808.5],[571.2,796.8]);
    // The Funing Road apron begins at the last mapped point. Check
    // every original point and all four driveway samples independently.
    if(i===705)expected.push([1171,226],[1170.1,240.8],[1168.4,253.1],[1167.8,267.2]);
    assert.deepEqual(r.p,expected,'road '+i);
    assert.equal(r.L.length,expected.length);
    const length=expected.slice(1).reduce((sum,[x,z],j)=>
      sum+Math.hypot(x-expected[j][0],z-expected[j][1]),0);
    assert.equal(r.len,length);
  }
  for(const key of moved.keys())assert.equal(uses.get(key),2,key);
});

test('Qianse Garden uses the 千色园 place marker in the plaza',()=>{
  const [,,x,z]=data.pois.find(([n])=>n==='千色园');
  const gardens=mapPlaces(W.D,W.roads).filter(p=>p.zh==='千色园');
  assert.equal(gardens.length,1);
  assert.equal(gardens[0].en,'Qianse Garden');
  assert.deepEqual([gardens[0].x,gardens[0].z],[x,z]);
});

test('all destination pairs have a directed path under stored one-way flags',()=>{
  const {nearRoad,landing}=roadIndex(W.roads);
  const stops=mapPlaces(data,W.roads).map(({en,x,z})=>{
    const pose=landing(x,z);
    assert(pose,en+' has no landing');
    const snap=nearRoad(pose.x,pose.z,rideable);
    assert(cruiseRoad(snap.r),en+' needs a Cruise road');
    return {en,...snap};
  });
  assert.equal(stops.length,20);
  const graph=buildGraph(W.roads.filter(cruiseRoad),stops,true);
  for(const source of stops){
    const dist=distances(graph,source.en);
    for(const target of stops)assert(dist.has(target.en),source.en+' to '+target.en);
    if(source.en==='Main gate')assert(dist.get('Clifford School')<1000);
    if(source.en==='Clifford School')assert(Math.abs(dist.get('Clifford Lake')-709)<3);
  }
});

test('measure disconnected parts without assuming that every road must join',()=>{
  const roads=W.roads.filter(cruiseRoad);
  const graph=buildGraph(roads,[],false);
  const labels=new Map(),groups=new Map();
  for(const r of roads){
    const start=key(r.p[0]);
    if(!labels.has(start)){
      for(const node of distances(graph,start).keys())labels.set(node,start);
    }
    const group=labels.get(start);
    groups.set(group,(groups.get(group)??0)+1);
  }
  const sizes=[...groups.values()];
  console.log({roads:roads.length,groups:groups.size,isolated:sizes.filter(n=>n===1).length,
               largest:Math.max(...sizes)});
  assert(groups.size<=54);
  assert(Math.max(...sizes)>=748);
});

test('real places retain existing finds and use distance to a rideable segment',()=>{
  const original=data.roads.map((r,i)=>({...W.roads[i],p:W.pts(r[5])}));
  const {nearRoad}=roadIndex(original);
  const added=[];
  for(const [name,,x,z,kind] of data.pois){
    if(kind==='peak' || ['祈福大道正门','祈福湖','市广路站','祈福缤纷世界'].includes(name))continue;
    const near=withinRoadDistance(W.roads,x,z,85);
    if(nearRoad(x,z,rideable)) assert(near,'Lost '+name);
    else if(near) added.push(name);
  }
  assert.equal(added.length,14);
  assert(added.includes('祈福新村学校'));
  assert(added.includes('祈福水上世界'));
  assert.equal(withinRoadDistance([{c:5,p:[[0,0],[100,100]]}],0,100,70),false);
});

test('Cruise can enter each repaired loop in order, complete a lap and leave',()=>{
  const advance=roadFollower(W.roads);
  for(const [roadId,loopId] of [[403,113],[46,118],[458,455],[67,120]]){
    const road=W.roads[roadId], loop=W.roads[loopId];
    assert(loop.one);
    const enter=loop.p.findIndex(p=>key(p)===key(road.p[0]));
    const atStart=enter>=0, junction=atStart?enter:loop.p.findIndex(p=>key(p)===key(road.p.at(-1)));
    assert(junction>0 && junction<loop.p.length-1);
    const f={r:road,dir:atStart?-1:1,d:atStart ? .1 : road.len-.1};
    const step=(by,choice)=>assert(advance(f,by,cruiseRoad,()=>choice,true));
    step(.2,.99);
    assert.equal(f.r.i,loopId);
    assert.equal(f.dir,1);
    assert.equal(f.d,loop.L[junction]);
    step(loop.len-f.d+.01,.99);
    assert.equal(f.r.i,loopId);
    assert.equal(f.dir,1);
    assert.equal(f.d,0);
    // Skip earlier exits, then choose the restored junction.
    step(loop.L[junction]-.05,.99);
    step(.1,0);
    assert.equal(f.r.i,roadId);
    assert.equal(f.dir,atStart?1:-1);
  }
});

test('southbound traffic can enter the gate circle, without a reverse turn up the one-way road',()=>{
  const advance=roadFollower(W.roads), road=W.roads[327], ring=W.roads[120];
  assert(road.one && ring.one);
  const i=ring.p.findIndex(p=>key(p)===key(road.p.at(-1)));
  assert(i>0);
  const f={r:road,dir:1,d:road.len-.05};
  assert(advance(f,.1,cruiseRoad,()=>0,true));
  assert.equal(f.r,ring);
  assert.equal(f.dir,1);
  assert.equal(f.d,ring.L[i]);
  f.d-=.05;
  assert(advance(f,.1,cruiseRoad,()=>0,true));
  assert.equal(f.r,ring);
  assert.equal(f.dir,1);
});

test('nearest road preserves projected edge, station, tangent and first-hit ties',()=>{
  const {roadH,nearRoad}=roadIndex(W.roads);
  // Reference search deliberately computes every candidate, even at
  // intersections where a wider road beats the closest centre line.
  function check(x,z,ok){
    let best=null;
    for(const [a,b,r,k] of roadH.get(x,z)){
      if(ok&&!ok(r))continue;
      const [d,u,v,t]=seg(x,z,a,b),e=d-(r.widths?laneWidth(u):r.w)/2;
      if(!best||e<best.e)best={e,d,x:u,z:v,r,at:r.L[k-1]+t*(r.L[k]-r.L[k-1]),
        tx:b[0]-a[0],tz:b[1]-a[1]};
    }
    const found=nearRoad(x,z,ok);
    assert.equal(found?.r,best?.r);
    assert.deepEqual(found,best);
  }
  for(const r of W.roads){
    const [x,z]=r.p[0];
    check(x,z);
    check(x+1.75,z-2.25,cruiseRoad);
    if(r.widths)for(const [u,v] of r.p)check(u+.12,v+1.1);
  }
  check(5000,-5000);
  const a={i:0,w:4,p:[[0,0],[0,0],[5,0]],L:[0,0,5]},b={...a,i:1};
  const index=roadIndex([a,b]),calls=[];
  const hit=index.nearRoad(0,0,r=>{calls.push(r);return true});
  assert.equal(hit.r,a);
  assert.equal(hit.tx,0);
  assert.deepEqual(calls,[a,a,b,b]);
  assert.equal(index.nearRoad(0,0,r=>r!==a).r,b);
  assert.equal(index.nearRoad(0,0,()=>false),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenMini} from '../garden-mini.js';
import {inside,pts} from '../world.js';
import map from '../data/map.json' with {type:'json'};
import tops from '../data/compact.json' with {type:'json'};

let count=0;
class Path {
  parts=[];
  constructor(){count++}
  moveTo(...p){this.parts.push({points:[p]})}
  lineTo(...p){this.parts.at(-1).points.push(p)}
  closePath(){this.parts.at(-1).closed=true}
  arc(x,z,r){this.parts.push({points:[[x,z]],radius:r})}
}
const before=globalThis.Path2D;
test.before(()=>{globalThis.Path2D=Path});
test.after(()=>{if(before)globalThis.Path2D=before;else delete globalThis.Path2D});

function radar(paths){
  const draw=gardenMini({...map.D,aqu:true,bqu:true,cqu:true,banshan:true,yiyunCourt:true,mingdu:true,haiqingWalk:true},tops,true,paths);
  return (x,z)=>{
    const paths=[];
    draw({
      fill(p){for(const part of p.parts)paths.push([part,this.fillStyle,0,p])},
      stroke(p){for(const part of p.parts)paths.push([part,this.strokeStyle,this.lineWidth,p])}
    },x,z);
    return paths;
  };
}
test('every new walking line matches the street map centreline, including bends and dead ends',()=>{
  const show=radar();
  const walks=map.walks.filter(r=>r.villa||r.huoli||r.mingdu||r.yiyun||r.banshan||r.binfen);
  assert.equal(walks.length,34);
  for(const {p} of walks){
    const same=([path,ink,w])=>w>=4.2&&ink==='#dfc6a5'&&JSON.stringify(path.points)===JSON.stringify(p);
    const [path]=show(...p[0]).find(same);
    assert.ok(!path.closed);
    assert.equal(show(...p.at(-1)).find(same)[0],path);
  }
});
test('all 95 numbered tower roofs belong to the estate and keep their original shape',()=>{
  const show=radar(),estate=pts(map.D.estate[0]),seen=new Set();
  for(const t of tops)if(/^\d+[座栋]$/.test(t.name)){
    assert.ok(inside(estate,...t.p[0]));
    const [path]=show(...t.p[0]).find(([p,ink])=>ink==='#577366'&&p.points[0].join()===t.p[0].join());
    assert.ok(path.closed);
    assert.deepEqual(path.points,t.p);
    seen.add(path);
  }
  assert.equal(seen.size,95);
});
test('nearby park and lake paths are cached on first use across turns and return trips',()=>{
  const initial=count,show=radar();
  assert.deepEqual(show(0,2500),[]);
  assert.equal(count,initial);
  const park=show(114,-420);
  assert.equal(park.reduce((n,[p,,w])=>n+(w===4.2&&p.points.length>150?p.points.length:0),0),619);
  const cached=count;
  for(let i=0;i<50;i++)assert.equal(show(114+i/10,-420)[0][0],park[0][0]);
  assert.equal(count,cached);
  const lake=show(280,768);
  assert.equal(lake.reduce((n,[p])=>n+(p.points.length>60?p.points.length:0),0),263);
  assert.ok(lake.some(([p])=>p.radius===6.65));
  const loaded=count;
  show(114,-420);
  assert.equal(count,loaded);
  assert.ok(show(384,842).some(([p])=>p.closed&&p.points[0].join()==='376.35,798.7'));
});

test('Cuihu passages and the palm walk share their map traces with the rotating HUD',()=>{
  const paths=map.walks.filter(r=>r.garden),show=radar(paths);
  for(const {p} of paths){
    const hit=show(...p[0]).find(([line])=>JSON.stringify(line.points)===JSON.stringify(p));
    assert.ok(hit);
    assert.equal(hit[1],'#dfc6a5');
  }
  const basin=show(735,136).find(([line,ink])=>ink==='#4a8fa6'&&line.points.length===16);
  assert.ok(basin[0].closed&&inside(basin[0].points,735.33,135.57));
});

test('lake routes follow the full map around the basins and net, including both docks',()=>{
  const show=radar();
  const rounded=p=>p.map(pair=>pair.map(v=>Math.round(v*100)/100));
  const links=map.walks.filter(r=>r.shore);
  assert.equal(links.length,19);
  for(const {p,w} of links){
    const match=show(...p[0]).find(([line,,width])=>width>=3&&
      JSON.stringify(rounded(line.points))===JSON.stringify(p));
    assert.ok(match,p[0].join());
    assert.equal(match[1],w<1?'#bb9e7d':'#dfc6a5');
  }
  const north=show(351,392),pier=show(536,787);
  assert.ok(north.some(([p,ink])=>p.radius===8.92&&ink==='#4a8fa6'));
  assert.ok(pier.some(([p,ink])=>p.closed&&ink==='#4a8fa6'&&inside(p.points,575,808)));
  const court=show(353,842);
  const sand=court.findIndex(([p,ink])=>p.closed&&ink==='#aa8861'&&inside(p.points,353,842));
  assert.ok(sand>=0);
  for(const x of [329.71,346.1])
    assert.ok(court.findIndex(([p])=>p.points[0][0]===x&&p.points[0][1]===835.55)>sand);
});

test('nearby matching strokes share one cached path with separate subpaths',()=>{
  const lines=Array.from({length:32},(_,i)=>({w:2,p:[[100+i,1400],[100+i,1410]]}));
  const show=radar(lines),visible=show(110,1400);
  assert.deepEqual(visible.map(([part])=>part.points),lines.map(r=>r.p));
  assert.equal(new Set(visible.map(row=>row[3])).size,1);
  assert.equal(show(119,1410)[0][3],visible[0][3]);
  assert.equal(show(650,1400).length,0);
});

test('the rotating map follows the garden stair approaches and the round plaza',()=>{
  const show=radar();
  for(const {p} of map.walks.filter(r=>r.park&&r.p.length<100)){
    const paths=show(...p[0]);
    assert.ok(paths.some(([line,,width])=>width>=4.2&&
      JSON.stringify(line.points.map(q=>q.map(v=>Math.round(v*100)/100)))===JSON.stringify(p)),p[0].join());
  }
  const plaza=show(120,-256.8);
  const base=plaza.findIndex(([p,ink])=>ink==='#aa8861'&&inside(p.points,120,-256.8));
  const loop=plaza.findIndex(([p,,w])=>w>0&&p.points.length===25&&inside(p.points,120,-256.8));
  assert.ok(base>=0&&loop>base);
});

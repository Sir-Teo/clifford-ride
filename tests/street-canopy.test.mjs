import test from 'node:test';
import assert from 'node:assert/strict';
import {wallGap,wallGaps,crownShape,poseCrown,squeezed,growStreetCrowns} from '../street-canopy.js';
import {streetTree,figTree,outlines,figOutline} from '../street-trees.js';
import {rng} from '../world.js';
import {plantRows,figSpots,bedSpots,fuyinSecond,fenceSpots,greatFig,banyan} from '../street-rows.js';
import {schoolBeds,besideBays} from '../academy-front.js';
import {driveClearance} from '../drive-clearance.js';

const road=[[0,-50],[0,50],{c:7,w:6,n:'福荫路'}],path=[[20,-50],[20,50],{c:9,w:2}];
const row=(...a)=>{const m=new Float32Array(a.length*16),c=new Float32Array(a.length*3).fill(1);
  a.forEach((t,i)=>{
    const s=Math.sin(i),k=Math.cos(i),o=i*16;
    m[o]=m[o+10]=k*t.s;m[o+2]=-s*t.s;m[o+8]=s*t.s;
    m[o+5]=t.s*(t.stretch??t.growth??1);m[o+12]=t.x;m[o+14]=t.z;m[o+15]=1;
  });return {a,m,c}};
const house=[[6,-5],[12,-5],[12,5],[6,5]];
// Reach of a posed crown in one direction at its middle height.
const reach=(m,i,x,z)=>Math.hypot(m[i*16]*x+m[i*16+2]*z,m[i*16+8]*x+m[i*16+10]*z)*3.9;

test('roadside trees reach the size in the street views and lean clear of the walls',()=>{
  const o=row({x:4,z:20,s:1},{x:4,z:0,s:1},{x:40,z:0,s:1},{x:20,z:0,s:1},{x:4,z:10,s:1,crown:2},
    {x:4,z:2,s:.6,crown:0,growth:2.4});
  const before=o.m.slice();
  assert.equal(growStreetCrowns(o,()=>[road,path],()=>[house]),3);
  for(const i of [0,1,5]){
    const m=o.m,tall=m[i*16+5];
    assert.ok(tall*8.4>8.5&&tall*8.4<11.1);
    // The foot stays on its surveyed spot and the lean is towards the road.
    assert.deepEqual([...m.slice(i*16+12,i*16+15)],[...before.slice(i*16+12,i*16+15)]);
    const shift=m[i*16+4]*5.7;
    assert.ok(shift<0&&Math.abs(m[i*16+6])<1e-6&&-m[i*16+4]/tall<.301);
    if(i)assert.ok(reach(m,i,1,0)+shift<=2+.31,'the crown stays off the gable');
    assert.ok(reach(m,i,0,1)>3.3,'the crown keeps its width along the road');
    assert.ok(reach(m,i,1,0)-shift>4,'the crown reaches over the lane');
  }
  for(const i of [2,3,4])assert.deepEqual(o.m.slice(i*16,i*16+16),before.slice(i*16,i*16+16));
  assert.equal(o.a[2].kind,undefined);
  assert.ok(o.a[0].kind===0||o.a[0].kind===1);
  assert.equal(o.a[5].kind,undefined);
  assert.ok(o.c[0]<1&&o.c[6]===1);
});

test('gaps to a wall are measured behind the tree and beside it',()=>{
  assert.equal(wallGap(4,0,[house]),2);
  assert.equal(wallGap(-40,0,[house]),9);
  assert.deepEqual(wallGaps(4,0,[house],[-1,0]),{near:2,back:2,side:9});
  const corner=wallGaps(9,-8,[house],[-1,0]);
  assert.ok(corner.side===3&&Math.abs(corner.back-Math.hypot(3,3))<1e-9);
  assert.equal(crownShape({x:0,z:0,s:1,azimuth:0},1,9),null);
  assert.equal(crownShape({x:0,z:0,s:1},7,9),null);
  assert.ok(squeezed({s:.6,growth:2})&&!squeezed({s:.6,growth:2,island:true})&&!squeezed({s:1.2,growth:2}));
});

test('scaling about the road keeps any turn of the tree and only shears its height',()=>{
  const o=row({x:0,z:0,s:1},{x:0,z:0,s:1}),n=[.6,-.8];
  poseCrown(o.m,1,{across:1.2,along:1.5,tall:1.3,lean:.2},n);
  const j=16,[a,c,d,f]=[o.m[j],o.m[j+2],o.m[j+8],o.m[j+10]];
  assert.ok(Math.abs(Math.hypot(a*n[0]+c*n[1],d*n[0]+f*n[1])-1.2)<1e-5);
  assert.ok(Math.abs(Math.hypot(a*n[1]-c*n[0],d*n[1]-f*n[0])-1.5)<1e-5);
  assert.ok(Math.abs(o.m[j+4]-1.3*.2*n[0])<1e-6&&Math.abs(o.m[j+6]-1.3*.2*n[1])<1e-6);
});

test('the crown surrounds its forks with an uneven skirt',()=>{
  for(const [seed,kind] of [[17,0],[38,0],[29,1],[58,1]]){
    const {tips}=streetTree(seed,kind,rng),[foot,top,radius]=outlines[kind];
    // The skirt is uneven and lacks a cluster or two, never a third of it at once.
    const low=tips.filter(p=>p.y<foot+1.9);
    const bearings=low.map(p=>Math.atan2(p.z,p.x)).sort((a,b)=>a-b);
    const gaps=bearings.map((a,i)=>(bearings[i+1]??bearings[0]+2*Math.PI)-a).sort((a,b)=>b-a);
    assert.ok(gaps[0]<1.8,'no side of the skirt is bare');
    assert.ok(Math.min(...tips.map(p=>p.y))>=foot-1e-6&&Math.max(...tips.map(p=>p.y))>top-.3);
    assert.ok(tips.every(p=>Math.hypot(p.x,p.z)<radius*1.4));
  }
});

test('the fig spreads wider than it is high on low level limbs',()=>{
  const {tips,paths}=figTree(23,rng),[foot,top,radius]=figOutline;
  assert.deepEqual(figTree(23,rng),figTree(23,rng));
  const limbs=paths.filter(p=>p.level===1);
  assert.equal(limbs.length,5);
  for(const {points} of limbs){
    const a=points[0],b=points.at(-1),rise=Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z));
    assert.ok(a.y>1.4&&a.y<3.1&&rise>.3&&rise<.95,'limbs leave low and at 20 to 55 degrees');
  }
  assert.ok(Math.min(...tips.map(p=>p.y))>=foot-1e-6&&Math.max(...tips.map(p=>p.y))>top-.3);
  const reach=Math.max(...tips.map(p=>Math.hypot(p.x,p.z)));
  assert.ok(reach>radius&&reach<radius*1.5);
});

test('the school row of 学院路 stands on the surveyed islands with a mango row at the fence',()=>{
  const roads=[{n:'学院路'}],tree=(z,i)=>({k:0,x:247.6,z,s:.8+.01*(i%40)});
  const items=Array.from({length:64},(_,i)=>tree(-395.7+i*7.3,i)).concat([tree(-574.1,0),tree(-568.1,1),{k:3,x:247.5,z:-200}]);
  const n=items.length;
  plantRows(items,roads);
  assert.equal(items.length,n+fuyinSecond.length,'no tree is dropped');
  const added=items.splice(n);
  assert.ok(added.every(t=>t.x>402.8&&t.x<404.4&&t.stretch&&t.azimuth!==undefined&&t.c),'added trees draw nothing at random');
  const figs=items.filter(t=>t.crown===4||t.crown===5);
  assert.equal(figs.length,bedSpots().length+1);
  assert.ok(bedSpots().length>figSpots.length-4,'almost every fig finds its bed');
  for(const t of figs)if(besideBays(t.z))assert.ok(schoolBeds().some(([a,b])=>t.z>a&&t.z<b),'no fig stands in a parking bay');
  for(const t of figs)if(t.z>-400)for(const [a,b] of [[-378,-358],[-309,-295],[-178,-119],[-50,-38]])
    assert.ok(t.z<a||t.z>b,'gates and the pergola stay open');
  assert.ok(items.filter(t=>t.crown===1).every(t=>t.x>253.9&&t.x<254.2));
  const great=figs.filter(t=>t.crown===5);
  assert.deepEqual(great.map(t=>[t.x,t.z]).sort((a,b)=>a[1]-b[1]),[[banyan.x,banyan.z],[greatFig.x,great.find(t=>t.z>-400).z]]);
  assert.ok(fenceSpots(24).length===24&&fenceSpots(4).length===4);
  const bare=[{k:0,x:0,z:0,s:1}];
  plantRows(bare,[{n:'福荫路'}]);
  assert.deepEqual(bare,[{k:0,x:0,z:0,s:1}]);
});

test('the rows beside the school close over and the skirts hang low',()=>{
  const row=(name,x,at,w)=>[[x+at,-500],[x+at,50],{c:5,w,n:name}];
  const make=(ts,road)=>{const o=rowOf(ts);growStreetCrowns(o,()=>[road],()=>[]);return o.m};
  const rowOf=ts=>{const m=new Float32Array(ts.length*16),c=new Float32Array(ts.length*3).fill(1);
    ts.forEach((t,i)=>{m[i*16]=m[i*16+10]=t.s;m[i*16+5]=t.s;m[i*16+15]=1});return {a:ts,m,c}};
  const figs=make([{x:248,z:-90,s:.9,crown:4},{x:248,z:-80,s:1.1,crown:4}],row('学院路',248,-8.5,11));
  assert.ok((figs[10]+figs[26])*6.5>11.5,'neighbours ten metres apart meet');
  assert.ok(figs[5]*10.9>11.3&&figs[5]*10.9<13.3);
  // The bus yard shows over and between its younger trees.
  const yard=make([{x:248,z:-250,s:.9,crown:4},{x:254,z:-245,s:1,crown:1}],row('学院路',248,-8.5,11));
  assert.ok(yard[10]*6.5<4&&yard[5]*10.9<9.5&&yard[21]*8.4<9);
  const west=make([{x:231,z:-250,s:1,azimuth:1},{x:231,z:-245,s:.7,growth:1.2}],row('学院路',231,9,11));
  for(const i of [0,1]){
    assert.ok(west[16*i+10]*3.9>3.9&&west[16*i+5]*8.4>10.2);
    assert.ok(west[16*i+13]<-.5,'a surveyed size does not exempt the row');
  }
  const gate=make([{x:404,z:-250,s:.7}],row('福荫路',404,12,8.5));
  assert.ok(gate[10]*3.9>3.7&&gate[13]<-.4,'the second row grows as well');
});

test('a great trunk stops walkers and cars at its own width',()=>{
  const tree={k:0,x:0,z:0,trunk:1.2},none={get:()=>[]};
  const {clear}=driveClearance(none,{get:()=>[tree]});
  assert.ok(!clear(1.9,0,1,0)&&clear(2.3,0,1,1)&&clear(2.31,0,1,1));
});

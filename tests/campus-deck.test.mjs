import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {campusStops} from '../campus-grounds.js';
import {createDeck} from '../campus-deck.js';
import {makeSchoolSports,schoolSportsPlan} from '../school-sports.js';
import {deckPassage,schoolDeckHeight,schoolGarage,fieldGate} from '../school-garage.js';
import {academyLift} from '../academy-site.js';
import {followCamera} from '../third-person.js';
import {bendGardens} from '../school-bend.js';
import {standLook} from '../school-track-stand.js';

W.setData(data);
W.prepRoads();
const deck=createDeck(W),level=schoolDeckHeight(W.ground);
const raised=campusStops.filter(t=>deck.contains(t.x,t.z));

test('only the fifteen raised starts use the athletics deck and have full camera travel',()=>{
  assert.deepEqual(raised.map(t=>t.id).sort(),['bend','bleachers','courts','field','goal','jump','midfield','northbend','sandpit','skipping','startline','tennis','tents','track','volleyball']);
  const camera=followCamera(deck.clear);
  for(const t of raised){
    const {x,z,h}=t;
    assert.equal(deck.height(x,z),level);
    assert.ok(level>W.ground(x,z));
    assert.ok(deck.safe(x+.45*Math.sin(h),z-.45*Math.cos(h)),t.id);
    for(let i=-1;i<=1;i+=.25){
      assert.ok(deck.safe(x+i,z)&&deck.safe(x,z+i),t.id);
    }
    camera.reset(h);
    const eye=camera.follow({...t,y:level},.016,0,false,{y:0},1.7,1);
    assert.ok(Math.hypot(eye.x-x,eye.z-z)>3.55,t.id);
  }
  assert.equal(deck.height(258,-460),level-.035);
  assert.equal(deck.contains(247.3,-425.7),false);
  assert.equal(deck.contains(363,-405),false);
  assert.equal(deck.contains(363,-407),true);
  assert.equal(deck.height(305,-400),W.ground(305,-400));
  const stale=createDeck({...W,D:{...W.D,areas:[]}});
  assert.ok(!stale.contains(305,-460)&&!stale.safe(305,-460)&&!stale.clear(305,-460));
});

test('the west stand start faces a clear route through the two booths',()=>{
  const start=raised.find(t=>t.id==='bleachers');
  const {westBanks}=schoolSportsPlan(W.D);
  assert.equal(westBanks.length,2);
  for(const f of [deck.safe,deck.clear]){
    for(const {x,booth,stairs,outer} of westBanks){
      assert.ok(!f(x,booth)&&f(x,stairs)&&f(x,outer));
    }
    for(let t=0;t<=19.6;t+=.1){
      const x=start.x+Math.sin(start.h)*t,z=start.z-Math.cos(start.h)*t;
      assert.ok(f(x,z),[x,z]);
    }
    // Continuous apron between the front of the stands and lane eight.
    for(let z=-550;z<=-432;z+=.125)assert.ok(f(258,z));
  }
});

test('four flights reach all five rows without opening the booth or the guard behind them',()=>{
  for(const {stairs,outer,booth,start,end} of schoolSportsPlan(W.D).westBanks){
    for(const z of [stairs,outer]){
      for(let j=0;j<10;j++){
        const x=257.575-(j+.5)*.35;
        assert.ok(deck.safe(x,z));
        assert.ok(Math.abs(deck.height(x,z)-level-.02-(j+1)*.185)<.022);
      }
      // Check the edge of the aisle as well as the centre. A walker
      // can just clear a row here. Crossing it must not add a seat rise.
      for(let x=254.08;x<258;x+=.03)for(const side of (z===outer?[-.65,0,.65]:[-.75,0,.75])){
        assert.ok(deck.safe(x,z+side),[x,z+side].join());
        assert.ok(Math.abs(deck.height(x,z+side)-deck.height(x+.03,z+side))<.018);
      }
      assert.ok(!deck.safe(253.61,z)&&!deck.clear(253.61,z,level+4));
      assert.ok(!deck.safe(255,booth));
    }
    for(let i=0;i<5;i++){
      const x=256.875-i*.7;
      for(let z=start+.6;z<end-.6;z+=.125){
        assert.ok(deck.safe(x,z),[x,z].join());
        if(Math.min(Math.abs(z-stairs),Math.abs(z-outer))>1.3){
          assert.ok(!deck.safe(x+.35,z));
          assert.ok(Math.abs(deck.height(x,z)-level-.39-i*.37)<.001);
          assert.ok(deck.clear(x,z,level+i*.37+.92));
          assert.ok(!deck.clear(x,z,level+i*.37+.27));
        }
      }
    }
  }
  assert.equal(deck.height(252.55,-462),level-.035);
  assert.ok(deck.clear(254.35,-491.5,level+2.63));
  assert.ok(!deck.clear(254.35,-491.5,level+3.2));
  assert.equal(standLook(263,-462,Math.PI/2),0);
});

test('from the last row the camera stays inside the pennants when turning to the track',()=>{
  for(const z of [-547.8,-524,-462,-434.2])for(const aspect of [.46,1.7]){
    const x=254.112,y=deck.height(x,z),camera=followCamera(deck.clear);
    camera.reset(-Math.PI/2);
    for(let j=0;j<=90;j++){
      const h=-Math.PI/2+j*Math.PI/90;
      const view=camera.follow({x,y,z,h},.05,0,false,{y:standLook(x,z,h)},aspect,1,1,false,0,.062);
      assert.ok(view.x>253.82&&view.y>y+1,[aspect,x,z,h,view.x,view.y].join());
    }
  }
});

test('both pergolas have an open entry and aisle, with room for lane eight on the bend',()=>{
  for(const {left,right,axes,posts,beds} of bendGardens){
    for(const {x,z,w,d} of [...posts,...beds]){
      assert.ok(!deck.safe(x,z)&&!deck.clear(x,z));
      assert.ok(Math.hypot(Math.abs(x-305.5)-w/2,z-d/2+451.5)>46.83);
    }
    const x=(axes[2]+axes[3])/2;
    for(let z=-418.3;z< -406;z+=.1)assert.ok(deck.safe(x,z)&&deck.clear(x,z));
    for(let u=left;u<right;u+=.1)assert.ok(deck.safe(u,-406.23)&&deck.clear(u,-406.23));
  }
  for(let i=0;i<=360;i++){
    const a=Math.PI*i/360;
    assert.ok(deck.safe(305.5+46.5*Math.cos(a),-451.5+46.5*Math.sin(a)));
  }
});

test('deck keeps the player and camera inside both railings, including the divider',()=>{
  for(const f of [deck.safe,deck.clear]){
    for(let z=-579;z<=-405;z+=.5){
      for(const x of [251.57,396.18])assert.ok(!f(x,z),[x,z]);
      if(z<=deckPassage.n||z>=deckPassage.s)assert.ok(!f(355.57,z));
    }
    for(let x=252;x<=396;x+=.5){
      for(const z of x<355.9?[-579.6,-404.4]:[-579.8,-406.7])assert.equal(f(x,z),deck.gate(x,z),[x,z].join());
    }
    for(const [x,z] of [[250,-470],[397,-460],[360,-404],[305,-580.1],[305,-399]]){
      assert.ok(!f(x,z));
    }
    assert.ok(f(355,-450)&&f(356.14,-450));
    assert.ok(f(255.5,-491.5),'space between the two banks of seating');
  }
});

test('south opening and approach share a level threshold and clear four metres of walking width',()=>{
  const {l,r,z}=fieldGate;
  assert.ok(!deck.gate(l,z)&&!deck.gate(r,z)&&!deck.gate(352.5,z+2));
  for(let u=l+.5;u<=r-.5;u+=.125){
    for(let v=z-1;v<=z;v+=.125){
      assert.ok(deck.gate(u,v)&&deck.safe(u,v)&&deck.clear(u,v));
      assert.equal(deck.height(u,v),level);
    }
    let prev=level;
    for(let v=z;v<=-388;v+=.125){
      const h=W.ground(u,v)+academyLift(u,v,W.ground);
      assert.ok(Math.abs(h-prev)<.04,[u,v,h,prev]);
      assert.ok(h>W.ground(u,v));
      prev=h;
    }
    assert.equal(prev,W.ground(u,-388)+.085);
  }
});

test('southeast crossover links the pitch and volleyball deck, avoiding the service blocks and backstops',()=>{
  for(const f of [deck.safe,deck.clear]){
    for(let z=-413.75;z<=-407.25;z+=.25)for(let x=346;x<=359.5;x+=.1){
      assert.ok(f(x,z),[x,z]);
      assert.equal(deck.height(x,z),level);
    }
    for(const {x,z} of schoolSportsPlan(W.D).serviceBlocks)assert.ok(!f(x,z));
    for(const {x,z} of schoolSportsPlan(W.D).backstops)assert.ok(!f(x,z));
    assert.ok(f(373,-408.63));
  }
});

test('walk and camera masks match actual posts, stands, railings, planters and nets',()=>{
  const pieces=[],nets=[],noop=()=>{};
  const env={ground:W.ground,lin:W.lin,walls:[],mats:{},night:[],beam:noop,speck:noop,
    cv:()=>[{}, {fillRect:noop,strokeRect:noop,fillText:noop}],tx:c=>c,
    patch:()=>({geometry:{attributes:{position:{count:0}},computeBoundingSphere:noop}}),
    buf:m=>({quad:(a,b,c,d)=>{if(m==='schoolCord')nets.push([a,b,c,d])}}),
    box:(m,x,y,z,w,h,d)=>pieces.push({x,y,z,w,h,d}),
    cyl:(m,x,y,z,r,h)=>pieces.push({x,y,z,w:2*r,h,d:2*r})};
  makeSchoolSports(env,W.D);
  schoolGarage(env);
  let body=0,camera=0;
  for(const {x,y,z,h} of pieces){
    if(!deck.contains(x,z)||y+h<level+.12||y>level+3.2)continue;
    assert.ok(!deck.clear(x,z),'camera '+[x,z,y]);
    camera++;
    if(y>level+1.86)continue;
    assert.ok(!deck.safe(x,z),'walker '+[x,z,y]);
    body++;
  }
  assert.ok(body>280&&camera>body);
  let cloth=0;
  for(const [a,b,c,d] of nets){
    if(!deck.contains(a[0],a[2])||Math.min(a[1],b[1],c[1],d[1])>level+1.86)continue;
    for(let i=0;i<=8;i++){
      const at=k=>((a[k]+d[k])*(8-i)+(b[k]+c[k])*i)/16;
      assert.ok(!deck.safe(at(0),at(2))&&!deck.clear(at(0),at(2)),[a,b,c,d]);
    }
    cloth++;
  }
  assert.ok(cloth>=24);
});

test('a person can stand under the crossbar while the camera stays out of the top net',()=>{
  for(const z of [-544.25,-438.75]){
    assert.ok(deck.safe(305.5,z));
    assert.ok(!deck.clear(305.5,z));
    assert.ok(!deck.safe(309.16,z));
  }
  for(const x of [273.3,337.7]){
    assert.ok(deck.safe(x,-463));
    assert.ok(!deck.clear(x,-463));
    assert.ok(!deck.safe(x,-465.4));
  }
});

test('all jump strips remain level with the track and clear of the east seating',()=>{
  const {jumps,terraces}=schoolSportsPlan(W.D);
  for(const {x,z,d,lanes,finish} of jumps)for(let i=0;i<lanes;i++){
    const u=x+1.22*(i+.5-lanes/2);
    for(let v=z-d/2;v<finish;v+=.125){
      assert.equal(deck.height(u,v),level);
      assert.ok(deck.safe(u,v)&&deck.clear(u,v));
    }
  }
  assert.ok(terraces.length>1);
  for(const z of terraces)assert.ok(!deck.clear(357.25,z)&&!deck.safe(357.25,z));
});

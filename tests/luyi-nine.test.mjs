import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import * as W from '../world.js';
import {trayHome} from '../finds.js';
import {luyiServiceRoof,luyiServiceRing} from '../luyi-seven-plan.js';
import {compactLuyi} from '../luyi-compact.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {compactNine,luyiNine,luyiNineSite,nineCourt,nineCut,nineGarden,
  nineLift,nineLine,nineProfile} from '../luyi-nine.js';

W.setData(data);
W.prepRoads();
const rows=luyiSiteIndex(W.D,W);
const compactRows=compactLuyi(roofs,W);
function environment(){
  const mesh={},boxes=[],solids=[];
  return {...W,tops:[],night:[],fits:[],walls:[],mats:{},mesh,boxes,solids,
    buf:m=>mesh[m]??=new W.Buf(),box:(...q)=>boxes.push(q),cyl:(...q)=>boxes.push(q),
    solid:(...q)=>solids.push(q)};
}
const compact=environment(),full=environment(),estate=W.pts(W.D.estate[0]);
compactNine(compact,roofs);
const items=luyiNine(compact,true,compactRows.houses.values());
const paired=compact.tops.filter(t=>t.walkup);
full.tops=paired.map(({walkup,cuiyi,p,lo})=>({walkup,cuiyi,p,lo}));
const detailed=luyiNine(full,false,rows.values());

test('the paired walk-ups and the eastern corner rooms match in both modes',()=>{
  assert.equal(luyiNineSite(W.D),W.D);
  const fallback={...environment(),D:data};
  compactNine(fallback,roofs);
  assert.equal(fallback.tops.length,0);
  assert.deepEqual(luyiNine(fallback,true,[]),[]);
  assert.equal(nineLine(592,data.roads[594][5]),data.roads[594][5]);
  assert.equal(nineLine(593,data.roads[593][5]),data.roads[593][5]);
  assert.equal(nineLift(0,-213),0);
  assert.equal(nineCut(0,-213,593),false);
  assert.equal(nineGarden(0,-213,11,-213),false);
  assert.deepEqual(items,detailed);
  assert.deepEqual(paired.map(t=>t.bi),[84,85,86,87,88,89,90]);
  for(const t of paired){
    const {x,z,nz}=t.walkup;
    assert.ok(nz>.99&&nineCut(x,z,594)&&nineGarden(x-2,z,x+2,z));
    assert.equal(t.cuiyi.roadIndex,594);
    assert.ok(t.p.every(([a,b])=>W.inside(estate,a,b)));
  }
  for(const {boxes,mesh,fits,mats} of [compact,full]){
    assert.ok(mats.courtScreen.transparent&&mesh.courtScreen.nv>900);
    const units=fits.filter(([model,x,,z])=>model===3&&x>89&&z>-242&&z< -170);
    assert.equal(units.filter(t=>t[3]< -240).length,3);
    const ninth=units.filter(t=>t[3]> -180);
    assert.deepEqual(ninth.map(t=>+t[1].toFixed(2)),[89.65,92.89,89.65,92.89,89.65,92.89]);
    for(const [,x,y,z] of ninth)for(const dy of [-.383,.4])
      assert.ok(boxes.some(([m,u,v,t,w])=>m==='plain'&&u===x&&Math.abs(v-y-dy)<1e-6&&
        Math.abs(z-t)<.12&&w>.97));
    for(const [,x,y,z,w,h] of boxes)assert.ok(w>0&&h>0&&Number.isFinite(y)&&W.inside(estate,x,z));
    for(const b of Object.values(mesh))for(let i=0;i<3*b.nv;i+=3)
      assert.ok(Number.isFinite(b.P[i+1])&&W.inside(estate,b.P[i],b.P[i+2]));
  }
});

test('the louvred building has one three-level roof and four collision edges inside 绿怡居',()=>{
  const outline=W.pts(data.zones.find(t=>t[0]==='祈福新邨绿怡居')[3]);
  const roof=luyiServiceRoof(W.ground);
  assert.equal(roof.floors,3);
  assert.equal(roof.name,'');
  assert.equal(roof.p,luyiServiceRing);
  for(const [x,z] of roof.p){
    assert.ok(W.inside(estate,x,z)&&W.inside(outline,x,z));
    assert.ok(W.roadGap(x,z)>(z===-91.95?5.04:7.9));
    const h=W.ground(x,z);
    assert.ok(h>=roof.lo&&roof.top-h>9.5&&roof.top-h<11.5);
  }
  for(const [X,Z] of W.D.items)assert.ok(!W.inside(roof.p,X/10,Z/10));
  for(const {tops,walls,boxes} of [compact,full]){
    assert.deepEqual(tops.filter(t=>t.p===luyiServiceRing),[roof]);
    for(const [i,p] of roof.p.entries()){
      const edge=[...p,...roof.p[(i+1)%4]];
      assert.equal(walls.filter(e=>e.join()===edge.join()).length,1);
    }
    assert.ok(boxes.some(([m,x,,z,w])=>m==='schoolTile'&&Math.abs(x+96.25)<.01&&z< -91&&w>21));
    assert.ok(boxes.some(([m,x,,z,w,h])=>m==='metal'&&x< -107.2&&z===-94.25&&h>3.24));
  }
  assert.equal(items.filter(t=>t.k===0&&t.x>28&&t.x<64&&t.z> -108&&t.z< -90).length,8);
  assert.equal(W.D.items.filter(([x,z,k])=>x===-1209&&(z===-1057||z===-918)&&k===0).length,2);
});

test('the six recessed doors on Seventh clear the projecting rooms on both sides',()=>{
  const doors=Array.from(rows.values()).filter(t=>t.roadIndex===589&&t.cz> -115)
    .map(t=>nineCourt(t,W.ground)).filter(t=>t.moved);
  assert.equal(doors.length,6);
  for(const g of doors){
    assert.ok(g.z< -110.35&&g.z> -110.6);
    assert.ok(g.e.z-g.z>4);
    assert.ok(g.z-nineProfile(589).axis(g.x)-nineProfile(589).edge(g.x)>.91);
  }
});

const estates=W.pts(data.zones.find(t=>t[0]==='祈福新邨绿怡居')[3]);
for(const [i,houses,south,carsExpected] of [[586,36,20,20],[588,32,12,23],
  [587,38,16,23],[589,32,12,22],[590,40,20,22],
  [591,34,22,21],[592,40,20,16],[594,20,20,18]]){
  const side=i===587?-1:1;
  const s=nineProfile(i),road=W.roads[i];
  const plans=Array.from(rows.values()).filter(t=>t.roadIndex===i);
  const gates=plans.map(l=>nineCourt(l,W.ground));
  test(s.name+' keeps the original junctions and opens every terrace to the lane',()=>{
    assert.ok(s.fitted(road));
    assert.deepEqual([road.p[0],road.p.at(-1)],W.pts(data.roads[i][5].with(-2,i===594?1000:1005)));
    for(let d=0;d<road.len;d+=.25){
      const [x,z]=W.at(road,d);
      assert.ok(Math.abs(s.axis(x)-z)<1e-6&&W.inside(estate,x,z));
    }
    assert.equal(plans.length,houses);
    assert.deepEqual(gates,Array.from(compactRows.houses.values()).filter(t=>t.roadIndex===i).map(l=>nineCourt(l,W.ground)));
    assert.equal(gates.filter(t=>!t.north).length,south);
    for(const [b,plan] of rows)if(plan.roadIndex===i){
      assert.ok(W.pts(b[4]).every(([x,z])=>W.inside(estate,x,z)));
      if(i<=588||i===591)assert.ok(W.pts(b[4]).every(([x,z])=>W.inside(estates,x,z)));
      assert.equal(plan.edges[plan.door.edge].kind,'front');
    }
    for(const {north,x,z,e,path} of gates){
      assert.ok(nineGarden(x-1,e.z,x+1,e.z)&&nineCut(x,e.z,i));
      assert.ok((north?s.north:s.south).some(u=>Math.abs(x-u)<.06));
      assert.ok(W.roadGap(x,z)>.8);
      if(north===(side<0))assert.ok(nineLift(x,e.z-side*path.at(-1)[1])>.12,[x,e.z].join());
      for(const [X,Z,w,d] of compact.solids)
        if(Math.abs(z-Z)<d/2+.075)assert.ok(Math.abs(x-X)-w/2>.65,[x,z,X,Z,w].join());
    }
    for(const [X,Z,k] of W.D.items){
      const x=X/10,z=Z/10;
      if(k>2||x< -121||x>93||Math.abs(z-s.axis(x))>7.2)continue;
      assert.ok(W.roadGap(x,z)>.4&&!nineLift(x,z),[x,z,k].join());
    }
  });
  test(s.name+' supports all tyres and clears gate openings and the two riding lines',()=>{
    const cars=items.filter(t=>t.k===4&&Math.abs(t.z-s.axis(t.x))<8);
    assert.equal(cars.length,carsExpected);
    assert.equal(cars.at(-1).parkModel,i===589||i===587||i===588?2:0);
    if(i===588){
      assert.ok(cars.at(-1).c[2]>.4&&cars.at(-1).c[0]<.02);
      assert.ok(cars.every(q=>q.s>0));
    }else if(i===586){
      assert.ok(cars.at(-1).c[0]<.03&&cars.at(-1).x>84);
      assert.ok(cars.every(q=>q.s<0));
    }else if(i>=592)assert.ok(cars.at(-1).c[0]>.27);
    else if(i===587){
      assert.ok(cars.at(-1).c[0]>.9&&cars.at(-1).c[1]>.6);
      assert.ok(cars.at(-3).c[0]>.27&&cars.at(-3).c[1]<.03);
    }else if(i===591){
      assert.ok(cars.at(-1).c[0]>.4&&cars.at(-1).x>84);
      const scooters=items.filter(t=>t.k===5&&Math.abs(t.z-s.axis(t.x))<8);
      assert.equal(scooters.length,3);
      for(const t of scooters)assert.equal(nineLift(t.x,t.z),W.roadY(7));
    }else assert.ok(cars.at(-1).c[0]<.18);
    if(i===590){
      assert.ok(cars.every(q=>q.s<0&&q.x<77));
      assert.ok(cars.every(q=>80.88-q.x>4.5));
    }
    const frames=cars.map(({x,z,s})=>({x,z,c:Math.cos(s),sn:Math.sin(s)}));
    for(const a of frames){
      const {x,z,sn,c}=a;
      assert.ok(nineCut(x,s.axis(x)+side*2.38,i));
      for(const j of [-1,1])for(const k of [-1,1]){
        const X=x+j*c*1.2+k*sn*2.6,Z=z-j*sn*1.2+k*c*2.6;
        assert.ok(W.inside(estate,X,Z)&&side*(Z-s.axis(X))>.84,[x,z,X,Z].join());
        for(const door of gates)if(door.north===(side<0))
          assert.ok(Math.abs(door.x-X)>1.05,[x,X,door.x].join());
        const u=x+j*c*.87+k*sn*1.59,v=z-j*sn*.87+k*c*1.59;
        if(side*(v-s.axis(u))>2.29)assert.equal(nineLift(u,v),W.roadY(7),[u,v,x,z].join());
      }
      for(const b of frames){
        if(b===a)break;
        const radius=(t,u,v)=>1.2*Math.abs(u*t.c-v*t.sn)+2.6*Math.abs(u*t.sn+v*t.c);
        assert.ok([[sn,c],[c,-sn],[b.sn,b.c],[b.c,-b.sn]].some(([u,v])=>
          Math.abs((b.x-x)*u+(b.z-z)*v)>radius(a,u,v)+radius(b,u,v)),[x,b.x].join());
      }
    }
  });
}

test('the private drive clears the cabinet, both kerbs and a continuous riding line',()=>{
  const two=nineProfile(588),three=nineProfile(586);
  const cars=items.filter(t=>t.k===4&&t.x< -111&&Math.abs(t.z)<7);
  assert.deepEqual(cars.map(t=>t.parkModel),[6,0]);
  const x=-114.51,a=three.axis(x)+2.32,b=two.axis(x)-2.31;
  assert.ok(nineCut(x,a,586)&&nineCut(x,b,588));
  for(let z=a;z<=b;z+=.0625){
    assert.ok(W.inside(estate,x,z));
    assert.ok(nineLift(x,z)>=.114);
    for(const [u,v,w,d] of compact.solids)
      assert.ok(Math.abs(u-x)>w/2+.65||Math.abs(v-z)>d/2+.65);
    for(const [X,Z,k] of W.D.items)if(k<4)assert.ok(Math.hypot(x-X/10,z-Z/10)>1);
    for(const t of cars)assert.ok(t.x-x>2.18);
  }
  for(const t of cars){
    for(const dx of [-.92,.92])for(const dz of [-1.57,1.57])
      assert.equal(nineLift(t.x+dx,t.z+dz),.114);
  }
  assert.equal(nineLift(-110.92,4),0);
  for(const {boxes,solids} of [compact,full]){
    assert.equal(solids.filter(([u,v])=>Math.abs(u+107.8)<2.4&&Math.abs(v-8.16)<2.1).length,4);
    assert.ok(boxes.some(([,u,,v,w,h])=>u===-107.8&&v===8.16&&w>2.5&&h>2.6));
  }
});

test('the tangerine trays stay discoverable on the lawn beside Second',()=>{
  const [x,z]=trayHome(-113.21719771233153,12.51023473344663);
  assert.ok(W.inside(estate,x,z)&&W.roadGap(x,z)>1.1);
  assert.ok(x+.85< -116&&nineLift(x,z)===0);
  assert.ok(Math.abs(nineProfile(588).axis(x)-z)<8.5);
  for(const [u,v] of [[-115,20],[-120,13],[8,-12]])assert.deepEqual(trayHome(u,v),[u,v]);
});

test('八街 shares its existing trees between the verges without blocking car bays or gates',()=>{
  const s=nineProfile(590),trees=W.D.items.filter(([x,z,k])=>
    k===0&&x>=-1160&&x<=900&&Math.abs(z/10-s.axis(x/10))<6.4);
  const cars=items.filter(t=>t.k===4&&Math.abs(t.z-s.axis(t.x))<8);
  const south=trees.filter(([x,z])=>z/10>s.axis(x/10));
  assert.equal(south.length,16);
  assert.equal(trees.length,33);
  assert.equal(cars.length,22);
  for(const [X,Z] of south){
    const x=X/10,z=Z/10;
    assert.ok(z-s.axis(x)>s.edge(x)+.25&&nineLift(x,z)===0);
    assert.ok(s.south.every(u=>Math.abs(x-u)>2));
    for(const c of cars){
      const a=x-c.x,b=z-c.z,sn=Math.sin(c.s),cs=Math.cos(c.s);
      assert.ok(Math.abs(a*cs-b*sn)>1.6||Math.abs(a*sn+b*cs)>3,[x,c.x].join());
    }
    for(const [u,v,w,d] of compact.solids){
      assert.ok(Math.abs(x-u)>w/2+.23||Math.abs(z-v)>d/2+.23,[x,z,u,v].join());
    }
  }
});

test('the last north landing on 八街 follows the narrow offset walk and road bend',()=>{
  const s=nineProfile(590);
  assert.equal(nineLift(88.45,s.axis(88.45)-2.8),0);
  for(const x of [87.2,87.6,87.98]){
    const edge=-150.3-Math.sqrt(2.3**2-(x-87)**2);
    assert.ok(Math.abs(W.roadGap(x,edge))<.001);
    assert.equal(nineLift(x,edge+.04),0);
    assert.ok(Math.abs(nineLift(x,edge-.5)-.0925)<1e-6);
  }
});

test('Second Street markers clear the drive and the cabinet rod sits at the east corner',()=>{
  for(const {boxes,solids} of [compact,full]){
    const [x,z,w,d]=solids.find(([x,z])=>x< -118&&z>11.5&&z<11.7);
    assert.ok(x+w/2< -116&&z+d/2<12);
    const [u,v]=trayHome(-113.22,12.51);
    assert.ok(Math.hypot(x-u,z-v)>1.6);
    assert.ok(boxes.some(([m,x,,z,w,h])=>m==='metal'&&x> -106.6&&x< -106.45&&z>9&&z<9.2&&w<.05&&h>1.4));
    assert.equal(boxes.filter(([m,x,,z,w,h])=>m==='metal'&&Math.abs(x+107.8)<.5&&
      Math.abs(z-9.314)<.001&&w>.15&&h<.2).length,4);
  }
});

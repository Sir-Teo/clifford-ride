import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {stationSite} from '../metro.js';
import {metroEntrance} from '../metro-entrance.js';

const portals=stationSite(data.buildings).portals;

function draw(portal,full=true){
  const boxes=[],beams=[],signs=[],solids=[],drums=[],bands=[];
  const collect=rows=>(...a)=>rows.push(a);
  const ground=(x,z)=>Math.max(0,portal.front[0]-x)*.1;
  metroEntrance({ground,V:(...p)=>p,box:collect(boxes),beam:collect(beams),
    cyl:collect(drums),solid:collect(solids),sign:collect(signs),glassBands:collect(bands),
    compact:!full,mats:full?{clubGlass:true,yardLamp:true}:{},font:'sans-serif'},portal);
  return {boxes,beams,signs,solids,drums,bands};
}

test('Shiguanglu markers stand left at A and B and right at C with inward blades',()=>{
  assert.equal(portals.length,3);
  for(const portal of portals){
    const {ref,point,angle}=portal;
    const {signs,solids,drums}=draw(portal);
    const side=ref==='C'?1:-1;
    assert.equal(solids.length,2);
    assert.deepEqual(solids[0].slice(0,2),point(3.953*side,2.68));
    assert.deepEqual(solids[1].slice(0,2),point(0,-portal.length/2));
    for(const [,x,y,z] of drums){
      assert.deepEqual([x,z],point(2.61*side,1.96));
      assert.ok(y>3.8);
    }
    assert.equal(signs.length,ref==='C'?4:3);
    for(const [,x,y,z,yaw,w,h,opts] of signs){
      const words=[],g={fillText:t=>words.push(t),fillRect(){},beginPath(){},
        moveTo(){},lineTo(){},closePath(){},fill(){}};
      opts.draw(g,w*100,h*100);
      if(h>2&&w>h){
        assert.equal(ref,'C');
        assert.ok(words.includes('漫步祈福'));
        continue;
      }
      assert.ok(words.includes(ref)&&words.includes('22')&&words.includes('入口'));
      assert.ok(opts.glow>opts.day);
      if(w>h){
        assert.ok(words.includes('市广路站')&&words.includes('Shiguanglu'));
        assert.ok(y-h/2>3.6&&y+h/2<4.75);
      }else{
        const face=yaw===angle?1:-1;
        assert.deepEqual([x,z],point(side*(3.953-.28),2.68+face*.121));
        assert.deepEqual(words.slice(0,4),[...'市广路站']);
      }
    }
  }
});

test('canopies and clear side panels keep the tested street envelope and reuse materials',()=>{
  for(const portal of portals)for(const full of [true,false]){
    const {length,angle,front:[x0,z0]}=portal,c=Math.cos(angle),s=Math.sin(angle);
    const {boxes,beams,drums,bands}=draw(portal,full);
    const check=(x,z,w,d)=>{
      const u=c*(x-x0)-s*(z-z0),v=s*(x-x0)+c*(z-z0);
      assert.ok(Math.abs(u)+w/2<4.25&&v+d/2<2.85&&v-d/2> -length-.75);
    };
    for(const [,x,y,z,w,h,d,,yaw] of boxes){
      assert.ok(Number.isFinite(y)&&Math.min(w,h,d)>0);
      assert.equal(yaw,angle);
      check(x,z,w,d);
    }
    for(const [,a,b,w,h] of beams){
      assert.ok(Math.hypot(...a.map((x,i)=>x-b[i]))>.01&&Math.min(w,h)>0);
      for(const [x,,z] of [a,b])check(x,z,w,0);
    }
    assert.equal(boxes.filter(([m])=>m===(full?'clubGlass':'glass')).length,portal.ref==='B'?3:2);
    assert.equal(boxes.filter(([m])=>m==='yardLamp').length,full?5:0);
    assert.deepEqual(bands.map(b=>b[1]),[-1,1]);
    const triangles=12*(boxes.length+beams.length)+drums.reduce((n,a)=>n+4*a[7],0);
    assert.ok(triangles<3400);
  }
});

test('compact station signs retain their positions within a 300k pixel budget',()=>{
  let pixels=0;
  for(const portal of portals){
    const full=draw(portal),compact=draw(portal,false);
    assert.deepEqual(compact.solids,full.solids);
    assert.deepEqual(compact.signs.map(s=>s.slice(0,7)),full.signs.map(s=>s.slice(0,7)));
    for(const [,,,,,w,h,{pixelsPerMetre:k}] of compact.signs){
      assert.equal(k,64);
      pixels+=Math.round(w*k)*Math.round(h*k);
    }
  }
  assert.ok(pixels>0&&pixels<300000);
});

test('Exit B retains the metro pictograms, split station code and raised blue lip',()=>{
  const portal=portals.find(t=>t.ref==='B');
  for(const full of [true,false]){
    const {signs,solids,beams,drums}=draw(portal,full);
    assert.ok(solids[0][2]>.36&&solids[0][2]<.41);
    for(const [,,y,,,w,h,opts] of signs){
      const text=[],g={fillText:t=>text.push(t),fillRect(){},beginPath(){},lineTo(){},closePath(){},fill(){}};
      opts.draw(g,w*100,h*100);
      assert.ok(['22','02','广州地铁','B','入口'].every(t=>text.includes(t)));
      if(w<h)assert.ok(y+h/2>4.94&&y+h/2<5.1);
    }
    const sheets=beams.filter(q=>q[3]===7.68);
    assert.equal(sheets.length,12);
    const top=sheets.at(-1)[2][1];
    assert.ok(top>6&&top<6.2);
    // The suspension rod reaches the underside of the upturned canopy.
    const [,a,b]=sheets.at(-1),[,x,y,z,,height]=drums[0];
    const dx=b[0]-a[0],dz=b[2]-a[2];
    const t=((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz);
    assert.ok(y+height>=a[1]+(b[1]-a[1])*t-.091);
  }
});

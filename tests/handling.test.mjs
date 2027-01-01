import test from 'node:test';
import assert from 'node:assert/strict';
import {drive,launch,classes,gear,wallNormal} from '../handling.js';

const open=()=>true,dt=1/60;
const fresh=(v=0)=>launch({x:0,z:0,h:0},v);
function run(car,seconds,input,clear=open,spec,each){
  for(let i=0;i<seconds*60;i++){drive(car,dt,input,clear,spec);each?.(car,i*dt)}
  return car;
}

test('a saloon reaches 100 km/h in a believable time, and the classes differ',()=>{
  const time=spec=>{const c=fresh();let t=0;while(c.v<27.8&&t<60){drive(c,dt,{gas:1},open,spec);t+=dt}return t};
  const saloon=time(classes.saloon),sport=time(classes.sport),van=time(classes.van);
  assert.ok(saloon>5&&saloon<11,String(saloon));
  assert.ok(sport<saloon&&saloon<van);
  for(const [name,spec] of Object.entries(classes)){
    const c=run(fresh(),90,{gas:1},open,spec);
    assert.ok(c.v>spec.top*.9&&c.v<=spec.top,name+' '+c.v);
  }
});

test('driving straight stays straight and braking stops without rolling back',()=>{
  const c=run(fresh(),5,{gas:1});
  assert.ok(Math.abs(c.x)<1e-6&&c.z<-40);
  const z=c.z;
  run(c,6,{brake:1});
  assert.equal(c.v,0);
  assert.ok(z-c.z>8&&z-c.z<60);
  const still={...c};
  run(c,1,{});
  assert.equal(c.x,still.x);assert.equal(c.z,still.z);
});

test('left and right mirror, and reverse turns the other way',()=>{
  const r=run(fresh(8),2,{gas:.4,steer:1}),l=run(fresh(8),2,{gas:.4,steer:-1});
  assert.ok(r.x>1&&Math.abs(r.x+l.x)<1e-6&&Math.abs(r.h+l.h)<1e-6);
  const b=run(fresh(),3,{gas:-1,steer:1});
  assert.ok(b.v<-3&&b.h<-.2);
});

test('a parking turn at full lock is tight, and full steering at speed does not spin',()=>{
  const c=fresh();let low=Infinity,high=-Infinity;
  run(c,16,{gas:.22,steer:1},open,classes.saloon,q=>{low=Math.min(low,q.x);high=Math.max(high,q.x);if(q.v>3)q.vx*=3/q.v,q.vz*=3/q.v});
  assert.ok(high-low<13,String(high-low));
  for(const [name,spec] of Object.entries(classes))for(const v of [12,20,spec.top*.95]){
    let worst=0;
    run(fresh(v),3,{gas:.6,steer:1},open,spec,q=>worst=Math.max(worst,Math.abs(q.slip)));
    assert.ok(worst<.5,name+' at '+v+' slid '+worst);
  }
});

test('the handbrake swings the tail out and the slide can be caught',()=>{
  const c=fresh(17);
  run(c,.9,{steer:1,handbrake:1});
  assert.ok(c.sliding&&Math.abs(c.slip)>.25,String(c.slip));
  let worst=0;
  run(c,2.5,{gas:.5,steer:-.3},open,classes.saloon,q=>worst=Math.max(worst,Math.abs(q.slip)));
  assert.ok(worst<1.5);
  assert.ok(Math.abs(c.slip)<.12&&c.v>3,c.slip+' '+c.v);
});

test('a glancing wall keeps most of the speed and a square hit takes it',()=>{
  const wall=(x)=>x<2;
  const c=launch({x:0,z:0,h:.3},15);
  run(c,1.5,{gas:.5},wall);
  assert.ok(c.x<2&&c.v>8,String(c.v));
  assert.ok(Math.abs(c.h)<.16);
  const d=launch({x:0,z:0,h:Math.PI/2},15);let peak=0;
  run(d,1,{gas:0},wall,classes.saloon,q=>peak=Math.max(peak,q.hit));
  assert.ok(peak>12&&Math.hypot(d.vx,d.vz)<4&&d.x<2);
  run(d,2,{gas:-1},wall);
  assert.ok(d.x<-1,'backs away');
  assert.deepEqual(wallNormal((x)=>x<2,2.1,0,0).map(Math.round),[-1,0]);
});

test('a boxed-in car stays put and never goes through',()=>{
  const c=run(fresh(),2,{gas:1,steer:1},(x,z)=>Math.hypot(x,z)<.001);
  assert.ok(Math.hypot(c.x,c.z)<.002);
});

test('rain and grass lengthen a stop, and slow frames agree with fast ones',()=>{
  const stop=input=>{const c=fresh(20);run(c,8,{brake:1,...input});return -c.z};
  assert.ok(stop({wet:1})>stop({})*1.15&&stop({rough:1})>stop({})*1.1);
  const a=fresh(14),b=fresh(14);
  for(let i=0;i<120;i++)drive(a,1/60,{gas:.5,steer:.5},open);
  for(let i=0;i<40;i++)drive(b,1/20,{gas:.5,steer:.5},open);
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.4);
});

test('the body leans and settles level again',()=>{
  const c=fresh(15);
  run(c,.8,{steer:1});
  assert.ok(Math.abs(c.roll)>.01&&Math.abs(c.roll)<.14,String(c.roll));
  run(c,8,{brake:1});
  assert.ok(Math.abs(c.roll)<.001&&Math.abs(c.dive)<.001);
  const s=fresh(12);run(s,.8,{steer:1},open,classes.scooter);
  assert.ok(Math.sign(s.roll)===-Math.sign(run(fresh(12),.8,{steer:1}).roll),'a scooter leans in');
});

test('gears climb with speed and revs stay in range',()=>{
  let last=0;
  for(let v=0;v<39;v+=.5){const g=gear(v);assert.ok(g.gear>=last&&g.revs>=.12&&g.revs<=1);last=g.gear}
  assert.equal(last,5);assert.equal(gear(-3).gear,-1);
});

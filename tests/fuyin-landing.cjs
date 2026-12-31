// Exercise the same aerial landing used by tapping the ground. Direct bike
// bookmarks already bypass road alignment and would miss a side change.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/411.188/243.455/0',[async p=>{
  const [clear,obstacles,road]=await p.evaluate(()=>{
    const {hop,player}=ride;
    function tap([x,z,h]){
      hop(x,z,h);
      return [player.x,player.z,player.h];
    }
    const sides=[[411.3,281,0],[411.3,281,2.9],[422.2,281,-1.2],[411.188,243.455,0]];
    const bins=[[409.24,250.56],[410.25,251.37],[410.25,251.98]];
    const seats=Array.from({length:5},(_,i)=>[409.86,243.45+(i-2)*2.73]);
    return [sides.map(a=>[a,tap(a)]),[...bins,...seats].map(a=>[a,tap(a)]),tap([416.45,281,0])];
  });
  for(const [point,actual] of clear)assert.deepEqual(actual,point);
  for(const [[,z],[x,Z,h]] of obstacles){
    assert.ok(x>411.13&&x<411.26&&Math.abs(Z-z)<.01&&Math.abs(h)<.01,JSON.stringify([x,Z,h]));
  }
  assert.ok(road[0]>417&&road[0]<420);
  const labels=await p.evaluate(()=>{
    function read(x,z){
      ride.hop(x,z,0);
      for(let i=0;i<8;i++)ride.tick(.05);
      return ['street','zone'].map(id=>document.getElementById(id).textContent);
    }
    const bays=Array.from({length:5},(_,i)=>read(409.86,243.45+(i-2)*2.73));
    const outside=[read(411.188,235),read(411.188,251.98),read(421.6,243.45)];
    document.getElementById('bLang').click();
    return {bays,outside,zh:read(411.188,243.455)};
  });
  for(const label of labels.bays)assert.deepEqual(label,['Fuyin Road','Cuihu bus stop']);
  for(const label of labels.outside)assert.deepEqual(label,['Fuyin Road','']);
  assert.deepEqual(labels.zh,['福荫路','翠湖居巴士站']);
}]);

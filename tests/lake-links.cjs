// Follow both catalogue languages through the actual mapped arrivals.
const assert=require('node:assert/strict');
const raw=require('../data/map.json');
const world=require('../map-snapshot.js').restoreMap(raw);
const places=require('../explore-places.js').catalogue(world,raw.pins);
const {ridePoint}=require('../explore-position.js');
const {rideStart}=require('../ride-starts.js');
const {plazaPoint}=require('../lake-plaza.js');
const walks=world.mapRoads.filter(r=>r.shore&&r.title);
assert.equal(walks.length,17);
require('./drive-fixture.cjs')('bike/329.71/835.55/1.57',[async(p,quality)=>{
  for(const lang of [1,0]){
    const arrivals=walks.map(r=>{
      const label=r.title[lang],place=places.search(label)[0];
      assert.equal(place.r,r,label);
      const {x,z}=ridePoint(world.mapRoads,place.x,place.z,r);
      return [x,z,label];
    });
    for(const [hash,zh,en] of [['#lakeplaza','水池广场','Reflecting pool'],['#lakepier','游船码头','Boat jetty']]){
      const {x,z}=rideStart(hash);
      arrivals.push([x,z,lang?en:zh]);
    }
    arrivals.push([...plazaPoint(19,3.5),lang?'Poolside walk':'池畔步道'],
      [555.37,693.97,lang?'East shore walk':'东岸步道'],[332.71,835.55]);
    const results=await p.evaluate(({arrivals,lang})=>{
      const {player:b,land,tick,render,R}=ride;
      if(!lang)document.querySelector('#bLang').click();
      const checks=[];
      for(const [x,z,label] of arrivals){
        land(x,z,0);
        for(let j=0;j<46;j++)tick(.05);
        checks.push({label,street:document.querySelector('#street').textContent,
          zone:document.querySelector('#zone').textContent,drift:Math.hypot(b.x-x,b.z-z)});
      }
      render();
      return {checks,gl:R.getContext().getError()};
    },{arrivals,lang});
    for(const {label,street,zone,drift} of results.checks){
      assert.ok(drift<.01,quality+' '+street+' drift '+drift);
      if(label)assert.deepEqual([street,zone],[label,lang?'Clifford Lake':'祈福湖']);
    }
    assert.equal(results.gl,0);
  }
}]);

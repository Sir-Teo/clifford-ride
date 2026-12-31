import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue,districtNames,districtName,streetName} from '../explore-places.js';
import {restoreMap} from '../map-snapshot.js';
import snapshot from '../data/map.json' with {type:'json'};
import world from '../data/world.json' with {type:'json'};

const map=restoreMap(snapshot),places=catalogue(map,snapshot.pins);
const district=districtNames(map.D.zones,map.roads);
test('Eleventh Street separates the paired Cuiyi blocks from the Lüyi rows in the shared survey polygon',()=>{
  // Survey building indices from docs/qinglu-evidence.md, before packing.
  for(const [zh,ranges] of [['翠怡居',[[40,90],[808,842],[844,874],[887,917]]],
    ['绿怡居',[[457,764],[768,807]]]]){
    for(const [lo,hi] of ranges)for(let i=lo;i<=hi;i++){
      const points=map.pts(world.buildings[i][4]);
      const [x,z]=[0,1].map(k=>points.reduce((sum,p)=>sum+p[k],0)/points.length);
      assert.equal(district(x,z),zh,String(i));
    }
  }
});
test('both neighbourhood labels select the right through street in both languages',()=>{
  for(const [zh,en,i] of [['翠怡居','Cuiyi',596],['绿怡居','Luyi',591]]){
    const p=places.search(en)[0];
    assert.equal(places.search('祈福新邨'+zh)[0],p);
    assert.equal(p.zh,zh);
    assert.equal(district(p.x,p.z),zh);
    assert.ok(places.labels.includes(p));
    assert.equal(p.en,districtName(zh));
    const road=map.roads[i];
    assert.ok(road.p.some(([x,z],j)=>j&&road.p[j-1][0]<=p.x&&p.x<=x&&Math.abs(z-p.z)<1));
  }
});
test('local English road names keep the existing ride bookmarks and leave neighbouring parcels alone',()=>{
  for(const [zh,en,id] of [['豪景西路','Haojing West Road','haojing'],['倚湖路','Yihu Road','yihu'],
    ['祈福天湖一街','Tianhu 1st Street','tianhu']]){
    assert.equal(streetName(zh),en);
    assert.equal(places.search(en)[0].start,'#'+id);
  }
  for(const [zh,en] of [['青怡路','Qingyi Road'],['海晴六街','Haiqing 6th Street'],['倚湖街','Yihu Street']])
    assert.equal(places.search(en)[0].zh,zh);
  assert.equal(streetName('兴学路'),'兴学路');
  assert.equal(districtName('锦绣生态园'),'锦绣生态园');
});

test('all 95 tower numbers retain their roof and are unambiguous by neighbourhood',()=>{
  const towers=map.D.buildings.filter(([zh])=>/^\d+[座栋]$/.test(zh));
  assert.equal(towers.length,95);
  const areas=new Set();
  for(const [number,x,z,,id] of towers){
    const area=district(x,z),en=districtName(area),n=parseInt(number);
    areas.add(area);
    const p=places.search(area+number)[0];
    assert.equal(p.id,id);
    assert.equal(places.search(area.replace(/^祈福·?/,'')+number)[0],p);
    assert.equal(places.search(en+' Tower '+n)[0],p);
    assert.equal(places.search(en+' '+n)[0],p);
    assert.deepEqual(p.short,{zh:number,en:String(n)});
  }
  assert.equal(areas.size,9);
});

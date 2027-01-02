import test from 'node:test';
import assert from 'node:assert/strict';
import {cquSites,fitCqu} from '../cqu-site.js';
import {cquTrees} from '../cqu-parking.js';
import {makeCquGardens} from '../cqu-gardens.js';
import {streetTree,companionTree} from '../street-trees.js';
import {rng,lin} from '../world.js';

const stems=cquTrees().filter(t=>t.k===0);
const profiles=[[17,38],[29,58]].map((seeds,k)=>seeds.map(seed=>{
  const {tips}=streetTree(seed,k,rng);
  return {radius:Math.max(...tips.map(p=>Math.hypot(p.x,p.z))),height:Math.max(...tips.map(p=>p.y))};
}));
const profile=t=>profiles[t.crown][companionTree(t)];

test('street crowns leave room for leaf cards around the terraces and for neighbouring trunks',()=>{
  for(const [i,t] of stems.entries()){
    assert.ok(t.crown===0||t.crown===1);
    const s=cquSites.find(s=>Math.abs(s.x-t.x)<s.width/2&&
      (t.z-s.z)*s.side>13&&(t.z-s.z)*s.side<s.kerb(t.x-s.x));
    assert.ok(s);
    const gap=(t.z-s.z-(t.x-s.x)*s.slope)*s.side-s.depth;
    // In the narrow verges the trunks lean out over the road, and the leaves
    // may come within reach of a balcony.
    if(t.lean)assert.ok(gap+6*Math.abs(t.lean[1])+.55>6.3*t.s);
    else assert.ok(gap>(profile(t).radius+2)*t.s);
    for(let j=0;j<i;j++){
      const other=stems[j];
      assert.ok(Math.hypot(t.x-other.x,t.z-other.z)>2.6);
    }
  }
});

test('denser streets reach the parapets while shorter crowns leave light on 十一街',()=>{
  const median=z=>{
    const heights=stems.filter(t=>Math.abs(t.z-z)<9)
      .map(t=>profile(t).height*t.s*t.growth).sort((a,b)=>a-b);
    assert.ok(heights.length>=15);
    return heights[Math.floor(heights.length/2)];
  };
  const eleven=median(-207);
  assert.ok(eleven>8&&eleven<10,eleven+' m');
  for(const z of [-575,-533,132,215])assert.ok(median(z)>eleven+1.5,[z,median(z)].join());
});

test('the hedge fillers preserve the shared colour and orientation sequence',()=>{
  const hedges=cquTrees().filter(t=>t.k===2);
  assert.equal(stems.length,735);
  assert.ok(stems.every(t=>t.c===undefined&&t.stretch===undefined&&t.azimuth===undefined));
  assert.equal(hedges.filter(t=>t.azimuth===undefined).length,1200);
  assert.ok(hedges.every(t=>t.c.every(Number.isFinite)));
  const fill=hedges.filter(t=>t.azimuth!==undefined);
  assert.ok(fill.length>500&&fill.every(t=>Number.isFinite(t.azimuth)));
});

test('rail pots have their own bearings, greenery and stems within the parked car setback',()=>{
  const ground=()=>0;
  let sprays=0;
  const pots=makeCquGardens({
    ground,lin,rng,walls:[],mats:{cquPlate:true,cquIron:true},buf:m=>({quad(a,b,c,d){
      if(m!=='dquFoliage')return;
      sprays++;
      for(const [x,,z] of [a,b,c,d]){
        const site=cquSites.find(t=>Math.abs(x-t.x)<=t.width/2&&Math.abs(z-t.z-12.8*t.side)<1);
        const v=site.side*(z-site.z-(x-site.x)*site.slope);
        assert.ok(v>12.4&&v<13.04);
      }
    }})
  },fitCqu(cquSites,ground));
  const hanging=pots.filter(t=>t.azimuth!==undefined);
  const jars=pots.filter(t=>t.azimuth===undefined&&cquSites.some(s=>Math.abs(Math.abs(t.x-s.x)-1.28)<.001&&Math.abs(t.z-s.z-12.5*s.side)<1));
  assert.ok(jars.length>300&&jars.length<600,jars.length+' jars');
  // Small pots stand on the copings of the two storey homes.
  const coping=pots.filter(t=>t.azimuth===undefined&&t.s<.245);
  assert.ok(coping.length>120&&coping.length<320,coping.length+' coping pots');
  assert.equal(pots.length-hanging.length-jars.length-coping.length,1464);
  assert.ok(hanging.length>400&&hanging.every(t=>Number.isFinite(t.azimuth)&&t.c.every(Number.isFinite)));
  assert.equal(sprays,hanging.length*4);
});

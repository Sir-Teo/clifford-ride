import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hupanSites,fitHupan} from '../hupan-site.js';
import {hupanTrees} from '../hupan-trees.js';
import {hupanCars} from '../hupan-cars.js';
import {hupanEastDoor,hupanEastGarage} from '../hupan-east.js';
import {hupanWestDoor} from '../hupan-west.js';

W.setData(data);
W.prepRoads();
const sites=hupanSites.map(s=>fitHupan(s,W.ground));
const plants=hupanTrees(sites);
const trees=plants.filter(t=>t.k!==2);
const fronts=trees.filter(t=>t.hupanPlanter);
const radius=t=>(t.k===0?4.35:3.05)*t.s;

test('each site has repeatable garden beds, above the deck and clear of water and adjoining paths',()=>{
  const perSite=sites.map(s=>hupanTrees([s]));
  assert.deepEqual(plants,perSite.flat());
  for(const [i,list] of perSite.entries()){
    const {pitch,front,outer,back,deck,base,z,facade,pool}=sites[i];
    const beds=list.filter(t=>(t.x-facade)*front<0);
    assert.ok(beds.some(t=>t.k===2));
    for(const t of beds){
      assert.ok([t.x,t.y,t.z,t.s].every(Number.isFinite)&&t.s>0);
      assert.equal(t.y,base+deck);
      assert.ok(Math.abs(t.z-z)<pitch/2-.5);
      assert.ok((t.x-outer)*front>=.65);
      assert.ok((back-t.x)*front>=(front>0?6.25:4.1));
      if(pool){
        const [a,c,b,d]=pool.bounds;
        const distance=Math.hypot(Math.max(a-t.x,t.x-b,0),Math.max(c-t.z,t.z-d,0));
        assert.ok(distance>(t.k===2?.86*t.s:radius(t))+.21);
      }
    }
  }
});

test('street palms, shade trees and their low planting fit square planters beside the entrances and garage approaches',()=>{
  assert.ok(fronts.length>sites.length/2&&fronts.length<sites.length);
  assert.ok(fronts.filter(t=>t.k===0).length>=12);
  assert.ok(fronts.filter(t=>t.k===1&&t.s>.58).length>=15);
  for(const site of sites){
    const {front:f,facade,base,z,pitch,width}=site;
    const street=hupanTrees([site]).filter(t=>(t.x-facade)*f>0);
    if(!street.length)continue;
    const planter=street.find(t=>t.hupanPlanter);
    assert.ok(planter.k===1||planter.k===0);
    const u=(planter.z-z)*f,door=f>0?hupanWestDoor(site):hupanEastDoor(site);
    const garage=f>0?-.19*width:hupanEastGarage(site);
    assert.ok(Math.abs(u)+.51<pitch/2);
    assert.ok(Math.abs(u-door)-.51>1.15);
    assert.ok(Math.abs(u-garage)-.51>width*(f>0?.23:.175)+.8);
    assert.ok(W.roadGap(planter.x,planter.z)>.51);
    for(const t of street){
      assert.equal(t.y,base+site.garageY-.06);
      assert.ok(Math.abs(t.x-planter.x)<.51&&Math.abs(t.z-planter.z)<.51);
    }
  }
});

test('broad crowns beside the garages stay clear of every parked car',()=>{
  const cars=hupanCars(sites);
  assert.equal(cars.length,44);
  for(const t of fronts)if(t.k===0)for(const c of cars){
    const x=t.x-c.x,z=t.z-c.z,sin=Math.sin(c.s),cos=Math.cos(c.s);
    // A 1.8 by 4.2 m body, seen from above.
    const gap=Math.hypot(Math.max(0,Math.abs(x*cos-z*sin)-.9),Math.max(0,Math.abs(x*sin+z*cos)-2.1));
    assert.ok(gap>=radius(t),[t.x,t.z,gap,radius(t)]);
  }
  // Palms replace the crowns that hung over two hatchbacks.
  for(const z of [463.5,766.3])assert.equal(fronts.find(t=>t.x<162&&Math.abs(t.z-z)<.1).k,1);
});

test('palm and tree crowns leave each other room, including across plot boundaries',()=>{
  assert.ok(trees.some(t=>t.k===0)&&trees.some(t=>t.k===1&&!t.hupanPlanter));
  for(const [i,t] of trees.entries()){
    for(const n of trees.slice(i+1)){
      assert.ok(Math.hypot(t.x-n.x,t.z-n.z)>=radius(t)+radius(n)-1e-6);
    }
  }
});

// Generate a self-contained comparison from the same map and landing logic as the game.
import {readFileSync,writeFileSync} from 'node:fs';
import * as world from '../world.js';
import {cruiseRoad,mapPlaces,roadIndex,rideable} from '../navigation.js';
import {buildGraph,distances} from './route_graph.mjs';

const read=relative=>readFileSync(new URL(relative,import.meta.url),'utf8');
const data=JSON.parse(read('../data/world.json'));
world.setData(data);

function audit(overlay){
  world.prepRoads(overlay);
  const {nearRoad,landing}=roadIndex(world.roads);
  const starts=mapPlaces(data,world.roads).map(({en,zh,x,z})=>{
    const pose=landing(x,z);
    const stop=pose && nearRoad(pose.x,pose.z,rideable);
    if(!stop || !cruiseRoad(stop.r))throw new Error('Invalid start at '+en);
    return {en,zh,...stop};
  });
  const graph=buildGraph(world.roads.filter(cruiseRoad),starts,true);
  const positions=new Map(starts.map(s=>[s.en,[s.x,s.z].map(v=>+v.toFixed(2))]));
  const vertices=[],ids=new Map();
  for(const key of graph.keys()){
    ids.set(key,vertices.length);
    vertices.push(positions.get(key) ?? key.split(',').map(v=>Number(v)/10));
  }
  let pairs=0;
  const paths=starts.map(a=>{
    const previous=new Map();
    const dist=distances(graph,a.en,previous);
    return starts.map(b=>{
      if(a===b || !dist.has(b.en))return null;
      const path=[];
      for(let k=b.en;k!==a.en;k=previous.get(k))path.push(ids.get(k));
      path.push(ids.get(a.en));
      pairs++;
      return [Math.round(dist.get(b.en)),path.reverse()];
    });
  });
  return {vertices,paths,pairs,places:starts.map(s=>[s.en,s.zh,positions.get(s.en)])};
}

const before=audit(new Map()), after=audit();
const roads=world.roads.filter(cruiseRoad).map(r=>r.p);
const water=data.water.map(([,ring,holes])=>[ring,...holes].map(world.pts));
const contents=JSON.stringify({before,after,roads,water}).replaceAll('<','\\u003c');
const html=read('./route_audit.html').replace('/* DATA */null',()=>contents);
const output=process.argv[2] || 'ride-routes.html';
writeFileSync(output,html);
console.log(output, before.pairs, '→',after.pairs,'directed paths between distinct starts');

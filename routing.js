// Plan on the shipped game streets. No remote requests, GPS or live routing.
import {laneWidth} from './kornville-lane.js';
import {at,ground,clamp} from './road-surface.js';
import {cruiseRoad,rideable,seg} from './navigation.js';
import {buildGraph,distances,key} from './route-graph.js';

export function routePlanner(roads,places,{landing,nearRoad}){
  const stops=places.map(p=>{
    const pose=landing(p.x,p.z);
    const n=pose && nearRoad(pose.x,pose.z,rideable);
    return n && cruiseRoad(n.r)?{...n,en:p.en,zh:p.zh}:null;
  });
  const edges=new Map();
  const network=roads.filter(cruiseRoad);
  const graph=buildGraph(network,stops.filter(Boolean),true,edges);
  const owner=new Map(),junctions=new Set();
  for(const r of network)for(const point of r.p){
    const k=key(point);
    if(owner.has(k) && owner.get(k)!==r)junctions.add(k);
    owner.set(k,r);
  }
  // Changing just the destination reuses the last shortest-path tree.
  let last=null,previous;
  return function plan(i,j){
    const start=stops[i], finish=stops[j];
    if(!start || !finish || start===finish)return null;
    if(last!==start){
      last=start;
      previous=new Map();
      distances(graph,start.en,previous);
    }
    const path=[];
    for(let node=finish.en;node!==start.en;){
      const parent=previous.get(node);
      if(parent===undefined)return null;
      const edge=edges.get(parent).get(node);
      if(edge.end!==edge.start)path.push(edge);
      node=parent;
    }
    if(!path.length)return null;
    return itinerary(path.reverse(),start,finish,junctions);
  };
}

export function itinerary(path,start,finish,junctions=new Set()){
  let length=0;
  const course=[[start.x,start.z]], turns=[];
  const segments=path.map(({r,start:d,end})=>{
    const dir=Math.sign(end-d),a=course.at(-1),b=at(r,end).slice(0,2);
    const from=length;
    length+=Math.abs(end-d);
    course.push(b);
    return {r,d,dir,a,b,from,to:length,heading:Math.atan2(b[0]-a[0],a[1]-b[1])};
  });
  const reversals=[];
  for(let i=1;i<segments.length;i++){
    const before=segments[i-1],after=segments[i];
    // Clipping at the map boundary can yield an exact out-and-back.
    if(Math.cos(after.heading-before.heading)<-.999999){
      after.returning=true;
      reversals.push(after.from);
    }
    // A road can bend at a junction without changing its name or ID.
    if(before.r===after.r && !junctions.has(key(after.a)))continue;
    const angle=after.heading-before.heading;
    const change=Math.atan2(Math.sin(angle),Math.cos(angle));
    if(Math.abs(change)>.52)turns.push({position:after.from,change,name:after.r.n});
  }
  const first=segments[0];
  const o=(first.r.widths?laneWidth(start.x):first.r.w)*.2;
  const pose={x:start.x+Math.cos(first.heading)*o,z:start.z+Math.sin(first.heading)*o,h:first.heading};
  function locate(d){
    let lo=0,hi=segments.length-1;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(segments[mid].to<=d)lo=mid+1;
      else hi=mid;
    }
    return lo;
  }
  function street(distance){
    const s=segments[locate(distance)];
    return {r:s.r,d:clamp(s.d+(distance-s.from)*s.dir,0,s.r.len),dir:s.dir};
  }
  function point(distance){
    const {r,d}=street(clamp(distance,0,length));
    return at(r,d).slice(0,2);
  }
  // Search near the last fix so a parallel carriageway or another arm of a
  // hairpin cannot skip a long part of a ride. Manual takeover can backtrack.
  function project({x,z,h},last){
    let position=0,gap=Infinity;
    const start=last==null?0:locate(last-25),end=last==null?segments.length-1:locate(last+25);
    for(let i=start;i<=end;i++){
      const s=segments[i];
      const [distance,,,fraction]=seg(x,z,s.a,s.b);
      const where=s.from+(s.to-s.from)*fraction;
      if(last!=null && Math.abs(where-last)>25)continue;
      // On a retraced line the projections coincide. Only switch to the
      // return leg after reaching the turnaround and facing the exit.
      if(s.returning && last!=null && (last<s.from-.1 ||
          (last<=s.from && Math.cos(h-s.heading)<0)))continue;
      if(distance>=gap && !(s.returning && distance-gap<1e-6))continue;
      position=where;
      gap=distance;
    }
    return {position,gap};
  }
  function cue(position,lang,spoken=false){
    const zh=lang==='zh',i=turns.findIndex(t=>t.position>position-1),turn=turns[i];
    if(!turn || turn.position-position>55 || length-position<12)return finish[lang];
    const direction=t=>t.change>0?(zh?'右转':'Right'):(zh?'左转':'Left');
    const word=direction(turn);
    const metres=Math.max(0,Math.round(turn.position-position));
    const next=turns[i+1];
    if(next && next.position-turn.position<8 && metres<=12){
      return word+(zh?'再':' then ')+direction(next).toLowerCase();
    }
    if(metres<=4)return word;
    // Keep the exact visual countdown. Announce only changes of instruction.
    if(spoken)return zh?'前方'+word:word+' ahead';
    return zh?metres+' 米后'+word:word+' in '+metres+' m';
  }
  function target(position){
    const pivot=reversals.find(d=>d>position+.1);
    if(pivot!==undefined && position+6>=pivot)return street(pivot-.01);
    const aim=street(position+6);
    if(reversals.length)aim.uTurn=reversals.some(d=>Math.abs(position-d)<=.1);
    return aim;
  }
  return {start,finish,course,length,segments,pose,turns,project,point,cue,target};
}

// Sample at consistent, approximately 10 m intervals, including both ends.
// The profile describes the game's terrain, including the raised causeways.
export function elevation(route,height=ground){
  const count=Math.max(1,Math.ceil(route.length/10));
  const samples=[];
  let up=0,down=0;
  for(let i=0;i<=count;i++){
    const h=height(...route.point(i/count*route.length));
    if(i){
      const delta=h-samples.at(-1);
      if(delta>0)up+=delta;
      else down-=delta;
    }
    samples.push(h);
  }
  return {samples,up,down,min:Math.min(...samples),max:Math.max(...samples)};
}

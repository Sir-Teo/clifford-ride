import {canReverse} from './road-direction.js';
// Shared by the offline audit and the in-game planner. Edge lengths are in metres. A stop splits its street
// at its projected position, so a landing does not have to be a junction.
export const key=([x,z])=>Math.round(x*10)+','+Math.round(z*10);
export function buildGraph(roads,stops,directed,details){
  const graph=new Map();
  function link(a,b,r,start,end){
    const d=Math.abs(end-start);
    if(!graph.has(a))graph.set(a,new Map());
    if(!graph.has(b))graph.set(b,new Map());
    if(d>=(graph.get(a).get(b)??Infinity))return;
    graph.get(a).set(b,d);
    if(details){
      if(!details.has(a))details.set(a,new Map());
      details.get(a).set(b,{r,start,end});
    }
  }
  for(const r of roads){
    const chain=r.p.map((p,i)=>[r.L[i],key(p)]);
    for(const stop of stops)if(stop.r===r)chain.push([stop.at,stop.en]);
    chain.sort((a,b)=>a[0]-b[0]);
    for(let i=1;i<chain.length;i++){
      const [d0,a]=chain[i-1],[d1,b]=chain[i];
      link(a,b,r,d0,d1);
      if(!directed || canReverse(r,d1))link(b,a,r,d1,d0);
    }
  }
  return graph;
}

export function distances(graph,start,previous){
  const result=new Map([[start,0]]), todo=new Set([start]);
  // Relax again when a shorter path to a visited junction is found.
  for(const node of todo){
    todo.delete(node);
    for(const [next,cost] of graph.get(node)){
      const d=result.get(node)+cost;
      if(d<(result.get(next)??Infinity)){
        result.set(next,d);
        previous?.set(next,node);
        todo.add(next);
      }
    }
  }
  return result;
}

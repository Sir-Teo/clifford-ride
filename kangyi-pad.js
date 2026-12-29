import {insetLift} from './kornville-inset.js';
// Unlabelled dark rectangle in the angle between 康怡雅园 1097 and 1104.
// The footprint and south apron persist in three aerials. Height is inferred.
const L=-668,R=-660.4,N=601.4,S=611.6,end=S+2.25;
const deck=(x,z,ground)=>ground(L,S)+.2-.056*(x-L)+.017*(z-S);
const apron=.082;

export function padLift(x,z,ground){
  if(x< -800)return x>=-809?insetLift(x,z):0;
  if(x<L||x>R||z<N||z>end)return 0;
  if(z>S)return x>=L+.15&&x<=R-.15?apron:0;
  const rim=Math.min(x-L,R-x,z-N,S-z)<.24;
  return deck(x,z,ground)+(rim?.075:0)-ground(x,z);
}

// Keep the three generated trees on the surrounding grass. Do this after
// the random draws so planting in other gardens stays unchanged.
export function padVerge(items){
  for(const t of items)if(t.k===0&&t.x>=L&&t.x<=R&&t.z>=N&&t.z<=end){
    const [x,z,s]=t.z<S?[-670.86,599.78,.78]:t.x>-664?[-657.09,613.88,.73]:[-670.97,606.96,.59];
    Object.assign(t,{x,z,s});
  }
}

export function kangyiPad({buf,ground,solid}){
  const b=buf('plain',(L+R)/2,(N+S)/2);
  const face=(p,n,c)=>b.quad(...p,n,p.map(([x,,z])=>[x,z]),c);
  const slab=(d,h)=>[[L+d,N+d],[R-d,N+d],[R-d,S-d],[L+d,S-d]].map(([x,z])=>[x,deck(x,z,ground)+h,z]);
  const top=slab(.24,0),lip=slab(.24,.075),outer=slab(0,.075);
  const up=[.056,1,-.017],stone=[.51,.48,.4],base=[.23,.214,.19];
  const down=([x,,z])=>[x,ground(x,z)-.08,z];
  const edge=(a,b,n)=>face([down(a),a,b,down(b)],n,base);
  face([top[0],top[3],top[2],top[1]],up,[.069,.074,.073]);
  for(const [i,n] of [[0,[0,0,-1]],[1,[1,0,0]],[2,[0,0,1]],[3,[-1,0,0]]]){
    const j=(i+1)%4;
    edge(outer[i],outer[j],n);
    face([outer[i],lip[i],lip[j],outer[j]],up,stone);
    face([top[j],lip[j],lip[i],top[i]],n.map(a=>-a),base);
  }
  solid((L+R)/2,(N+S)/2,R-L,S-N);
  // Short flush paving slopes with the verge, ending well before the road.
  const point=(x,z)=>[x,ground(x,z)+apron,z];
  const xs=[L+.15,-665.5,-663,-661.7,R-.15];
  for(let i=1;i<xs.length;i++){
    const a=point(xs[i-1],S),b=point(xs[i-1],end),c=point(xs[i],end),d=point(xs[i],S);
    face([a,b,c,d],[.1,1,-.024],i%2?[.36,.33,.294]:[.34,.317,.28]);
    edge(c,b,[0,0,1]);
    if(i===1)edge(b,a,[-1,0,0]);
    if(i===xs.length-1)edge(d,c,[1,0,0]);
  }
}

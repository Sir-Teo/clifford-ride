// The two concrete shoulders west of the 康怡居 fountain. Follow the
// opposite slopes of 617 and 618. See docs/kangyi-approach.md.
const east=-269.4,pitch=2.9,depth=5.9;
const west=side=>side>0?-292.6:-289.7;
const edge=(x,side)=>side>0?491.3-(x+300.5)*.1/39.1:476.4-(x+261.5)*.2/39.19147;
const lift=v=>.138-.033*Math.min(1,Math.max(0,v));

export function approachLift(x,z){
  if(x< -292.6||x>east||z<470||z>498)return 0;
  const s=z<484?-1:1,v=s*(z-edge(x,s));
  return x>=west(s)&&v>=-.035&&v<=depth?lift(v):0;
}

export function approachCut(i,x,z){
  if(i!==617&&i!==618)return false;
  const s=i===617?1:-1;
  return x>=west(s)&&x<=east&&Math.abs(z-edge(x,s))<.65;
}

export function approachBays({buf,ground,lin}){
  const slab=buf('kerb',-280,484),up=[0,1,0];
  const concrete=['#b7b2a6','#bbb7ad','#bcb6ad'].map(c=>lin(c));
  const side=lin('#91897f'),joint=lin('#928d7e');
  function quad(p,n,c){
    slab.quad(...p,n,p.map(([x,,z])=>[x*.61,z*.61]),c);
  }
  for(const s of [-1,1]){
    const p=(x,v)=>{
      const z=edge(x,s)+s*v;
      return [x,ground(x,z)+lift(v),z];
    };
    const foot=([x,y,z])=>[x,y-.21,z];
    const wall=(a,b,n)=>quad([foot(a),a,b,foot(b)],n,side);
    const count=s===1?8:7;
    for(let i=0;i<count;i++){
      const a=east-(i+1)*pitch,b=a+pitch;
      for(const [l,r] of [[-.035,1],[1,depth]]){
        for(const [u,v,c] of [[a,b-.025,concrete[i%3]],[b-.025,b,joint]]){
          const q=[p(u,l),p(u,r),p(v,r),p(v,l)];
          quad(s>0?q:q.reverse(),up,c);
        }
        if(!i)wall(p(b,s>0?l:r),p(b,s>0?r:l),[1,0,0]);
        if(i===count-1)wall(p(a,s>0?r:l),p(a,s>0?l:r),[-1,0,0]);
      }
      wall(p(s>0?b:a,depth),p(s>0?a:b,depth),[0,0,s]);
    }
  }
}

export function approachCars(){
  const pale=[.71,.684,.588],ink=[.035,.035,.04],grey=[.207,.202,.192];
  return [[-1,1,ink],[-1,2,pale],[-1,5,grey],[1,0,pale],[1,3,ink],[1,4,grey],[1,7,pale]]
    .map(([side,i,c])=>{
      const x=east-(i+.5)*pitch,z=edge(x,side)+side*3;
      return {x,z,k:4,s:side>0?Math.PI:0,parkModel:i===2?1:0,c};
    });
}

// Shift the dense generated tree lines to the lawn edges. Keep the low
// centre planting, sizes, instance order and the clear western junction.
const trees=new Map([
  [-2897,[-290.5,499.1]],[-2827,[-284.2,499.2]],[-2756,[-277.9,499.8]],[-2687,[-271.7,499.3]],
  [-2896,[-291,465.4]],[-2841,[-284.4,462.1]],[-2789,[-279,463.4]],[-2735,[-272.9,464]],
  [-2769,[-279.9,466.4]],[-2840,[-285.4,468.7]],[-2786,[-271.4,469]]
]);
export function approachVerge(t){
  if(t.x< -294||t.x> -268||t.z<470||t.z>496)return;
  if(t.k===0){
    const target=trees.get(Math.round(t.x*10));
    if(target&&t.z!==482.8)[t.x,t.z]=target;
  }else if(t.k===2){
    if(t.z>491)t.z=498.25;
    if(t.z<477)t.z=469.31;
  }
}

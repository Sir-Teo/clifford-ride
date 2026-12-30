// 山泉居 inside the northern elbow of the garden drive. The two tiled
// piers locate the ironwork. The paving stops on their common centre line.
export const left=[-1189.52,-46.38],right=[-1182.86,-44.05];
const west=-1197.26,east=-1181.31,corner=-1187.56,south=-35.72;
const rear=x=>left[1]+Math.max(0,x-left[0])*(right[1]-left[1])/(right[0]-left[0]);
const edge=x=>-40.344+(x+1190.2)*.9/49.1;
const onApron=(x,z)=>x>=west&&x<=east&&z>=rear(x)&&z<=(x<corner?edge(x):south);
const point=t=>{
  const s=1-t;
  return [east+3*4.34*s*s*t+3*3.51*s*t*t+2.03*t**3,-37.76-3*6.36*s*t*t-9.61*t**3];
};
// A narrow cream stripe runs inside the outer border of the brick walk.
export const walk=Array.from({length:49},(_,i)=>{
  const t=i/48,[x,z]=point(t),[a,b]=point(t-.001),[c,d]=point(t+.001);
  const n=Math.hypot(c-a,d-b),u=-(d-b)/n,v=(c-a)/n;
  return [-1.17,-1.01,.17,.49,1.02,1.17].map(o=>[x+u*o,z+v*o]);
});
export const sideCut=(x,z)=>x>west-.24&&x< -1186.9&&z< -35.44&&z> -41.3&&
  (z< -39.98||x> -1187.75);

export function sideClear({x,z,k,s=1}){
  if(k>2||x< -1199||x> -1175||z< -49||z> -34)return false;
  const r=k===2?s+.26:.45*s+.25;
  return x>=west-r&&x<=-1177.25+r&&z>=-47.84-r&&z<=(x<corner-r?edge(x)+r:south+r);
}

export function apronY(x,z,ground){
  const y=ground(x,z)+.152;
  // The coarse terrain would put one hinge 35 cm higher than the other.
  // Blend the level threshold into the two kerbs and the west verge.
  const w=Math.max(0,Math.min(1,(x-west)/5.64)),t=Math.max(0,Math.min(1,(edge(x)-z)/(edge(x)-rear(x))));
  return y+Math.max(0,14.084-y)*t*w;
}
const clockwise=([a,b],[c,d],x,z)=>(c-a)*(z-b)-(d-b)*(x-a)<=1e-7;
export function sideLift(x,z,ground){
  if(x<west||x> -1176.8||z< -48.1||z>south)return 0;
  if(onApron(x,z))return apronY(x,z,ground)-ground(x,z);
  if(x<east)return 0;
  for(let i=1;i<walk.length;i++){
    const [a,,,,,b]=walk[i-1],[d,,,,,c]=walk[i];
    if(clockwise(a,b,x,z)&&clockwise(b,c,x,z)&&clockwise(c,d,x,z)&&clockwise(d,a,x,z))return .152;
  }
  return 0;
}

export function paving({ground,buf,lin,surface}){
  const tile=(a,b,c,d,col)=>surface('lane',[a,b,c,d],col);
  const fill=(l,r,lo,hi,n,m)=>{
    const p=(i,j)=>{
      const x=l+(r-l)*i/n,z=lo(x)+(hi(x)-lo(x))*j/m;
      return [x,apronY(x,z,ground),z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      tile(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),'#e2d8c9');
    const foot=([x,y,z])=>[x,ground(x,z)-.04,z];
    // Give the raised edges a visible stone face where they meet grass.
    function skirt(a,b){
      surface('plain',[a,b,foot(b),foot(a)],'#978e80');
    }
    if(lo===rear)for(let i=0;i<n;i++)skirt(p(i+1,0),p(i,0));
    if(hi!==edge)for(let i=0;i<n;i++)skirt(p(i,m),p(i+1,m));
    if(l===west)for(let i=0;i<m;i++)skirt(p(0,i),p(0,i+1));
    if(r===east)for(let i=0;i<m;i++)skirt(p(n,i+1),p(n,i));
  };
  fill(west,left[0],rear,edge,14,11);
  fill(left[0],corner,rear,edge,4,11);
  fill(corner,east,rear,edge,12,11);
  fill(corner,east,edge,()=>south,12,9);
  // Broader, pale repairs on the pair in front of the booth.
  for(const [x,z,r] of [[-1189.13,-45.13,.41],[-1187.86,-41.38,.49],[-1186.19,-39.41,.49]]){
    const p=(u,v)=>[x+u,apronY(x+u,z+v,ground)+.011,z+v];
    buf('laneIron',x,z).quad(p(-r,-r),p(-r,r),p(r,r),p(r,-r),
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],lin(r>.41?'#fffaf2':'#ded6ce'));
  }
  // Two recessed inspection covers sit between the shade and the path.
  for(const [x,z] of [[-1184.62,-41.21],[-1182.94,-38.68]]){
    for(const [r,c] of [[0,'#837f75'],[.04,'#484540'],[.07,'#837d71']]){
      const p=(u,v)=>{
        const a=x+u*(.46-r),b=z+v*(.31-r);
        return [a,apronY(a,b,ground)+.009+r*.1,b];
      };
      surface('plain',[p(-1,-1),p(-1,1),p(1,1),p(1,-1)],c);
    }
  }
  const top=([x,z])=>[x,ground(x,z)+.152,z];
  for(let i=1;i<walk.length;i++){
    const a=walk[i-1].map(top),b=walk[i].map(top);
    for(let j=0;j<5;j++){
      const pale=j%2===0||i%16===1;
      surface(pale?'plain':'lane',[a[j],a[j+1],b[j+1],b[j]],
        pale?'#d5cbbb':['#937966','#897161','#917665'][i%3]);
    }
    for(const j of [0,5]){
      const c=j?b[j]:a[j],d=j?a[j]:b[j],base=([x,y,z])=>[x,y-.21,z];
      surface('plain',[c,d,base(d),base(c)],'#907962');
    }
  }
}

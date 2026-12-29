// Pale apron and diagonal band in the April 2025 overhead view. Fit
// the last two corners just inside the western kerb of 天湖一街.
export const returnDecks=[
  [[1220,220],[1232,223.4],[1232,230],[1220,230]],
  [[1232,230],[1232,223.4],[1242.61,221.66],[1240.73,225.66]],
  [[1220,230],[1232,230],[1231.5,241.05],[1222.8,241.05]],
  [[1225.95,241.05],[1231.5,241.05],[1230.3,256.55],[1225.95,256.55]]
];
export function onReturn(x,z,r=0){
  if(x<1220-r||x>1244+r||z<220-r||z>256.55+r)return false;
  return returnDecks.some(p=>p.every(([a,b],i)=>{
    const [c,d]=p[(i+1)%4];
    return (c-a)*(z-b)-(d-b)*(x-a)>=-r*Math.hypot(c-a,d-b)-1e-6;
  }));
}
// Blend from the forecourt into the existing miter and shade court.
export const returnHeight=z=>.086+.024*Math.min(1,Math.max(0,(z-230)/11.05));
export function eastReturn({ground,lin,buf}){
  const M=buf('pave',1226,230),edge=lin('#b3a48f'),stone=lin('#d3ccbe');
  for(const [i,[a,b,c,d]] of returnDecks.entries()){
    // Keep the forecourt’s seven north-south sections. The parallel
    // ribbons on the angled spur are inlaid in the mesh.
    const U=i===1?[0,.18,.44,.46,.54,.56,.82,1]:i===3?[0,.33,.67,1]:[0,.2,.4,.6,.8,1];
    const n=[7,6,6,8][i];
    function point(u,v){
      const at=k=>(a[k]*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c[k]*u)*v;
      const x=at(0),z=at(1);
      return [x,ground(x,z)+returnHeight(z),z];
    }
    function skirt(p,q){
      const x=q[2]-p[2],z=p[0]-q[0],l=Math.hypot(x,z);
      const low=([x,y,z])=>[x,y-.18,z];
      M.quad(p,q,low(q),low(p),[x/l,0,z/l],[[0,0],[1,0],[1,.1],[0,.1]],edge);
    }
    for(let j=0;j<n;j++)for(let k=1;k<U.length;k++){
      const q=[point(U[k-1],j/n),point(U[k-1],(j+1)/n),point(U[k],(j+1)/n),point(U[k],j/n)];
      const band=i===1&&(k===3||k===5)||i===0&&!j;
      M.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.6,z*.6]),band?edge:stone);
      if(k===1&&(i===1||i===2))skirt(q[1],q[0]);
      if(k===U.length-1&&i)skirt(q[3],q[2]);
      if(!i&&!j)skirt(q[0],q[3]);
      if(i===1&&j===n-1)skirt(q[2],q[1]);
    }
  }
}

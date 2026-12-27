// 第十九街 in C区. A strip wide enough to park perpendicular to
// the road lies north of the kerb. The opposite trees root in a
// narrow margin of the sidewalk, with cars parallel to the road.
const south=[425.9,433.08,438.58,446.54,451.03,458.36,463.16,470.88,
  480.27,488.69,493.18,501.64,505.83,513.08,518.65,525.37,
  535.19,543.32,548.67,555.67,560.33,568.04,573.01,581.15,585.56,592.63];
const north=[433.82,460,479.6,488.91,515.85,580.42,585.23];
const parking=[435.77,448.03,460.24,489.97,502.59,515.52,545.08,557.75,570.43];

export function cquAvenue({roads,buf,ground,lin}){
  const r=roads[4],out=[];
  if(r?.p[4]?.[0]!==415.8||r.p[5]?.[0]!==603.2||r.w!==10)return out;
  const axis=x=>89-.2*(x-415.8)/187.4;
  for(const side of [-1,1]){
    for(const x of side>0?south:north){
      const z=axis(x)+side*5.68,t=Math.cos(x*.69),crown=Math.sin(x*.75)<0?0:1;
      const s=side>0?(crown?.477:.439)+.023*t:.71+.066*t;
      // Limit the reach of the crowns on the strip where the trees
      // sit only 3 m from the upper loggias.
      out.push({x,z,k:0,s,crown,lift:.257,stretch:(.95+.116*Math.sin(x*2.44))/s,
        azimuth:x*1.71,c:[.81,.91,.76]});
      const B=buf('plain',x,z);
      const grate=(w,d,h,col)=>{
        const p=(u,v)=>[x+u,ground(x+u,z+v)+h,z+v];
        B.quad(p(-w,-d),p(w,-d),p(w,d),p(-w,d),[0,1,0],
          [[0,0],[.76,0],[.76,.68],[0,.68]],lin(col));
      };
      grate(.518,.421,.285,'#91897c');
      grate(.438,.34,.299,'#4e4231');
    }
  }
  for(const [i,x] of parking.entries()){
    const s=Math.PI/2-.2/187.4+(i%3?Math.PI:0);
    out.push({x,z:axis(x)+3.78,k:4,s,parkModel:[0,6,1,3,2,1,5,0,4][i],
      c:[[.79,.8,.8],[.11,.125,.135],[.46,.49,.51],[.82,.85,.86]][i%4]});
  }
  return out;
}

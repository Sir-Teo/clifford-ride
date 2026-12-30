// 第十九街 in C区. A strip wide enough to park perpendicular to
// the road lies north of the kerb. The opposite trees root in a
// narrow margin of the sidewalk, with cars parallel to the road.
const south=[425.9,433.08,438.58,446.54,451.03,458.36,463.16,470.88,
  480.27,488.69,493.18,501.64,505.83,513.08,518.65,525.37,
  535.19,543.32,548.67,555.67,560.33,568.04,573.01,581.15,585.56,592.63];
const north=[447.62,460,474.99,489.4,515.62,578.71,583.09];
const parking=[435.77,448.03,460.24,489.97,502.59,515.52,545.08,557.75,570.43];

export function cquAvenue(site){
  const {roads,buf,ground,lin}=site;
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
  if(site.solid)corner(site);
  return out;
}

// Green plate, paired wheelie bins and a low cord on the west corner.
// Keep the cord on the paved forecourt, clear of both through sidewalks.
function corner({ground,box,solid,sign,walls,buf,lin}){
  const green='#156250',black='#303338',gold='#d5a22d',silver='#eeeadd';
  const X=595.01,Z=77.12,Y=ground(X,Z)+.07;
  box('metal',X,Y-.08,Z,.066,3.02,.07,green);
  box('metal',X-.63,Y+2.864,Z,1.32,.063,.08,green);
  box('plain',X-.69,Y+2.362,Z,1.133,.462,.049,green);
  for(const x of [X-.25,X-1.12])box('metal',x,Y+2.811,Z,.033,.064,.047,green);
  sign?.('绿怡南路',X-.69,Y+2.59,Z+.027,0,1.077,.406,
    {fg:'#e8ebde',bg:green,streetPlate:true,fill:.59});
  solid(X,Z,.09,.09);
  // Open shells share the contact edges between bands. The blue bin
  // has a raised lid while the dark one shows a recessed opening.
  const mesh=buf('plain',X,Z),uv=[[0,0],[0,1],[1,1],[1,0]];
  function shell(x,y,z){
    const ring=(h,u,v)=>[[x-u,y+h,z-v],[x-u,y+h,z+v],[x+u,y+h,z+v],[x+u,y+h,z-v]];
    let last;
    return (h,u,v,tint,cap)=>{
      const next=ring(h,u,v);
      if(last)for(let i=0;i<4;i++){
        const j=(i+1)%4;
        const rise=next[i][1]-last[i][1];
        const slope=(i%2?last[1][2]-next[1][2]:last[2][0]-next[2][0]);
        const n=Math.hypot(rise,slope);
        const normal=[[-1,0],[0,1],[1,0],[0,-1]][i];
        mesh.quad(last[i],last[j],next[j],next[i],
          [normal[0]*rise/n,slope/n,normal[1]*rise/n],uv,lin(tint));
      }
      if(cap)mesh.quad(...next,[0,1,0],uv,lin(cap));
      last=next;
    };
  }
  for(const [x,tint] of [[593.89,'#2554a0'],[594.61,black]]){
    const z=77.75,y=ground(x,z)+.07,bin=shell(x,y,z);
    bin(.048,.211,.219);
    bin(.86,.256,.28,tint);
    bin(.884,.28,.319,tint);
    if(tint===black){
      bin(.884,.237,.273,'#535659');
      bin(.716,.237,.273,'#242527','#131517');
    }else bin(.976,.195,.224,'#3460ac','#3864b2');
    box('metal',x,y+.052,z+.22,.161,.089,.056,black);
    for(const s of [-1,1])box('metal',x+s*.238,y,z-.173,.078,.155,.147,black);
    solid(x,z,.56,.62);
  }
  const a=593.94,b=81.07,c=595.04,d=79.28;
  for(const [x,z] of [[a,b],[c,d]]){
    const y=ground(x,z)+.07,post=shell(x,y,z);
    box('kerb',x,y-.027,z,.343,.137,.343,x===a?'#46413b':'#9d9280');
    post(.11,.044,.044);
    for(let i=1;i<=4;i++)post(.11+i*.168,.044,.044,i%2?gold:black,i===4&&black);
  }
  const P=t=>[a+(c-a)*t,b+(d-b)*t],L=Math.hypot(a-c,b-d),angle=Math.atan2(c-a,d-b);
  for(let i=0;i<4;i++){
    const H=t=>ground(...P(t))+.64+.493*(t-.5)**2;
    const [x,z]=P((i+.5)/4),y=H(i/4),Y=H((i+1)/4);
    box('white',x,(y+Y)/2-.018,z,.035,.036,Math.hypot(L/4,Y-y)+.008,silver,angle,-Math.atan2(Y-y,L/4));
  }
  walls.push([a,b,c,d]);
}

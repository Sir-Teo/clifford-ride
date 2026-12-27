// General Building, looking in from the north. The brighter beds closest
// to 晋福路 frame a single ochre stone on the west and yellow flowers east.
const tau=2*Math.PI;
const bedPoint=(r,t)=>[-688+r*Math.cos(t),-40+r*Math.sin(t)];
const uv=[[0,0],[1,0],[1,1],[0,1]];
export const gardenTrees=[
  [-693.91,-31.53,1.18,2,1.36],[-690.8,-30.66,1.04,1,1.21],[-685.51,-31.45,.95,0,1.49],
  [-682.53,-31.81,1.04,2,1.49],[-697.04,-37.1,.65,0,.86],[-678.34,-40.14,.47,0,1],
  [-697.97,-44.29,.56,1,1.06],[-678.55,-45.28,.49,1,.98]
].map(([x,z,s,crown,stretch])=>({x,z,s,k:0,crown,stretch,lift:.21,
  c:crown===2?[.89,1.36,.68]:[1.37,1.45,.95]}));

function stone({buf,ground}){
  const x=-691.65,z=-50.55,b=buf('plain',x,z);
  const y=ground(x,z)+.31,n=14;
  const bands=[[0,.95],[.28,1.03],[.86,.87],[1.24,.61],[1.41,.26],[1.44,.014]];
  function point(i,j){
    const [h,rad]=bands[i],t=(j+i*.19)*tau/n,c=Math.cos(t),s=Math.sin(t);
    const r=rad*(1+.095*Math.sin(t*4+i*.27)+.074*Math.cos(t*3-i*.67));
    return [x+c*r*1.39-h*.17,y+h-.32*r*c*h+.09*s*h*r,z+s*r*.97];
  }
  for(let i=0;i<bands.length-1;i++)for(let j=0;j<n;j++){
    const t=(j+i*.19+.6)*tau/n,m=(i+.31)*.338;
    const tone=.82+.12*Math.sin(4*t+i)+.17*Math.cos(3*t-i*.48);
    b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
      [Math.cos(t)*Math.cos(m),Math.sin(m),Math.sin(t)*Math.cos(m)],uv,
      [.53*tone,.249*tone,.063*tone],undefined,i?[.83,1,1,.81]:[.47,.9,.83,.44]);
  }
}

function mast({buf,ground,cyl,ball,lin,solid}){
  const x=-688,z=-40,y=ground(x,z)+.099;
  cyl('plain',x,y,z,3.12,.24,'#d1c4ac',42);
  cyl('hedge',x,y+.21,z,2.97,.34,'#73a243',42);
  cyl('metal',x,y+.22,z,.113,10.85,'#c8c2af',12,.068);
  cyl('metal',x-.124,y+.39,z,.008,10.59,'#958a7d',5);
  ball('metal',x,y+11.09,z,.142,'#cfcfc1');
  solid(x,z,4.8,4.8);
  // A slack cloth drops along the halyard. The reverse is visible on
  // the return path through the garden.
  const b=buf('white',x,z);
  const P=(u,v)=>[x-.083-u*(.37+.11*Math.sin(v*7))+.09*Math.sin(v*4),
    y+10.92-2.41*v-.68*u,z+.128*Math.sin(u*10+v*4)-v*.16];
  for(let i=0;i<7;i++)for(let j=0;j<8;j++){
    const u=i/7,U=(i+1)/7,v=j/8,V=(j+1)/8;
    const c=lin(i===1&&j===1?'#e5ad30':['#bc1116','#ea0f14','#ec1921','#c90610'][i%4]);
    b.quad(P(u,v),P(u,V),P(U,V),P(U,v),[0,0,-1],uv,c);
    b.quad(P(U,v),P(U,V),P(u,V),P(u,v),[0,0,1],uv,c);
  }
}

export function estatesGarden(e,quadrants){
  const {buf,lin,ground,box,walls}=e;
  const hedge=buf('hedge',-688,-40),leaves=buf('dquFoliage',-688,-40);
  let state=37233;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  function sprig(x,y,z,h,w,cell,a,c){
    const dx=w*Math.cos(a),dz=w*Math.sin(a);
    const u=(cell%4+.019)/4,v=(cell<4?.51:.01);
    leaves.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx+dz*.35,y+h,z+dz-dx*.35],
      [x-dx+dz*.35,y+h,z-dz-dx*.35],[Math.sin(a)*.85,.525,-Math.cos(a)*.85],
      uv.map(([s,t])=>[u+s*.24,v+t*.48]),c);
  }
  const green=[.89,1.04,.63],yellow=[2.5,1.58,.45],red=[2.2,.63,.31];
  for(let i=0;i<4;i++){
    const ring=quadrants[i],phi=i*tau/4;
    for(let j=0;j<ring.length;j++){
      const [x,z]=ring[j],[X,Z]=ring[(j+1)%ring.length],yaw=Math.atan2(z-Z,X-x);
      const u=(x+X)/2,v=(z+Z)/2,w=Math.hypot(x-X,z-Z),y=ground(u,v);
      box('plain',u,y+.027,v,w+.04,.261,.216,'#c8b9a4',yaw);
      box('white',u,y+.282,v,w+.026,.062,.166,'#eadbc1',yaw);
      walls.push([x,z,X,Z]);
    }
    // A low turf shoulder under the clipped bands. Each strip follows
    // the two arcs of the actual collision ring, leaving diagonal gaps.
    for(let k=0;k<4;k++){
      const r=6.67+k*1.665,h=[.43,.63,.71,.468][k],n=24;
      const colour=lin(['#a2b85d','#cbd867','#b3c659','#99ae4a'][k]);
      const at=(j,f,H)=>{
        const d=r+1.665*f,t=phi+(j/n-.5)*(1.22+.14*(d-6.67)/6.66);
        const [x,z]=bedPoint(d,t);
        return [x,ground(x,z)+H,z];
      };
      for(let j=0;j<n;j++){
        const t=phi+((j+.5)/n-.5)*1.29;
        const hs=(q,l)=>l<1||l>3?.199:h+.049*Math.sin(q*.68+k);
        const path=[[0,0],[.098,1],[.436,2],[.927,3],[1,4]];
        for(let l=0;l<4;l++){
          const a=path[l][0],b=path[l+1][0],p=[-1.14,-.12,.15,1.21][l];
          hedge.quad(at(j,a,hs(j,l)),at(j+1,a,hs(j+1,l)),at(j+1,b,hs(j+1,l+1)),
            at(j,b,hs(j,l+1)),[Math.cos(t)*Math.sin(p),Math.cos(p),Math.sin(t)*Math.sin(p)],uv,
            colour,undefined,[[.36,.36,.87,.87],[.87,.87,1,1],[1,1,.91,.91],[.91,.91,.35,.35]][l]);
        }
        for(let p=0;p<6;p++){
          const [x,y,z]=at(j+rnd(),.093+.804*rnd(),h-.214);
          const flower=i===3&&k===2&&j>=13?1:i===3&&k===3&&j<10?0:4+(j+p)%3;
          sprig(x,y,z,.34+.17*rnd(),.27+.17*rnd(),flower,rnd()*tau,flower===1?yellow:flower===0?red:green);
        }
      }
      for(const j of [0,n]){
        hedge.quad(at(j,0,.21),at(j,1,.21),at(j,.912,h),at(j,.09,h),
          [Math.sin(phi),0,-Math.cos(phi)],uv,colour);
      }
    }
  }
  for(let i=0;i<274;i++){
    const [x,z]=bedPoint(2.91*Math.sqrt(rnd()),rnd()*tau);
    sprig(x,ground(x,z)+.49,z,.39+rnd()*.19,.226,0,rnd()*tau,red);
  }
  for(const d of [-1,1])for(let i=0;i<41;i++)
    sprig(-691.65+1.44*d+.74*(rnd()-.5),12.86,-50.55+.66*(rnd()-.5),
      .73+rnd()*.62,.25,6,rnd()*tau,[1.65,1.67,.6]);
  mast(e);stone(e);
}

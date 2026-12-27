// The bus platform and compound wall north of 市广路. The paving at
// the east porch blends the landing height back into the hillside.
import {at} from './road-surface.js';

const w=Math.hypot(2.6,17),s=2.6/w,c=17/w;
const east=(u,v)=>[943.5+u*s+v*c,-1005.9-u*c+v*s];
function lift(u,v,h,lo){
  const q=Math.min(1,(u+5)/5,(22.5-u)/5)*Math.min(1,(23-v)/18);
  return .083+Math.max(0,q)*Math.max(0,lo-.59-h);
}
export function wenxingLift(x,z,ground,site){
  if(!site.lo||x<910||x>971||z< -1029||z> -970)return 0;
  if(z> -994){
    if(!site.platform)return 0;
    const [X,Z,a,b]=site.platform;
    const d=(x-X)*a+(z-Z)*b+454,v=(z-Z)*a-(x-X)*b;
    return d>=454&&d<=492&&v>=8.55&&v<=12.51?.28:0;
  }
  if(z> -996||x<942)return 0;
  const dx=x-943.5,dz=z+1005.9,u=dx*s-dz*c,v=dx*c+dz*s;
  return u< -5||u>22.5||v<0||v>23?0:lift(u,v,ground(x,z),site.lo);
}

function court(W,lo){
  const B=W.buf('lane',949,-1009);
  function point(u,v){
    const [x,z]=east(u,v),g=W.ground(x,z);
    return [x,g+lift(u,v,g,lo),z];
  }
  for(let i=-5;i<22.5;i+=1.25)for(let j=0;j<23;j++){
    const U=i+1.25,V=j+1;
    const a=point(i,j),b=point(i,V),c=point(U,V),d=point(U,j);
    B.quad(a,b,c,d,[0,1,0],[a,b,c,d].map(([x,,z])=>[x/5,z/5]),[1.25,1.27,1.26]);
  }
  const [x,z]=east(w/2,1.85);
  W.solid(x,z,w,3.7,Math.atan2(c,s));
}

function street(W,r){
  const pt=(d,v)=>{
    const [x,z,a,b]=at(r,d);
    return [x-b*v,z+a*v];
  };
  const [,,a,b]=at(r,470),yaw=Math.atan2(-b,a);
  function block(d,h,v,w,H,t,col,m='plain',y){
    const [x,z]=pt(d,v);
    W.box(m,x,(y??W.ground(x,z))+h,z,w,H,t,col,yaw);
  }
  const [X,Z]=pt(470,10);
  const post=W.buf('plain',X,Z),N=[b,0,-a],U=[[0,0],[1,0],[1,1],[0,1]];
  const panel=(d,y,v,l,h,col)=>{
    const p=(q,h)=>{const [x,z]=pt(d+q,v);return [x,y+h,z]};
    post.quad(p(l/2,0),p(-l/2,0),p(-l/2,h),p(l/2,h),N,U,W.lin(col));
  };
  const paving=W.buf('pave',X,Z);
  for(let d=454;d<492;d++)for(let i=0;i<4;i++){
    const p=(q,v)=>{
      const [x,z]=pt(d+q,8.55+(i+v)*.99);
      return [x,W.ground(x,z)+.28,z];
    };
    const row=[p(0,0),p(0,1),p(1,1),p(1,0)];
    paving.quad(...row,[0,1,0],row.map(([x,,z])=>[x/3,z/3]),[.91,.72,.64]);
  }
  // Descending panels with a rough masonry base and narrow cap stones.
  for(let j=0;j<20;j++){
    const d=450+3.64*j,v=15.71;
    const y=W.ground(...pt(d,v));
    block(d,-.52,v,3.65,1.79,.51,'#605b52');
    for(let k=0;k<5;k++){
      const n=6+(j+k)%3;
      for(let i=0;i<n;i++){
        const col=['#716a5f','#887f73','#786e5e','#8d8478','#696257'][(i+3*j+k*k)%5];
        panel(d-1.82+(i+.5)*3.64/n,y-.243+k*.3,v-.285,3.64/n-.021,.279,col);
      }
    }
    block(d,1.26,v,3.65,1.47,.29,j%3?'#a0745f':'#a77c65');
    for(let k=0;k<13;k++)panel(d,y+1.31+k*.113,v-.175,3.6,.013,'#886654');
    block(d,2.71,v,3.66,.102,.45,'#836957');
    block(d-1.82,-.21,v,.28,3.13,.6,'#8a5647');
  }
  W.walls.push([...pt(448.18,15.71),...pt(520.98,15.71)]);
  // Roadside shelter. A shallow green canopy and two dark poster frames
  // with a short seat and a projecting lip above the waiting area.
  for(const d of [462.5,470.5]){
    const y=W.ground(...pt(d,9.3)),rail='#344543';
    block(d,3.1,8.86,8.02,.119,2.41,'#659b8a','metal',y);
    for(const v of [7.65,10.08])block(d,3.07,v,8.08,.171,.106,rail,'metal',y);
    for(const u of [d-3.85,d,d+3.85]){
      block(u,-.63,9.81,.151,3.76,.151,rail,'metal',y);
      block(u,2.96,8.86,.125,.124,2.39,rail,'metal',y);
    }
    block(d,.94,9.81,7.56,1.65,.181,rail,'metal',y);
    for(let j=0;j<2;j++){
      block(d-1.91+3.82*j,1,9.69,3.61,1.485,.069,j?'#616d78':'#577779','metal',y);
      const u=d-1.91+3.82*j;
      block(u,.77,9.38,3.56,.12,.59,'#85887c','metal');
      for(const t of [-1,1])block(u+t,-.125,9.38,.082,1.012,.141,rail,'metal',W.ground(...pt(u,9.38)));
      // A muted landscape stands in for the indistinct advertising.
      for(let k=0;k<28;k++){
        const h=.52+.16*Math.cos(k*.38+d)+.095*Math.sin(k*.63+2*j);
        panel(u-1.74+.128*k,y+1.2,9.633,.129,h,j?'#9497ad':'#75999a');
        panel(u-1.74+.128*k,y+1.2+h,9.633,.129,1.18-h,j?'#aba4ae':'#b6c5bc');
      }
    }
    W.walls.push([...pt(d-3.87,9.49),...pt(d+3.87,9.49)]);
  }
  for(let j=0;j<5;j++){
    const d=476.86+j*2.67;
    block(d,-.1,7.15,.38,1.38,.41,'#ad7d6b');
    W.solid(...pt(d,7.15),.38,.41,yaw);
    if(!j)continue;
    block(d-1.335,.13,7.15,2.7,.48,.33,'#a37364');
    const A=W.ground(...pt(d-2.67,7.15)),B=W.ground(...pt(d,7.15));
    const pitch=Math.atan2(B-A,2.67),[x,z]=pt(d-1.335,7.15);
    W.box('metal',x,(A+B)/2+1.202,z,2.7,.059,.048,'#a89f86',yaw,0,pitch);
    for(let k=0;k<12;k++)block(d-2.39+k*.19,.46,7.15,.031,.77,.038,'#99947e','metal');
  }
  W.walls.push([...pt(476.86,7.15),...pt(487.54,7.15)]);
  return [[448,18.45,1.11],[471.2,24.7,1.48],[476.2,23.1,.74],[489.4,19.42,.84],
    [492,18.6,.66],[503.2,18.21,1.21],[522.8,22.34,1.43],[526.14,22.6,1.25]]
    .map(([d,v,s],j)=>{
      const [x,z]=pt(d,v);
      return {x,z,s,k:0,c:j%2?[.79,.89,.81]:[.96,.88,.7]};
    });
}

export function wenxingCourt(W,lo){
  court(W,lo);
  const r=W.roads?.[379];
  const plants=[[908,-1035.34,1.3],[928,-1032.87,1.25],[936,-1032.4,.96],[893,-1023.7,1.19]]
    .map(([x,z,s])=>({x,z,s,k:0}));
  const site={plants,lo};
  if(r?.n==='市广路'&&r.p[2]?.[0]===1072.1&&r.p[3]?.[1]===-994.3&&r.w===13){
    const start=at(r,454);
    if(Math.hypot(start[0]-947.928,start[1]+966.775)<.05){
      site.platform=start;
      plants.push(...street(W,r));
    }
  }
  return site;
}

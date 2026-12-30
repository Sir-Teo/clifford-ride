import {MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';
import {north,south,east,pave,stepEdge,apronHeight} from './funing-mart-plan.js';

function checked(e){
  // One small repeated sheet for the forecourt, both returns and
  // the stair risers. The original repeats alternate cream and grey.
  if(e.mats.funingTile)return;
  const [canvas,g]=e.cv(64,64);
  g.fillStyle='#897f70';g.fillRect(0,0,64,64);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    g.fillStyle=(i+j)%2?'#ccc4b6':'#efece0';
    g.fillRect(16*i+.4,16*j+.4,15,15);
  }
  const map=e.tx(canvas);
  if(map)map.wrapS=map.wrapT=RepeatWrapping;
  e.mats.funingTile=new MeshStandardMaterial({map,vertexColors:true,roughness:.795});
}

function platform(e,y){
  checked(e);
  const C=[.93,.924,.912],tile=e.buf('funingTile',1155,57),up=[0,1,0];
  const u=1/.754;
  const [a,b,c,d]=pave;
  function panel(x,z,X,Z,m){
    const B=e.buf(m,x,z),n=Math.ceil((X-x)/1.28),l=Math.ceil((Z-z)/1.42);
    const point=(i,j)=>{
      const U=x+(X-x)*i/n,V=z+(Z-z)*j/l;
      return [U,apronHeight(U,V,e.ground),V];
    };
    const tint=m==='lane'?[.61,.588,.521]:C;
    for(let i=0;i<n;i++)for(let j=0;j<l;j++){
      const p=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      B.quad(...p,up,p.map(([x,,z])=>m==='lane'?[x*.37,z*.37]:[x*u,z*u]),tint);
    }
  }
  panel(a,b,1156.48,north,'lane');
  panel(1156.48,b,1158.76,north,'lane');
  panel(1137.29,north,east,south,'funingTile');
  panel(east,north,1158.76,south,'funingTile');
  panel(1137.29,south,1158.76,d,'funingTile');
  panel(1158.76,b,c,d,'lane');
  for(let i=0;i<=4;i++){
    const Y=y-.143*i,X=stepEdge+.319*i,Z=south+.319*i;
    const H=i===4?Y-.421:Y-.149;
    const x=i?X-.319:1151.71,z=i?Z-.319:north;
    const top=(x,z,X,Z)=>{
      const q=[[x,Y,z],[x,Y,Z],[X,Y,Z],[X,Y,z]];
      tile.quad(...q,up,q.map(([a,,b])=>[a*u,b*u]),C);
    };
    top(x,north,X,Z);
    if(i)top(1151.71,z,x,Z);
    const side=(p,q,n)=>{
      const col=[.715,.691,.638],w=Math.hypot(q[0]-p[0],q[1]-p[1])*u;
      const at=([a,b],v)=>[a,v,b];
      tile.quad(at(p,H),at(q,H),at(q,Y),at(p,Y),n,[[0,0],[w,0],[w,.246],[0,.246]],col);
    };
    side([X,Z],[X,north],[1,0,0]);
    side([1151.71,Z],[X,Z],[0,0,1]);
    side([X,north],[x,north],[0,0,-1]);
    side([1151.71,z],[1151.71,Z],[-1,0,0]);
  }
}

// Rounded clipped island. The 2017 views show both short pruned stems
// and fuller curved fronds above a continuous dark hedge.
function median(e){
  const {box,cyl,ground,buf,walls,compact}=e;
  const hedge=buf('hedge',1164,55),cap=buf('plain',1164,55);
  const x=1163.86,z=46.73,Z=65.62;
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  const edges=[];
  for(let i=0;i<=10;i++){
    const t=Math.PI*i/10;
    edges.push([x-1.433*Math.cos(t),Z+1.433*Math.sin(t)]);
  }
  for(let i=0;i<=10;i++){
    const t=Math.PI*i/10;
    edges.push([x+1.433*Math.cos(t),z-1.433*Math.sin(t)]);
  }
  for(let i=0;i<edges.length;i++){
    const a=edges[i],b=edges[(i+1)%edges.length];
    const u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v),n=[-v/l,0,u/l];
    walls.push([...a,...b]);
    const point=([a,b],t,h)=>{
      const X=a-t*n[0],Y=b-t*n[2];
      return [X,ground(X,Y)+h,Y];
    };
    const length=l*.69;
    const side=(B,inset,h,H,c)=>B.quad(point(a,inset,h),point(b,inset,h),point(b,inset,H),
      point(a,inset,H),n,[[0,0],[length,0],[length,.46],[0,.46]],c);
    side(cap,0,.062,.297,[.521,.481,.425]);
    cap.quad(point(a,0,.297),point(b,0,.297),point(b,.091,.297),point(a,.091,.297),
      [0,1,0],uv,[.541,.521,.475]);
    side(hedge,.063,.288,.724,[.749,.896,.656]);
  }
  // Reuse the perimeter samples for the top so the curved hedge
  // ends do not clip the tarmac or leave open triangles at the turn.
  const crown=(u,v)=>[u,ground(u,v)+.724,v];
  const top=(p,q,r,s)=>hedge.quad(p,q,r,s,[0,1,0],
    [p,q,r,s].map(([x,,z])=>[x*.787,z*.787]),[.687,.803,.543]);
  for(let i=0;i<16;i++){
    const a=z+(Z-z)*i/16,b=z+(Z-z)*(i+1)/16;
    top(crown(x-1.37,a),crown(x-1.37,b),crown(x+1.37,b),crown(x+1.37,a));
  }
  for(const d of [-1,1])for(let j=0;j<5;j++){
    const p=(u,k)=>crown(x+u*1.37*Math.cos(k*Math.PI/10),
      (d>0?Z:z)+d*1.37*Math.sin(k*Math.PI/10));
    if(j<4)top(p(-d,j),p(-d,j+1),p(d,j+1),p(d,j));
    else{
      const k=hedge.nv;
      for(const [X,Y,V] of [p(-d,j),p(-d,5),p(d,j)])
        hedge.v(X,Y,V,0,1,0,X*.787,V*.787,.687,.803,.543);
      hedge.tri(k,k+1,k+2);
    }
  }
  for(let j=0;j<9;j++){
    const b=46.98+2.272*j,X=x+Math.cos(j*5.7)*.184,Y=ground(X,b)+.682;
    const height=1.109+.241*Math.cos(j*9);
    cyl('plain',X,Y,b,.152,height,'#4b3825',9,.213);
    for(let i=0;i<5;i++)cyl('plain',X,Y+i*height/5,b,.158+i*.011,.091,'#6c4c34',9,.175+i*.012);
    if(j===1||j===5)continue;
    const leaves=compact?20:26;
    for(let i=0;i<leaves;i++){
      const theta=i*2.399+j*1.35,c=Math.cos(theta),s=Math.sin(theta),L=1.17+.282*Math.cos(i*1.898);
      const p=(t,d)=>{
        const side=(.027+.098*Math.sin(t*Math.PI)-.021*t)*d;
        return [X+L*t*c+s*side,Y+height-.023+(.689+.278*Math.sin(i*2))*t*(2.492-2.97*t)+.257*t*Math.sin(i*4.28)-.076*Math.abs(d),
          b+L*t*s-c*side];
      };
      const col=[.041+.018*c,.098+.052*s,.023+.012*c];
      for(let k=0;k<4;k++){
        const leaf=[p(k/4,-1),p((k+1)/4,-1),p((k+1)/4,1),p(k/4,1)];
        cap.quad(...leaf,[0,1,0],uv,col);
        cap.quad(...leaf.reverse(),[0,-1,0],uv,col);
        if(k===3||compact&&i%2)continue;
        for(const d of [-1,1]){
          const t=.126+.241*k;
          const p0=p(t,d*.788),p1=p(t+.178,d*1.714),p2=p(t+.239,d*1.444),p3=p(t+.119,d*.785);
          const part=d<0?[p0,p1,p2,p3]:[p3,p2,p1,p0];
          cap.quad(...part,[0,1,0],uv,col);
        }
      }
    }
  }
}

function fixtures(e,y){
  const {box,cyl,ground,solid}=e;
  // Bin row on the corner. Keep both pavement and pedestrian arm open.
  for(let j=0;j<4;j++){
    const x=1155.75+.742*j,z=74.87-j*.274,h=ground(x,z)+.118;
    const colour=j===3?'#185187':'#343534';
    box('plain',x,h,z,.505,.904,.612,colour,.154);
    box('plain',x,h+.897,z,.546,.087,.659,colour,.154);
    // The four pale cards have a coloured header, not legible text.
    box('plain',x+.048,h+.474,z+.306,.267,.236,.027,'#e8e6ce',.154);
    box('plain',x+.049,h+.687,z+.308,.268,.072,.027,j===3?'#396493':'#21705a',.154);
    solid(x,z,.539,.645);
  }
  // Sale board and red entry mat. The small advertising copy is illegible.
  const X=east+.779;
  const Z=63.338,print=e.buf('plain',X,Z);
  box('plain',X,y+.195,Z,.085,1.638,1.023,'#b63566');
  for(const side of [-1,1])box('plain',X,y,Z+.514*side,.06,1.84,.025,'#c7c6bd');
  box('plain',X+.053,y+.36,Z,.039,1.08,.987,'#f5eee2');
  // Flat ink on the east face. Group products above short price bars.
  const stamp=(u,v,w,h,c)=>{
    const pt=(a,b)=>[X+(v<1.44?.081:.05),y+v+b,Z-u-a];
    print.quad(pt(0,0),pt(w,0),pt(w,h),pt(0,h),[1,0,0],
      [[0,0],[1,0],[1,1],[0,1]],e.lin(c));
  };
  const inks=['#966048','#589268','#735679','#eba748','#53709e','#ca524e'];
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
    const u=(i-2.5)*.16,v=.389+j*.173,k=(i*5+j*j+j*3)%7;
    stamp(u-.026-.005*k,v+.032,.052+.01*k,.112-.007*k,inks[k%6]);
    stamp(u-.053,v,.106,.017,k%2?'#b44457':'#665455');
  }
  for(const side of [-1,1]){
    stamp(.281*side-.114,1.55,.228,.028,'#ffe7cd');
    stamp(.281*side-.075,1.61,.15,.024,'#fff1d6');
    stamp(.062*side-.042,1.512,.084,.207,side<0?'#f9ce7c':'#f9ebc1');
  }
  solid(X,Z,.14,1.034);
  for(const z of [60.032,62.82]){
    cyl('plain',east+.316,y,z,.155,.382,'#497145',10,.228);
    cyl('hedge',east+.316,y+.33,z,.34,.472,[1.187,1.372,.651],9,.19);
    solid(east+.316,z,.368,.406);
  }
}

export function funingCourt(e,y){
  platform(e,y);
  median(e);
  fixtures(e,y);
  const colours=[[.116,.086,.072],[.219,.237,.286],[.547,.497,.453],[.36,.037,.018]];
  const items=[];
  for(const [i,z] of [58.81,59.897,60.963,62.049,63.165].entries())
    items.push({k:5,x:1161.29,z,s:1.29+(i%3)*.22,c:colours[i%4]});
  for(const [i,x] of [1157.151,1158.214,1159.357].entries())
    items.push({k:5,x,z:42.589,s:.132+i*.102,c:colours[3-i]});
  for(const [x,z] of [[1136.04,44.5],[1135.93,53.41],[1135.81,63.59]])
    items.push({k:0,x,z,s:1.157});
  return items;
}

// A shallow yellow crosshatch at the arcade kerb. End clear of the
// speed table to the east and follow the surveyed slope of road 4.
export function funingHatch({ground,buf,lin},road,lift){
  const [x,z]=road.p[6],[X,Z]=road.p[7];
  const b=buf('white',1146,77),colour=lin('#d6ad47');
  const p=(a,d)=>{
    const y=z+(Z-z)*(a-x)/(X-x)-d;
    return [a,ground(a,y)+lift+.013,y];
  };
  function line(a,d,c,D){
    const s=.035/Math.hypot(c-a,D-d),u=(D-d)*s,v=(a-c)*s;
    b.quad(p(a+u,d+v),p(c+u,D+v),p(c-u,D-v),p(a-u,d-v),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],colour);
  }
  for(let a=1138;a<1154;a++){
    line(a,4.09,a+1,4.87);
    line(a,4.87,a+1,4.09);
    if(a%2===0)for(const d of [4.09,4.87])line(a,d,a+2,d);
  }
}

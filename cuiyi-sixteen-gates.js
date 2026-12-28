// Ground-floor access on the two sides of 绿怡十六街. The eastern three
// pairs keep their entrances on the footway beyond the south elevation.
import {casementWing,casementPatio,diamondRail} from './cuiyi-casements.js';
import {sixteenLaundry} from './cuiyi-laundry.js';
import {planDiewuDoors} from './diewu-doors.js';
import {qingluDoors} from './qinglu-doors.js';

// Only the numbers read in the street frames. West is to the viewer's
// left when looking at the odd-numbered thresholds from the road.
const numbers=new Map([[-100.95,['27','25']],[14.45,['11','9']],[46.55,['7','5']],[78.55,['3']]]);
const strokes={
  1:[[.12,.76,.48,1,.48,0],[.1,0,.86,0]],
  2:[[0,.72,.16,.95,.46,1,.79,.95,.95,.77,.87,.54,0,0,1,0]],
  3:[[0,.9,.33,1,.75,.95,.92,.78,.8,.58,.4,.51,.8,.45,.98,.25,.84,.06,.38,0,0,.1]],
  5:[[.94,1,.14,1,.05,.54,.56,.62,.9,.49,.98,.29,.88,.11,.55,0,.16,.04,0,.18]],
  6:[[.8,1,.4,.9,.1,.68,0,.32,.14,.08,.53,0,.83,.1,1,.32,.86,.53,.52,.62,0,.46]],
  7:[[0,1,1,1,.29,0]],
  9:[[.92,.51,.44,.4,.12,.47,0,.7,.14,.94,.45,1,.82,.93,.98,.7,.87,.36,.68,.1,.27,0]]
};
const uv=[[0,0],[1,0],[1,1],[0,1]];
// Small relief lettering in the existing batch, without a sign texture.
function digits(W,x,y,z,label,h,ink,north=false){
  const Q=W.buf('white',x,z),color=W.lin(ink);
  const p=(u,v)=>[x+u*h*(north?-1:1),y+v*h,z];
  for(const [k,d] of [...label].entries()){
    const start=.91*(k-(label.length-1)/2)-.319;
    for(const row of strokes[d])for(let j=2;j<row.length;j+=2){
      const a=start+.638*row[j-2],b=row[j-1],c=start+.638*row[j],e=row[j+1];
      const r=.068/Math.hypot(c-a,e-b),u=r*(b-e),v=r*(c-a);
      Q.quad(p(a-u,b-v),p(c-u,e-v),p(c+u,e+v),p(a+u,b+v),[0,0,north?-1:1],uv,color);
    }
  }
}
const signX=x=>Math.round(x*100)/100;
function plinth({buf,lin},x,y,X,Y,z){
  const stone=buf('plain',x,z),top=lin('#eee8d8'),face=lin('#d5d0be');
  const p=(t,h,d)=>[x+t*(X-x),y+t*(Y-y)+h,z+d],s=Math.sign(X-x);
  for(const side of [-1,1]){
    const u=side*.091,q=[p(0,-.29,u),p(1,-.29,u),p(1,.327,u),p(0,.327,u)];
    stone.quad(...(side===s?q:q.reverse()),[0,0,side],uv,face);
  }
  const q=[p(0,.327,-.091),p(0,.327,.091),p(1,.327,.091),p(1,.327,-.091)];
  stone.quad(...(s>0?q:q.reverse()),[0,1,0],uv,top);
}
function gates(W,{p,lo,walkup:e},axis,edge,road){
  const fifteen=road===597;
  const {ground,box,walls,buf}=W;
  const {x,y,z,nz}=e;
  const a=axis(x),parking=fifteen?nz>0:nz<0,front=a-nz*(parking?edge(x):2.3);
  const depth=Math.abs(z-front),offset=Math.min(2.12,depth-.96);
  const mid=z+nz*offset;
  const near=Math.min(...p.map(q=>q[0])),far=Math.max(...p.map(q=>q[0]));
  const green=road===595&&nz<0&&x>75;
  const screen=green||road===598&&(nz>0&&x< -8||nz<0&&x>34&&x<55);
  if(road===598)for(const [j,t] of (numbers.get(signX(x))||[]).entries()){
    if(nz>0)digits(W,x+(j?1.165:-1.165),y+2.637,z+1.463,t,.13,'#312b27');
  }
  const iron=buf('walkupIron',x,z),tint=[.036,.034,.027];
  for(const side of [-1,1]){
    const from=x+side*1.54,to=side>0?far-.21:near+.21;
    if(road===598&&nz<0&&x===78.25&&side>0&&p.slice(5,8).join()==='91.5,-488.8,84.4,-488.8,84.4,-490.2'){
      sixteenLaundry(W,lo,from,to,mid);
      continue;
    }
    const i=(e.edge+side*2*nz+p.length)%p.length;
    const wing=road===598&&p.length===16?casementWing(p[i],p[(i+1)%p.length]):undefined;
    if(wing)casementPatio(W,wing,lo,mid,from,z);
    const count=Math.ceil(Math.abs(to-from)/2.91);
    for(let j=0;j<=count;j++){
      const X=from+(to-from)*j/count,Y=ground(X,mid),h=j?1.56:1.84,w=j?.25:.34;
      box('plain',X,Y-.18,mid,w,h+.18,w,'#e6e3d9');
      box('white',X,Y+h,mid,w+.09,.078,w+.09,'#f5efdd');
      if(!j)continue;
      const x0=X-(to-from)/count,y0=ground(x0,mid),l=Math.abs(X-x0),m=(X+x0)/2;
      plinth(W,x0,y0,X,Y,mid);
      if(screen){
        box('white',m,(Y+y0)*.5+.28,mid-nz*.057,l,1.17,.018,green?'#23553e':x>0?'#294d86':x< -82?'#a6b6b2':'#235950');
      }
      const row=[[x0,y0+.29,mid],[X,Y+.29,mid],[X,Y+1.52,mid],[x0,y0+1.52,mid]];
      if(wing)diamondRail(W,x0,y0,X,Y,mid,nz);
      else iron.quad(...(side*nz>0?row:row.reverse()),[0,0,nz],[[0,0],[l/.988,0],[l/.988,1],[0,1]],tint);
      walls.push([x0,mid,X,mid]);
      if(depth-offset>1.22||road===598&&x> -22&&x< -13)
        box('hedge',m,ground(m,mid+nz*.322)-.085,mid+nz*.322,l,.51,.415,[.56,.65,.49]);
    }
  }
  // Flared ends meet the short openings in the kerbs. Tile joints use
  // the same world scale on both banks, regardless of the porch grade.
  const start=1.325,end=depth+.065,n=Math.ceil((end-start)/.27);
  const Q=buf('white',x,z),tile=W.lin('#cab391'),tint2=W.lin('#c6ab87'),seam=W.lin('#877459');
  const point=(u,d,h)=>{
    const X=x+nz*u*(.93+.195*Math.max(0,1-(end-d)/.51)),Z=z+nz*d;
    return [X,ground(X,Z)+h,Z];
  };
  for(let j=0;j<n;j++){
    const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n;
    for(const side of [-1,1]){
      const sides=[point(side,a,-.15),point(side,a,.14),point(side,b,.14),point(side,b,-.15)];
      Q.quad(...(side>0?sides:sides.reverse()),[side*nz,0,0],uv,seam);
    }
    for(let k=0;k<8;k++){
      const l=k*.25-1,r=l+.238;
      Q.quad(point(l,a,.137),point(l,b,.137),point(r+.012,b,.137),point(r+.012,a,.137),[0,1,0],uv,seam);
      Q.quad(point(l,a,.144),point(l,b-.009,.144),point(r,b-.009,.144),point(r,a,.144),[0,1,0],uv,
        (k+3*j)%5?tile:tint2);
    }
  }
}

export function sixteenEntrances(W,axis,edge){
  return courtEntrances(W,axis,edge,598);
}

export function courtEntrances(W,axis,edge,road){
  const homes=W.tops.filter(t=>t.walkup&&t.cuiyi?.roadIndex===road);
  const links=[];
  for(const t of W.tops){
    const site=t.cuiyi,i=site?.courtEdge;
    if(i==null)continue;
    const face=site.faces.find(f=>f.edge===i&&f.roadIndex===road);
    if(face)links.push({p:t.p,lo:t.lo,cuiyi:{...site,...face,frontEdge:i,frontEdges:[i]}});
  }
  if(links.length){
    planDiewuDoors(links,W);
    qingluDoors(links,W);
  }
  const entries=homes.concat(links.filter(t=>t.walkup));
  for(const t of entries)gates(W,t,axis,edge,road);
  return entries;
}

import {seventeenFront,seventeenWing,seventeenRail} from './cuiyi-seventeen-front.js';
import {eastPatio,pebbleGarden} from './cuiyi-sixteen-terraces.js';
import {sixteenFront,sixteenShade} from './cuiyi-sixteen-west.js';
import {porchNumber} from './cuiyi-porch.js';
// Ground-floor access on the two sides of 绿怡十六街. The eastern three
// pairs keep their entrances on the footway beyond the south elevation.
import {casementWing,casementPatio,diamondRail} from './cuiyi-casements.js';
import {sixteenLaundry} from './cuiyi-laundry.js';
import {planDiewuDoors} from './diewu-doors.js';
import {qingluDoors} from './qinglu-doors.js';

// Only the numbers read in the street frames. West is to the viewer's
// left when looking at the odd-numbered thresholds from the road.
const numbers=new Map([[14.45,['11','9']],[46.55,['7','5']],[78.55,['3']]]);
const uv=[[0,0],[1,0],[1,1],[0,1]];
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
function gates(W,{p,cuiyi,lo,walkup:e},axis,edge,road){
  const fifteen=road===597;
  const {ground,box,walls,buf}=W;
  const {x,z,nz}=e;
  const a=axis(x),parking=fifteen?nz>0:nz<0,front=a-nz*(parking?edge(x):2.3);
  const depth=Math.abs(z-front),offset=Math.min(2.12,depth-.96);
  const mid=z+nz*offset;
  const near=Math.min(...p.map(q=>q[0])),far=Math.max(...p.map(q=>q[0]));
  const green=road===595&&nz<0&&x>75||road===598&&nz<0&&Math.abs(x+73.6)<.01;
  const screen=green||road===598&&(nz>0&&x< -8||nz<0&&x>34&&x<55);
  if(road===598)for(const [j,t] of (numbers.get(signX(x))||[]).entries()){
    if(nz>0)porchNumber(buf,e,j,t);
  }
  const west=sixteenFront(p,cuiyi,e),south=road===599&&seventeenFront(p,cuiyi,e);
  if(west?.owner===49)sixteenShade(W,lo,mid);
  const iron=buf('walkupIron',x,z),tint=[.036,.034,.027];
  for(const side of [-1,1]){
    const from=x+side*1.54,to=side>0?far-.21:near+.21;
    if(road===598&&nz<0&&x===78.25&&side>0&&p.slice(5,8).join()==='91.5,-488.8,84.4,-488.8,84.4,-490.2'){
      sixteenLaundry(W,lo,from,to,mid);
      continue;
    }
    const i=(e.edge+side*2*nz+p.length)%p.length;
    const wing=road===598&&p.length===16?casementWing(p[i],p[(i+1)%p.length]):undefined;
    if(wing?.length===2)casementPatio(W,wing,lo,mid,from,z);
    else if(wing)eastPatio(W,wing,lo,mid,from,to,z,p[i],p[(i+1)%p.length]);
    if(west?.owner===46&&side===1)pebbleGarden(W,lo,mid,from,to,z);
    const blue=wing==='sw50',silver=wing==='sw51'||wing==='se51';
    const gold=wing==='nw44'?[.68,.443,.087]:undefined;
    const count=Math.ceil(Math.abs(to-from)/2.91);
    for(let j=0;j<=count;j++){
      const X=from+(to-from)*j/count,Y=ground(X,mid),h=j?1.56:1.84,w=j?.25:.34;
      box('plain',X,Y-.18,mid,w,h+.18,w,'#e6e3d9');
      box('white',X,Y+h,mid,w+.09,.078,w+.09,'#f5efdd');
      if(!j)continue;
      const x0=X-(to-from)/count,y0=ground(x0,mid),l=Math.abs(X-x0),m=(X+x0)/2;
      plinth(W,x0,y0,X,Y,mid);
      if(blue){
        // Low striped privacy sheet on the uphill terrace, below the iron diamonds.
        for(let k=0;k<16;k++){
          const xx=x0+(X-x0)*(k+.5)/16;
          box('white',xx,lo-.139,mid+.052,l/16,.824,.016,k%2?'#265795':'#2964aa');
        }
      }else if(silver){
        box('white',m,lo-.123,mid+.05,l,.947,.017,'#c4baac');
      }else if(screen&&!(west?.owner===46&&side===1)){
        box('white',m,(Y+y0)*.5+.28,mid-nz*.057,l,1.17,.018,green?'#23553e':x>0?'#294d86':x< -82?'#a6b6b2':'#235950');
      }
      const row=[[x0,y0+.29,mid],[X,Y+.29,mid],[X,Y+1.52,mid],[x0,y0+1.52,mid]];
      const fence=seventeenWing(south,i);
      if(wing||west||fence)diamondRail(W,x0,y0,X,Y,mid,nz,gold);
      else iron.quad(...(side*nz>0?row:row.reverse()),[0,0,nz],[[0,0],[l/.988,0],[l/.988,1],[0,1]],tint);
      if(fence&&(fence!=='sw901'||j===1))seventeenRail(W,fence,x0,X,mid);
      walls.push([x0,mid,X,mid]);
      if(depth-offset>1.22||road===598&&x> -22&&x< -13&&side<0)
        box('hedge',m,ground(m,mid+nz*.322)-.085,mid+nz*.322,l,.51,.415,[.56,.65,.49]);
    }
  }
  porchTiles(W,x,z,nz,depth);
}

export function porchTiles(W,x,z,nz,depth){
  const {buf,ground}=W;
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

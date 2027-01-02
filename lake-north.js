import {lakeMirror} from './luyi-mirror.js';
import {canopies,shades} from './lake-canopies.js';
import {lakeDirectory} from './lake-directory.js';
export {shadeRadius,shades} from './lake-canopies.js';
import {northTrail,northLink,trailShade,bicycleBoard} from './lake-north-trail.js';
// Northern shore of 祈福湖. Measure across the two clearings at each z
// station, and along x for the narrower footpath between them.
const east=[
  [374.77,411.61,415.49],[377.1,411.63,415.53],[381.3,411.9,415.93],
  [383.4,411.85,419.2],[385.1,409.21,422.36],[388,407.32,424.86],
  [391.41,406.73,425.54],[393.06,406.95,425.17],[395.4,409.35,422.67],
  [397.5,412.6,418.12],[398,414.3,416.4]
];
const west=[
  [389.04,383.5,386.2],[390,381.24,388.91],[392,379.41,390.57],
  [394.9,378.84,391.46],[397.68,379.82,393.91],[399.56,380.63,394.56],
  [403,380.71,394.32],[405.85,382.36,394.13],[408,382.94,395.47],[409.71,384.15,397.2],
  [411.22,388.28,398.73],[414.93,388.95,399.65]
];
const path=[
  northTrail.at(-1),[364,393.98,397.27],[372.45,394.05,397.34],
  [377.34,393.32,396.65],[381,393.05,396.31],[389.8,394.1,397.82],
  [397.24,393.23,396.71],[403.45,391.88,395.24],[409.03,390.91,394.38]
];
const clamp=t=>Math.min(1,Math.max(0,t));
function inside(rows,d,u,p){
  if(d<rows[0][0]-p||d>rows.at(-1)[0]+p)return false;
  for(let i=1;i<rows.length;i++){
    const [D,L,R]=rows[i];
    if(d>D&&i<rows.length-1)continue;
    const [a,l,r]=rows[i-1],t=clamp((d-a)/(D-a));
    return u>=l+t*(L-l)-p&&u<=r+t*(R-r)+p;
  }
  return false;
}
export function northPaving(x,z,pad=0){
  if(x<278.86-pad||x>425.54+pad||z<374.77-pad||z>414.93+pad)return false;
  if(x<359.7+pad&&inside(northTrail,x,z,pad))return true;
  return inside(east,z,x,pad)||inside(west,z,x,pad)||inside(path,x,z,pad);
}
export function northFloor(x,z,ground,level){
  const g=ground(x,z);
  if(x<296)return g+.06+.069*clamp((x-280)/16);
  if(z<380)return g+.129+.142*clamp((380-z)/3.2);
  // Carry the lower terrace on a retaining wall to the mapped shore.
  return Math.max(g+.129,level+1.06-.018*clamp((z-405)/8));
}
const tau=2*Math.PI,ivory='#efe5ce',sand='#ad967e',wood='#765039',bronze='#5b5445';
function terrace({buf,ground,lin,items,mats},floor){
  const pave=buf('pave',388,402),stone=buf('plain',388,402);
  const colour=['#c7b496','#ccb998','#cdb89a','#d2bc9f','#bc9a73','#e3d0ad','#8d7156','#d8c9ac','#5fa9a0','#fff8de','#f4eccc','#a39b80'].map(lin);
  // Reuse each row corner while the tile finish stays continuous.
  // Index 12 is the darker outer course of the pale border.
  function vertex(p,k,f=1){
    if(p.finish===k)return p.index;
    const [x,y,z]=p,[r,g,b]=colour[k];
    const s=f*(.68+.32*clamp((Math.hypot(x-387.8,z-402.7)-2)/3));
    p.finish=k;
    return p.index=pave.v(x,y,z,0,1,0,x*.57,z*.57,r*s,g*s,b*s);
  }
  colour.push(colour[7].map(v=>v*.8));
  function tile(a,b,c,d,k,f=1){
    const A=vertex(a,k,f),B=vertex(b,k,f),C=vertex(c,k),D=vertex(d,k);
    pave.tri(A,B,C,A,C,D);
  }
  for(const rows of [path,east,west]){
    const along=rows===path;
    for(let i=1;i<rows.length;i++){
      const [a,l,r]=rows[i-1],[d,L,R]=rows[i];
      // This entire span sits 9 mm under the western clearing.
      if(along&&a===381&&d===389.8)continue;
      const steps=Math.ceil((d-a)/.69),n=Math.ceil(Math.max(r-l,R-L)/1.15);
      const row=t=>{
        const lo=l+t*(L-l),hi=r+t*(R-r),v=a+t*(d-a);
        const at=u=>{
          const [x,z]=along?[v,u]:[u,v];
          return [x,floor(x,z)+(along?-.009:0),z];
        };
        const p=[lo,lo+.19,lo+.27,...Array.from({length:n+1},(_,j)=>lo+.37+j*(hi-lo-.74)/n),
          hi-.27,hi-.19,hi].map(at);
        return p;
      };
      let p=row(0);
      for(let j=1;j<=steps;j++){
        const q=row(j/steps);
        for(let k=1;k<p.length;k++){
          const edge=Math.min(k,p.length-k);
          const field=rows===east?(q[k][2]<393.06?4:5):(i+j+Math.floor(k/3))%4;
          const tint=edge===1?12:edge===2?6:edge===3?7:field;
          tile(p[k-1],p[k],q[k],q[k-1],tint);
        }
        for(const dir of [-1,1]){
          const k=dir<0?0:p.length-1,A=p[k],B=q[k],dx=B[0]-A[0],dz=B[2]-A[2];
          const low=([x,,z])=>[x,ground(x,z)-.07,z],m=(along?-dir:dir)/Math.hypot(dx,dz);
          stone.quad(A,B,low(B),low(A),[dz*m,0,-dx*m],[[0,1],[1,1],[1,0],[0,0]],colour[0],undefined,[.89,.89,.43,.43]);
          if(!items||j%2!==1||A[2]<381||A[2]>402.5)continue;
          const x=A[0]+dz*m*.58,z=A[2]-dx*m*.58;
          if(!northPaving(x,z,.38))items.push({x,z,k:2,s:.64+.16*Math.sin(x*z),azimuth:x+z,c:[.84,.9,.58]});
        }
        p=q;
      }
    }
  }
  // Close the three exposed ends of the paving, including the high
  // front face beyond the last terrain sample before the shoreline.
  for(const [rows,normal] of [[east,[0,0,1]],[west,[0,0,1]],[path,[-1,0,0]]]){
    const along=rows===path,[d,l,r]=along?rows[0]:rows.at(-1);
    const end=u=>{
      const [x,z]=along?[d,u]:[u,d];
      return [x,floor(x,z)-(along?.009:0),z];
    };
    const low=([x,,z])=>[x,ground(x,z)-.07,z],a=end(l),b=end(r);
    stone.quad(a,b,low(b),low(a),normal,[[0,1],[r-l,1],[r-l,0],[0,0]],
      colour[0],undefined,[.86,.86,.38,.38]);
  }
  // Flush blue-green inlay at the outer edge of each pale circular pad.
  // Leave breaks where the through walk passes the three columns.
  for(const [x,z] of shades)for(let i=0;i<32;i++){
    const point=(j,r)=>{
      const u=x+r*Math.cos((i+j)*tau/32),v=z+r*Math.sin((i+j)*tau/32);
      return [u,floor(u,v)+.018,v];
    };
    const [u,,v]=point(.5,2.74);
    const approach=v<402.7?387.8+.30*(v-402.7):387.8+.36*(v-402.7);
    // The film shows a channel about a pace wide curling round each pad.
    // Stone slabs bridge it where the through walk passes the columns.
    const open=Math.abs(u-approach)<1.25;
    const water=mats?.northPool&&!open;
    for(const [a,b,k] of [[.5,2.02,9+i%2],[2.02,2.12,open?7:9],
      [2.12,2.92,open?5:8],[2.92,3.02,open?7:11]]){
      // Contact shade at the drum foot and the inner lip of the channel.
      const f=a===.5?.62:k===8?.54:1;
      if(k===8&&water){
        const pool=buf('northPool',x,z),q=[[0,a],[.5,a],[1,a],[1,b],[.5,b],[0,b]].map(([j,r])=>point(j,r));
        const first=pool.nv;
        q.forEach(([u,h,v],j)=>{const s=(j<3?.52:.95)+.06*Math.sin(u*3+v*2);pool.v(u,h,v,0,1,0,u/2.94,v/2.94,s*.8,s,s*1.08)});
        for(const [A,B,C] of [[0,1,4],[0,4,5],[1,2,3],[1,3,4]])pool.tri(first+A,first+B,first+C);
        continue;
      }
      tile(point(0,a),point(1,a),point(1,b),point(0,b),k,f);
    }
  }
}

export {east as northEntrance,west as northTerrace,path as northPath};
function fittings({V,beam,box,walls,cyl,buf,lin},floor){
  const bars=buf('metal',394,414),iron=lin(bronze);
  // The southern apron flares into a short lookout against the water.
  const rail=(a,b)=>{
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.75);
    const point=(i,h)=>{
      const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;
      return V(x,floor(x,z)+h,z);
    };
    walls.push([...a,...b]);
    for(let i=0;i<n;i++){
      const {x,y,z}=point(i,0);
      box('plain',x,y,z,.216,.27,.216,sand);
      box('white',x,y+.26,z,.125,.72,.125,ivory);
      beam('plain',point(i,-.92),point(i+1,-.92),.32,1.98,sand);
      for(const h of [.39,.94])beam('white',point(i,h),point(i+1,h),.094,.103,ivory);
      // Follow the straight rail between piers, even where the floor
      // changes grade. The bar ends are concealed inside the two rails.
      const end=point(i+1,0);
      for(let j=1;j<5;j++){
        const p=point(i+j/5,0),h=y+(end.y-y)*j/5,r=.0185;
        for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const q=(s,H)=>[p.x+r*(u-s*v),h+H,p.z+r*(v+s*u)];
          bars.quad(q(-1,.39),q(-1,.94),q(1,.94),q(1,.39),
            [u,0,v],[[0,0],[0,1],[1,1],[1,0]],iron);
        }
      }
    }
  };
  const edge=[[382.68,406.65],[383.07,408.01],[384.26,409.67],[388.43,411.17],[389.07,414.77],
    [399.48,414.77],[398.55,411.26],[395.34,408.11],[394.11,406.24]];
  edge.slice(1).forEach((b,i)=>rail(edge[i],b));
  const [X,Z]=edge.at(-1);
  box('white',X,floor(X,Z),Z,.14,.97,.14,ivory);
  // Short slatted seats frame the two clearings without blocking through movement.
  for(const [x,z,a] of [[383.35,390.83,.29],[389.42,392.74,-.88],[421.59,386.66,-.47],[422.27,394.15,.57]]){
    const p=(u,v,h)=>{
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z+v*Math.cos(a)-u*Math.sin(a);
      return V(X,floor(X,Z)+h,Z);
    };
    for(const u of [-.77,.77]){
      const A=p(u,0,0);
      cyl('plain',A.x,A.y,A.z,.135,.415,sand,8);
      beam('metal',p(u,-.231,.3),p(u,-.29,.88),.055,.074,bronze);
    }
    for(const v of [-.18,-.06,.06,.18])beam('plain',p(-1,v,.44),p(1,v,.44),.098,.064,wood);
    for(const h of [.66,.79])beam('plain',p(-1,-.25,h),p(1,-.25,h),.058,.097,wood);
    const A=p(-1,0,0),B=p(1,0,0);
    walls.push([A.x,A.z,B.x,B.z]);
  }
}
export function northShore(site,level){
  const floor=(x,z)=>northFloor(x,z,site.ground,level);
  terrace(site,floor);
  canopies(site,floor);
  fittings(site,floor);
  lakeDirectory(site);
  northLink(site,floor);
  trailShade(site,floor);
  bicycleBoard(site);
}

// West of the park plan, facing the north road. The old photo resolves
// the direction of the arrow but not the white lettering above it.
export function lakeDirections(site){
  const {box,ground,buf,lin,walls}=site;
  const x=413.5,z=376.3,y=ground(x,z)+.15;
  pathNotices(site);
  lakeMirror(site,411.78,z);
  walls.push([411.66,z+.17,411.81,z+.17],[x-.06,z,x+.06,z]);
  box('metal',x,y-.18,z,.077,2.13,.077,'#3d4044');
  box('plain',x,y+1.19,z,1.02,1.24,.068,'#192d50');
  const B=buf('plain',x,z),uv=[[0,0],[0,1],[1,1],[1,0]];
  function strip(a,b,w,h,c,tilt=0,d=.042){
    const p=(u,v)=>[x-u,y+v,z-d];
    B.quad(p(a,b),p(a+w,b+tilt),p(a+w,b+h+tilt),p(a,b+h),[0,0,-1],uv,lin(c));
  }
  // Sky, low green banks and a pale vertical feature above the arrow.
  // Keep the picture inside the top edge and off the navy backing.
  strip(-.411,2.046,.822,.299,'#bad0cc');
  strip(-.411,2.046,.822,.078,'#547e84',0,.046);
  strip(-.411,2.112,.416,.116,'#355840',.026,.05);
  strip(.128,2.094,.283,.101,'#284b39',-.024,.05);
  strip(.039,2.086,.061,.168,ivory,0,.05);
  strip(-.411,1.931,.822,.063,ivory);
  for(const b of [1.704,1.814])for(const a of [-.362,.031])strip(a,b,.331,.042,ivory);
  for(const a of [-.368,.022])strip(a,1.578,.343,.035,'#c99865');
  strip(-.21,1.385,.49,.056,'#edb163');
  for(const s of [-1,1])strip(-.27,1.386,.146,.052,'#edb163',s*.115);
}

// Two notices on the park side of the north walk, past the red mirror.
// The symbol inside the ring and the lettering are indistinct.
function pathNotices({box,ground,walls,buf,lin}){
  const z=380.94,green='#21493f',uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const tall of [false,true]){
    const x=tall?408.6:407.25,y=ground(x,z),w=tall?.94:.46,h=tall?.89:.289;
    const low=tall?.93:1.095,stone=buf('plain',x,z);
    const P=(u,v,d)=>[x-u,y+low+v,z-d];
    const front=(a,b,w,h,c,d=.03)=>stone.quad(P(a,b,d),P(a+w,b,d),P(a+w,b+h,d),P(a,b+h,d),[0,0,-1],uv,lin(c));
    box('plain',x,y-.07,z,tall?.072:.048,low+.08,.048,green);
    box('plain',x,y+low,z,w,h,.052,green);
    walls.push([x-.05,z,x+.05,z]);
    front(-w/2+.023,.023,w-.046,h-(tall?.146:.046),'#eeeadd');
    if(tall){
      for(let i=0;i<7;i++)front(-.376,.09+i*.084,i%3?.74:.61,.018,'#75807a',.035);
      front(-.224,.795,.448,.031,ivory,.035);
    }else{
      for(const b of [.089,.178])front(-.016,b,.187,.023,'#505858',.035);
      const point=(i,r)=>P(-.114+r*Math.cos(i*tau/12),.144+r*Math.sin(i*tau/12),.035);
      const red=lin('#a2383d');
      for(let i=0;i<12;i++)
        stone.quad(point(i,.086),point(i+1,.086),point(i+1,.066),point(i,.066),[0,0,-1],uv,red);
      stone.quad(P(-.178,.191,.036),P(-.063,.078,.036),P(-.051,.093,.036),P(-.166,.206,.036),[0,0,-1],uv,red);
    }
  }
}

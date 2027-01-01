import {lakeMirror} from './luyi-mirror.js';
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
function terrace({buf,ground,lin,items},floor){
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
    // Keep the inside margin under the solid plinth. The shallow
    // channel has a pale lip and a shaded outer bank except at entries.
    const open=Math.abs(u-approach)<1.25;
    for(const [a,b,k] of [[.5,2.25,9+i%2],[2.25,2.36,open?7:9],
      [2.36,2.79,open?5:8],[2.79,2.87,open?7:11]]){
      // Contact shade at the drum foot and the inner lip of the channel.
      const f=a===.5?.62:k===8?.54:1;
      tile(point(0,a),point(1,a),point(1,b),point(0,b),k,f);
    }
  }
}

export {east as northEntrance,west as northTerrace,path as northPath};
export const shadeRadius=3.01,shades=[[384.15,400.69],[390.8,399.9],[386.2,406.48]];
function pavilion({cyl,solid,buf,lin},floor){
  // May 2017. Three separate shallow metal discs, each carried by
  // one cream tiled drum flaring into a collar below a silver cone.
  for(const [x,z] of shades){
    const y=floor(x,z),eave=y+2.93;
    solid(x,z,1.1,1.1);
    cyl('metal',x,eave+.57,z,.43,.14,'#ad8465',16,.26);
    const stone=buf('plain',x,z),metal=buf('metal',x,z);
    const joint=lin('#b7aa91'),rib=lin('#edf2ee'),seam=lin('#7f6754');
    const skin=['#bacacb','#ced7d5','#bccacc','#d1d7d5'].map(lin);
    const point=(a,r,h)=>[x+r*Math.cos(a),eave+h,z+r*Math.sin(a)];
    // Open rings share the exact edges of the plinth, tiled drum and
    // collar. Shade the foot and the flare below the reflective rim.
    for(const [r,l,R,h,c,L,H] of [[.63,-3.02,.63,-2.8,sand,.56,.95],
      [.63,-2.8,.565,-2.8,sand,1,.85],[.565,-2.8,.565,-.47,ivory,.95,.79],
      [.565,-.47,.84,-.04,'#e5dac0',.8,.46]]){
      const start=stone.nv,t=Math.atan2(r-R,h-l),col=lin(c);
      for(let i=0;i<16;i++){
        const a=i*tau/16,f=Math.cos(t),j=start+2*i,k=start+2*((i+1)%16);
        for(const [p,y,d] of [[r,l,L],[R,h,H]])
          stone.v(...point(a,p,y),f*Math.cos(a),Math.sin(t),f*Math.sin(a),0,0,...col.map(v=>v*d));
        stone.tri(j,j+1,k,k,j+1,k+1);
      }
    }
    // The silver skin closes the roof. Share the copper rim vertices
    // between sectors, with a separate flat, lighter underside.
    const base=metal.nv,edge=lin('#a0765f'),soffit=lin('#cfb899');
    for(let i=0;i<32;i++){
      const a=i*tau/32,j=base+3*i,k=base+3*((i+1)%32);
      for(const h of [-.13,.021])
        metal.v(...point(a,shadeRadius,h),.8*Math.cos(a),h<0?-.6:.6,.8*Math.sin(a),0,0,...edge);
      metal.v(...point(a,shadeRadius,-.13),0,-1,0,0,0,...soffit);
      metal.tri(j,j+1,k,k,j+1,k+1);
      if(i>0&&i<31)metal.tri(base+2,j+2,k+2);
    }
    // Keep the roof surfaces with the permanent geometry when trim fades.
    function panel(B,a,b,r,h,R,H,col){
      const i=B.nv,m=(a+b)/2,s=(h-H)/(R-r),n=1/Math.hypot(1,s);
      for(const p of [point(a,r,h),point(b,r,h),point(b,R,H),point(a,R,H)])
        B.v(...p,s*n*Math.cos(m),n,s*n*Math.sin(m),p[0],p[2],...col);
      B.tri(i,i+1,i+2,i,i+2,i+3);
    }
    for(let i=0;i<32;i++){
      const a=i*tau/32,b=(i+1)*tau/32;
      panel(metal,a,b,.32,.62,shadeRadius,.021,skin[(i>>1)%4]);
      if(i%2)continue;
      panel(metal,a-.006,a+.006,.39,.628,2.99,.036,rib);
      const quad=(A,B,l,h)=>{
        const t=(A+B)/2;
        stone.quad(point(A,.569,l),point(A,.569,h),point(B,.569,h),point(B,.569,l),
          [Math.cos(t),0,Math.sin(t)],[[0,0],[0,1],[1,1],[1,0]],joint);
      };
      // Dark tapered seams fan out above the tile joints. The collar
      // widens from .565 to .84 over .43 m, ending inside the soffit.
      stone.quad(point(a-.012,.569,-.47),point(a-.057,.798,-.124),
        point(a+.057,.798,-.124),point(a+.012,.569,-.47),
        [.838*Math.cos(a),-.546,.838*Math.sin(a)],[[0,0],[0,1],[1,1],[1,0]],seam);
      quad(a-.01,a+.01,-2.8,-.47);
      for(let k=1;k<10;k++)quad(a,a+tau/16,-2.80+k*.234,-2.788+k*.234);
    }
  }
}

// West of the walk. The 2017 frame has a pale legend and a blue and
// green plan. Draw a small diagram from the lake outline in local metres.
function parkPlan({ground,box,walls,lin,buf}){
  const x=410.46,z=380.18,y=ground(x,z),B=buf('white',x,z);
  const block=(u,h,w,H,d,c)=>box('plain',x+u,y+h,z,w,H,d,c);
  for(const u of [-.65,.65]){
    block(u,-.2,.134,2.26,.154,wood);
    block(u,2.038,.146,.043,.166,bronze);
  }
  block(0,.681,1.24,1.22,.108,'#845536');
  walls.push([x-.715,z,x+.715,z]);
  const mark=(l,r,L,R,b,t,d,c)=>{
    const P=(u,h)=>[x-u,y+h,z-d];
    B.quad(P(l,b),P(r,b),P(R,t),P(L,t),[0,0,-1],[[0,0],[1,0],[1,1],[0,1]],lin(c));
  };
  const swatch=(a,h,w,H,d,c)=>mark(a,a+w,a,a+w,h,h+H,d,c);
  // The printed panel sits on the timber backing. Only its front shows.
  swatch(-.5755,.795,1.151,.914,.062,ivory);
  swatch(-.285,.832,.82,.831,.067,'#8cae6b');
  const edge=[[409,324,488],[454,283,499],[539,285,501],[556,283,522],
    [690,287,534],[744,285,572],[787,295,568],[810,329,534]];
  const X=v=>.128+(v-430)*.00178,Y=v=>1.24-(v-610)*.00176;
  for(let i=1;i<edge.length;i++){
    const [t,L,R]=edge[i-1],[b,l,r]=edge[i];
    mark(X(l),X(r),X(L),X(R),Y(b),Y(t),.073,'#468eb2');
  }
  const island=[[456,411,459],[498,386,477],[547,331,458],[565,334,505],[610,338,504],
    [640,327,453],[685,333,440],[714,373,406]];
  for(let i=1;i<island.length;i++){
    const [t,L,R]=island[i-1],[b,l,r]=island[i];
    mark(X(l),X(r),X(L),X(R),Y(b),Y(t),.078,'#80a157');
  }
  swatch(X(401),Y(400),.044,.044,.078,'#b43825');
  for(let i=0;i<6;i++){
    swatch(-.526,.926+i*.106,.048,.048,.071,['#336c50','#468eb2','#c8844f'][i%3]);
    swatch(-.443,.937+i*.106,.105,.023,.071,'#716b56');
  }
}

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
  pavilion(site,floor);
  fittings(site,floor);
  parkPlan(site);
  northLink(site,floor);
  trailShade(site,floor);
  bicycleBoard(site);
}

// West of the park plan, facing the north road. The old photo resolves
// the direction of the arrow but not the white lettering above it.
export function lakeDirections(site){
  const {box,ground,buf,lin,walls}=site;
  const x=408.15,z=378.45,y=ground(x,z);
  pathNotices(site);
  lakeMirror(site,406.43,z);
  walls.push([406.31,z+.17,406.46,z+.17],[x-.06,z,x+.06,z]);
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
    const x=tall?406.35:405.12,y=ground(x,z),w=tall?.94:.46,h=tall?.89:.289;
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

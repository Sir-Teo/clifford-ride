// East bank of 祈福湖. The small red roof and pale terrace recur in
// five aerials. Local v follows the southeast leg of walk 713. The
// roof section, fittings and structure below the canopy are estimates.
import {bakeGardenLight} from './garden-lighting.js';

const X=550.2,Z=697.8,L=Math.hypot(10.3,13.9),c=13.9/L,s=10.3/L;
const step=Math.PI/4,turn=Math.atan2(s,c);
export const lookoutPoint=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
// Row ends sit on the 24 cm wide coping just outside the main path.
const axis=14.3*c-8.5*s,join=axis-1.12;
export const lookoutName=['东岸观景亭','East bank pavilion'];
export const lookoutWalk=()=>[[axis,0],[0,0],[0,3.8],[2.14,6.1],[2.14,10.2]]
  .map(([u,v])=>lookoutPoint(u,v));
export const roofRadius=3.62;
const edge=[[-4,-1.66,1.66],[-1.66,-4,4],[-1,-4,join],[1.66,-4,join],
  [4,-1.66,join],[5.8,.14,join],[8.7,.14,join],[10.9,.14,4.18],[11.7,.94,3.38]];
export {edge as lookoutEdge};
const grade=v=>24.217-.0105*v;

export function lookoutFloor(x,z,margin=0){
  if(x<541||x>564||z<689||z>712)return;
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;
  if(v<edge[0][0]-margin||v>edge.at(-1)[0]+margin)return;
  let i=1;
  while(i<edge.length-1&&edge[i][0]<v)i++;
  const [a,l,r]=edge[i-1],[b,nextL,nextR]=edge[i],t=Math.min(1,Math.max(0,(v-a)/(b-a)));
  // The tyre crosses the coping before reaching the path mesh.
  const coping=r===join&&nextR===join?.12:0;
  if(u>=l+t*(nextL-l)-margin&&u<=r+t*(nextR-r)+coping+margin)return grade(v);
}

function landing({buf,lin,ground,walls,beam,box,V}){
  const flags=buf('pave',X,Z),stone=buf('plain',X,Z),rim=lin('#cfb890');
  const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0];
  const colours=['#a49178','#90836b','#99866a','#897b62','#a79780'].map(lin);
  const p=(u,v,h=0)=>{
    const [x,z]=lookoutPoint(u,v);
    return [x,grade(v)+h,z];
  };
  const point=([u,v],h=0)=>V(...p(u,v,h));
  // Only one side is open to the walk. Return the handrail round both
  // chamfered corners of the short lookout at the end of the paving.
  function side(a,b){
    const from=point(a),to=point(b),d=from.distanceTo(to);
    const n=[(to.z-from.z)/d,0,(from.x-to.x)/d];
    walls.push([from.x,from.z,to.x,to.z]);
    const count=Math.ceil(d/1.7);
    // The crag below the high side is nearly six metres deep. Break
    // the face into staggered courses and darken the joints and toe.
    const low=q=>[q.x,Math.min(q.y-.3,ground(q.x,q.z)-.87),q.z];
    let A=from,foot=low(A),drop=A.y-foot[1];
    for(let i=0;i<count;i++){
      const B=from.clone().lerp(to,(i+1)/count),end=low(B);
      drop=Math.max(drop,B.y-end[1]);
      stone.quad(A.toArray(),B.toArray(),end,foot,n,uv,lin('#514637'),undefined,[.84,.84,.31,.31]);
      box('white',A.x,A.y,A.z,.135,.91,.135,'#ede0c6',turn);
      box('plain',A.x,A.y+.88,A.z,.17,.08,.17,'#b19b7b',turn);
      A=B;foot=end;
    }
    const block=(u,h)=>{
      const q=from.clone().lerp(to,u/d);
      return [q.x+n[0]*.024,q.y-h,q.z+n[2]*.024];
    };
    const shade=h=>Math.max(.31,.92-.095*h);
    for(let j=0;j*.37+.15<drop;j++){
      const h=.15+j*.37,H=h+.352;
      const span=d/Math.ceil(d/.86);
      for(let k=0;k<Math.ceil(d/.86)+(j%2);k++){
        const u=(k-.5*(j%2))*span,l=Math.max(0,u)+.009,r=Math.min(d,u+span)-.009;
        stone.quad(block(l,h),block(r,h),block(r,H),block(l,H),n,uv,colours[(j*3+k)%5],
          undefined,[shade(h),shade(h),shade(H),shade(H)]);
      }
    }
    for(const [h,w,H,k] of [[-.07,.27,.18,'#d6c0a0'],[.35,.066,.072,'#eddcc3'],
      [.59,.058,.06,'#eddcc3'],[.89,.113,.095,'#79513b']])
      beam('plain',point(a,h),point(b,h),w,H,k);
  }
  // Share each row between adjacent paving strips, including the light samples.
  const paving=lin('#dfcaa8');
  for(const [i,[b,L,R]] of edge.entries()){
    for(let j=0;j<=5;j++){
      const u=L+j*(R-L)/5;
      const k=flags.v(...p(u,b),...up,u*.39,b*.39,...paving);
      if(i&&j)flags.tri(k-7,k-1,k,k-7,k,k-6);
    }
    if(!i)continue;
    const [a,l,r]=edge[i-1],q=[[l,a],[L,b],[R,b],[r,a]];
    for(const t of [0,1]){
      const A=t?r-.16:l,B=t?R-.16:L,off=.16;
      stone.quad(p(A,a,.009),p(B,b,.009),p(B+off,b,.009),p(A+off,a,.009),up,uv,rim);
    }
    if(i===1)side(q[0],q[3]);
    side(q[1],q[0]);
    if(r!==join||R!==join)side(q[3],q[2]);
    if(i===edge.length-1)side(q[2],q[1]);
  }
  const [x,z]=lookoutPoint(join,-1);
  box('white',x,grade(-1),z,.135,.91,.135,'#ede0c6',turn);
  box('plain',x,grade(-1)+.88,z,.17,.08,.17,'#b19b7b',turn);
  // Two concentric stone borders are flush with the fall of the terrace.
  for(const [r,R,col] of [[.68,.81,'#a37451'],[2.25,2.31,'#936953'],[2.31,2.46,'#cead86']]){
    const first=stone.nv,tint=lin(col);
    for(let i=0;i<32;i++){
      const u=Math.cos(step*i/4),v=Math.sin(step*i/4);
      for(const d of [r,R])stone.v(...p(d*u,d*v,.012),...up,d*u,d*v,...tint);
      const a=first+2*i,b=i===31?first:a+2;
      stone.tri(a,b,b+1,a,b+1,a+1);
    }
  }
}

function shelter(site,lamps){
  const {cyl,beam,solid,V,buf,lin,compact}=site;
  landing(site);
  const eave=grade(0)+3.12,wood='#774432',cream='#f4e2bd',base='#be966d';
  const point=(i,r,h=0)=>{
    const a=(i+.5)*step,[x,z]=lookoutPoint(r*Math.cos(a),r*Math.sin(a));
    return V(x,eave+h,z);
  };
  const skin=buf('plain',X,Z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const tile=['#b05136','#b95739','#c26242','#ab4b32'].map(lin);
  const ivory=buf('white',X,Z),plaster=lin(cream),sand=lin(base);
  const glass=site.mats?.lakeDownlight?buf('lakeDownlight',X,Z):ivory;
  // The upper edge sits inside the beam. The lens and bevel share a
  // perimeter with no internal lids blocking the recessed light.
  function downlight({x,y,z}){
    function band(mesh,r,h,R,H,col){
      const first=mesh.nv,tint=lin(col),slope=(R-r)/(h-H),k=1/Math.hypot(1,slope);
      for(let j=0;j<10;j++){
        const u=Math.cos(j*Math.PI/5),v=Math.sin(j*Math.PI/5);
        mesh.v(x+r*u,y+h,z+r*v,k*u,k*slope,k*v,0,0,...tint);
        mesh.v(x+R*u,y+H,z+R*v,k*u,k*slope,k*v,0,1,...tint);
        const a=first+j*2,b=j===9?first:a+2;
        mesh.tri(a,b,b+1,a,b+1,a+1);
      }
    }
    band(skin,.126,.023,.142,-.018,'#73583d');
    band(skin,.142,-.018,.109,-.029,'#ac885b');
    band(glass,.109,-.029,.089,-.048,'#ffecd3');
    const first=glass.nv,tint=lin('#fff2da');
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      glass.v(x+.089*Math.cos(a),y-.048,z+.089*Math.sin(a),0,-1,0,0,0,...tint);
      if(j>1)glass.tri(first,first+j-1,first+j);
    }
  }
  // The foot is set into the paving and the head meets the soffit.
  // Join matching rings without closing each piece inside the shaft.
  function column(x,y,z){
    let a=y-.02,r=.32;
    function band(b,h,R,col){
      const slope=(r-R)/(h-a),k=1/Math.hypot(1,slope),start=b.nv;
      for(let j=0;j<8;j++){
        const u=Math.cos(j*step),v=Math.sin(j*step);
        b.v(x+r*u,a,z+r*v,k*u,k*slope,k*v,0,0,...col);
        b.v(x+R*u,h,z+R*v,k*u,k*slope,k*v,0,1,...col);
        const m=start+2*j,n=j===7?start:m+2;
        b.tri(m,m+1,n+1,m,n+1,n);
      }
      a=h;r=R;
    }
    band(skin,y+.11,.32,sand);
    band(skin,y+.16,.28,sand);
    band(ivory,y+.39,.186,plaster);
    band(ivory,eave-.41,.151,plaster);
    band(ivory,eave-.38,.203,plaster);
    band(skin,eave-.17,.301,sand);
    band(ivory,eave-.13,.32,plaster);
    band(ivory,eave+.09,.32,plaster);
  }
  const courses=compact?5:10;
  const height=r=>.22+1.67*(1-r/roofRadius)**1.48;
  for(let i=0;i<8;i++){
    const {x,z}=point(i,2.74),y=lookoutFloor(x,z);
    solid(x,z,.49,.49,turn);
    column(x,y,z);
    for(const dir of [-1,1])
      beam('plain',point(i,2.74,-.73),point(i+dir*.32,2.56,-.1),.115,.144,wood);
    beam('plain',point(i,2.74),point(i+1,2.74),.34,.256,wood);
    const lamp=point(i+.5,2.53,-.144);
    lamps.push(lamp.toArray());
    downlight(lamp);
    beam('plain',point(i,.16),point(i,3.52),.123,.16,wood);
    const a=(i+1)*step-turn,nx=Math.cos(a),nz=Math.sin(a);
    // Mitre the fascia at each hip. The last strip meets the tile lip.
    const strip=(r,h,R,H,n,col)=>skin.quad(point(i,r,h).toArray(),point(i,R,H).toArray(),
      point(i+1,R,H).toArray(),point(i+1,r,h).toArray(),n,uv,lin(col));
    strip(.08,.09,3.52,.09,[0,-1,0],'#ae7953');
    strip(3.52,.09,3.52,.04,[-nx,0,-nz],'#823e2a');
    strip(3.52,.04,roofRadius,.04,[0,-1,0],'#823e2a');
    strip(roofRadius,.04,roofRadius,.102,[nx,0,nz],'#f0cb91');
    strip(roofRadius,.102,roofRadius,height(roofRadius)-.042,[nx,0,nz],'#823e2a');
    for(let j=0;j<courses;j++){
      const r=.21+(roofRadius-.21)*j/courses,R=.21+(roofRadius-.21)*(j+1)/courses;
      const f=(height(r)-height(R))/((R-r)*Math.cos(step/2)),k=1/Math.hypot(f,1);
      const P=(i,r,h=0)=>point(i,r,h+height(r)).toArray();
      skin.quad(P(i,r,-.041),P(i+1,r,-.041),P(i+1,R),P(i,R),[nx*f*k,k,nz*f*k],uv,tile[(i+3*j)%4]);
      skin.quad(P(i,R),P(i+1,R),P(i+1,R,-.042),P(i,R,-.042),[nx,0,nz],uv,lin('#873e2b'));
    }
    // Fold each hip over both adjoining pitches. Sink the edges below
    // the tile laps and close only the exposed end above the fascia.
    const cap=lin('#cf7652');
    function face(a,b,c,d){
      const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();
      skin.quad(a.toArray(),b.toArray(),c.toArray(),d.toArray(),n.toArray(),uv,cap);
    }
    let last;
    for(let j=0;j<=5;j++){
      const r=.21+(roofRadius-.21)*j/5;
      const row=[-.104,-.038,.038,.104].map(t=>{
        const h=height(r)+(Math.abs(t)<.05?.098:-.061);
        return point(i,r,h).lerp(point(i+Math.sign(t),r,h),Math.abs(t)/r);
      });
      if(last)for(let k=0;k<3;k++)face(last[k],last[k+1],row[k+1],row[k]);
      last=row;
    }
    face(...last);
  }
  cyl('plain',X,eave+.015,Z,.275,.17,wood,12);
  cyl('plain',X,eave+1.68,Z,.32,.25,'#a3482d',12,.17);
  cyl('plain',X,eave+1.91,Z,.145,.34,'#8b402d',12,.038);
}

export function lakeLookout(site){
  const lights=[],names={white:'lakeIvory',plain:'lakeStone',pave:'lakePave'};
  if(!Object.values(names).every(m=>site.mats?.[m]))return shelter(site,lights);
  // All three finishes share a 500 m cell with the boat landing.
  // Bake only this structure, leaving the landing's illumination intact.
  const ranges=Object.values(names).map(m=>{
    const batch=site.buf(m,X,Z);
    return [batch,batch.nv];
  });
  const local=fn=>(m,...args)=>fn(names[m]??m,...args);
  shelter({...site,box:local(site.box),cyl:local(site.cyl),beam:local(site.beam),buf:local(site.buf)},lights);
  for(const [batch,start] of ranges)bakeGardenLight(batch,lights,start);
}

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
  [394.9,378.84,391.46],[397.68,379.82,392.61],[399.56,381.58,393.94],
  [403,381.43,394.32],[405.85,382.36,394.13],[408,384.4,395.47],
  [411.22,388.28,398.73],[414.93,388.95,399.65]
];
const path=[
  [359.7,393.39,396.72],[364,393.98,397.27],[372.45,394.05,397.34],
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
  if(x<359.7-pad||x>425.54+pad||z<374.77-pad||z>414.93+pad)return false;
  return inside(east,z,x,pad)||inside(west,z,x,pad)||inside(path,x,z,pad);
}
export function northFloor(x,z,ground,level){
  const g=ground(x,z);
  if(z<380)return g+.129+.142*clamp((380-z)/3.2);
  // Carry the lower terrace on a retaining wall to the mapped shore.
  return Math.max(g+.129,level+1.06-.018*clamp((z-405)/8));
}
const tau=2*Math.PI,ivory='#efe5ce',sand='#ad967e',wood='#765039',bronze='#5b5445';
const circle=(a,r)=>[387.8+r*Math.cos(a),402.7+r*Math.sin(a)];
function terrace({buf,ground,lin,items},floor){
  const pave=buf('pave',388,402),stone=buf('plain',388,402),up=[0,1,0];
  const colour=['#c7b496','#ccb998','#cdb89a','#d2bc9f','#bc9a73','#e3d0ad','#8d7156','#d8c9ac'].map(lin);
  const tile=(q,k,f=1)=>pave.quad(...q,up,q.map(([x,,z])=>[x*.57,z*.57]),colour[k],undefined,
    q.map(([x,,z])=>f*(.68+.32*clamp((Math.hypot(x-387.8,z-402.7)-2)/3))));
  for(const rows of [path,east,west]){
    const along=rows===path;
    for(let i=1;i<rows.length;i++){
      const [a,l,r]=rows[i-1],[d,L,R]=rows[i];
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
          tile([p[k-1],p[k],q[k],q[k-1]],edge===2?6:edge<=3?7:field,edge===1?.8:1);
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
  // A pale segmented stone ring under the roof, set into the paving.
  for(let i=0;i<48;i++){
    const point=(j,r)=>{
      const [x,z]=circle((i+j)*tau/48,r);
      return [x,floor(x,z)+.018,z];
    };
    for(const [a,b,k] of [[0,1.08,5],[1.08,1.2,6],[1.2,3.8,i%3],[3.8,4.06,7],[4.06,4.21,6],[4.21,4.54,5]])
      tile([point(0,a),point(1,a),point(1,b),point(0,b)],k);
  }
}

function pavilion({cyl,beam,solid,buf,lin,V},floor){
  const x=387.8,z=402.7,y=floor(x,z),eave=y+3.53,roof=buf('plain',x,z);
  const pos=(a,r,h)=>{
    const [u,v]=circle(a,r);return V(u,eave+h,v);
  };
  for(let i=0;i<8;i++){
    // Rotate the bays to put an opening on the diagonal to the water.
    const a=(i+.5)*tau/8-.29,[X,Z]=circle(a,3.89),b=floor(X,Z);
    solid(X,Z,.55,.55);
    cyl('plain',X,b,Z,.39,.17,sand,12);
    cyl('white',X,b+.16,Z,.32,.24,ivory,12,.247);
    cyl('white',X,b+.4,Z,.236,eave-b-.83,ivory,12,.185);
    cyl('plain',X,eave-.46,Z,.214,.23,sand,12,.326);
    cyl('white',X,eave-.23,Z,.371,.16,ivory,12);
    for(const s of [-1,1])beam('plain',pos(a,3.89,-.81),pos(a+s*.232,3.89,-.06),.105,.145,wood);
  }
  cyl('plain',x,eave-.09,z,4.88,.16,wood,48);
  cyl('white',x,eave+.07,z,5.04,.13,ivory,48);
  // Shallow circular roof with an exposed eave, radial rafters and a
  // darker lip on each course. Its colour and section are inferred.
  const skin=['#796153','#856b58','#796658','#8a715f','#705c50'].map(lin);
  const height=r=>.21+1.95*(1-r/5.24)**1.35;
  // Each course is thin enough to look like optional trim to the building
  // batcher. Keep its triangles with the permanent eave, even if the
  // observer is on the opposite shore and a gallery camera is here.
  const sheet=(q,normal,k)=>{
    const i=roof.nv;
    for(const [x,y,z] of q)roof.v(x,y,z,...normal,x,z,...skin[k]);
    roof.tri(i,i+1,i+2,i,i+2,i+3);
  };
  for(let i=0;i<48;i++){
    const a=tau*i/48,b=tau*(i+1)/48,m=(a+b)/2;
    const point=(a,r,h=0)=>pos(a,r,height(r)+h).toArray();
    if(i%2===0)beam('plain',pos(a,.32,-.115),pos(a,5.11,-.115),.094,.131,wood);
    for(let j=0;j<10;j++){
      const r=.24+.5*j,R=r+.5,s=(height(r)-height(R))*2,n=1/Math.hypot(1,s);
      sheet([point(a,r),point(b,r),point(b,R),point(a,R)],
        [s*n*Math.cos(m),n,s*n*Math.sin(m)],(i+3*j)%4);
      sheet([point(a,R),point(b,R),point(b,R,-.058),point(a,R,-.058)],
        [Math.cos(m),0,Math.sin(m)],4);
    }
  }
  cyl('metal',x,eave+2,z,.32,.28,bronze,16,.145);
  cyl('metal',x,eave+2.28,z,.12,.42,bronze,12,.024);
}

function fittings({V,beam,box,walls,cyl},floor){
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
      for(let j=1;j<5;j++)beam('metal',point(i+j/5,.42),point(i+j/5,.92),.037,.037,bronze);
    }
  };
  const edge=[[383.15,406.65],[384.58,407.91],[388.43,411.17],[389.07,414.77],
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
}

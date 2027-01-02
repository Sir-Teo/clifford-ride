// The three round shelters on the north bank. The school's Terry Fox film
// (1:10-1:46) looks west through them towards the red tile shade: twelve-sided
// glass roofs on steel ribs, a salmon flashing round the rim and fat pink
// tiled columns that widen towards the ground.
const tau=Math.PI*2,sides=12;
export const shadeRadius=3.01,shades=[[384.15,400.69],[390.8,399.9],[386.2,406.48]];
export const eaveHeight=3.18,columnFoot=.69;
const steel='#a3a9a8',deep='#7f8685',salmon='#d98a6e';

export function canopyGlass(mats){
  if(mats.lakeGlass||!mats.white)return;
  const m=mats.lakeGlass=mats.white.clone();
  m.transparent=true;
  m.opacity=.4;
  m.depthWrite=false;
  m.side=2;
  m.roughness=.09;
  m.metalness=.05;
  m.envMapIntensity=1.2;
}

export function canopies({solid,buf,lin,beam,V,mats={}},floor){
  canopyGlass(mats);
  for(const [x,z] of shades){
    const y=floor(x,z),eave=y+eaveHeight,turn=x*1.7;
    solid(x,z,1.36,1.36);
    const stone=buf('plain',x,z),metal=buf('metal',x,z);
    const point=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    column(stone,lin,point,x);
    roof({metal,glass:buf(mats.lakeGlass?'lakeGlass':'metal',x,z),beam,V,lin},point,turn,x,z,eave-y);
  }
}

const n=24;
function column(mesh,lin,point,seed){
  // Radius against height. The grey skirt stands in the pale pad.
  const rows=[[.76,-.07],[.76,.1],[columnFoot,.13],[.664,.9],[.63,1.8],[.59,2.7],[.57,eaveHeight+.1]];
  const first=mesh.nv,pink=lin('#cf9a80'),pale=lin('#dcb49a'),skirt=lin('#a5957f');
  for(const [j,[r,h]] of rows.entries())for(let i=0;i<n;i++){
    const a=i*tau/n,t=Math.min(1,h/2.2);
    // Damp darkens the lowest courses. The sunny upper tiles have faded.
    const f=(j<2?.8:.78+.22*t)*(.965+.05*Math.sin(i*2.3+seed+j));
    const c=j<2?skirt:pink.map((v,k)=>v+(pale[k]-v)*t);
    mesh.v(...point(a,r,h),Math.cos(a),j===1||j===2?.5:.02,Math.sin(a),0,0,...c.map(v=>v*f));
  }
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const a=first+(j-1)*n+i,b=first+(j-1)*n+(i+1)%n;
    mesh.tri(a,b,b+n,a,b+n,a+n);
  }
  // Narrow upright tiles: fine vertical joints with wider level courses.
  const at=h=>{
    let j=3;
    while(j<rows.length-1&&rows[j][1]<h)j++;
    const [r,l]=rows[j-1],[R,H]=rows[j];
    return r+(R-r)*(h-l)/(H-l)+.0035;
  };
  const joint=lin('#9e7662'),uv=[[0,0],[1,0],[1,1],[0,1]];
  const levels=[.14,.9,1.8,2.7,eaveHeight];
  for(let i=0;i<48;i++){
    const a=(i+.5)*tau/48,w=.0034/.63;
    for(let j=1;j<levels.length;j++){
      const l=levels[j-1],h=levels[j];
      mesh.quad(point(a-w,at(l),l),point(a+w,at(l),l),point(a+w,at(h),h),point(a-w,at(h),h),
        [Math.cos(a),0,Math.sin(a)],uv,joint);
    }
  }
  for(let h=.42;h<eaveHeight;h+=.28)for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n,m=(a+b)/2;
    mesh.quad(point(a,at(h),h),point(b,at(h),h),point(b,at(h),h+.008),point(a,at(h),h+.008),
      [Math.cos(m),0,Math.sin(m)],uv,joint);
  }
}

function roof({metal,glass,beam,V,lin},point,turn,x,z,eave){
  const uv=[[0,0],[1,0],[1,1],[0,1]],hub=.5,rise=.34;
  const corner=i=>turn+i*tau/sides,up=r=>eave+rise*(1-(r-hub)/(shadeRadius-hub));
  const tints=['#8fb6b0','#a9c9c2','#9bbfba','#b4cfc8'].map(lin),band=lin(salmon),grey=lin(deep),lip=lin('#f0b79d');
  // The rim belongs to the far silhouette. Keep it out of the trim batches.
  const face=(q,N,c)=>{
    const k=metal.nv;
    for(const p of q)metal.v(...p,...N,0,0,...c);
    metal.tri(k,k+1,k+2);metal.tri(k,k+2,k+3);
  };
  for(let i=0;i<sides;i++){
    const a=corner(i),b=corner(i+1),m=(a+b)/2,N=[Math.cos(m)*.13,.99,Math.sin(m)*.13];
    // Two panes to a bay, parted by the lighter cross bar.
    for(const [r,R,k] of [[hub,1.78,i],[1.78,shadeRadius-.03,i+2]])
      glass.quad(point(a,r,up(r)+.045),point(b,r,up(r)+.045),point(b,R,up(R)+.045),point(a,R,up(R)+.045),N,uv,tints[k%4]);
    // Rim beam: grey channel inside, folded salmon sheet over the outside.
    const A=(r,h)=>point(a,r,eave+h),B=(r,h)=>point(b,r,eave+h),out=[Math.cos(m),0,Math.sin(m)];
    face([A(shadeRadius,-.1),B(shadeRadius,-.1),B(shadeRadius,.085),A(shadeRadius,.085)],out,band);
    metal.quad(A(shadeRadius,.085),B(shadeRadius,.085),B(shadeRadius-.15,.095),A(shadeRadius-.15,.095),[0,1,0],uv,lip);
    metal.quad(A(shadeRadius-.1,-.1),A(shadeRadius,-.1),B(shadeRadius,-.1),B(shadeRadius-.1,-.1),[0,-1,0],uv,grey);
    metal.quad(B(shadeRadius-.1,-.1),A(shadeRadius-.1,-.1),A(shadeRadius-.1,.04),B(shadeRadius-.1,.04),[-out[0],0,-out[2]],uv,lin(steel));
    // Rib to each corner, a cross bar between ribs and a strut from the tile.
    beam('metal',V(...point(a,hub-.06,up(hub)-.02)),V(...point(a,shadeRadius-.06,eave-.02)),.07,.13,steel);
    beam('metal',V(...point(a,1.78,up(1.78)-.01)),V(...point(b,1.78,up(1.78)-.01)),.05,.06,steel);
    beam('metal',V(...point(a,.57,eave-1.02)),V(...point(a,1.72,up(1.72)-.07)),.075,.085,steel);
  }
  // Salmon cap over the head of the column.
  const first=metal.nv;
  for(const [r,h] of [[.68,.3],[.68,.4],[.16,.47]])for(let i=0;i<sides;i++){
    const a=corner(i);
    metal.v(...point(a,r,eave+h),Math.cos(a)*.6,.8,Math.sin(a)*.6,0,0,...band);
  }
  for(let j=0;j<2;j++)for(let i=0;i<sides;i++){
    const a=first+j*sides+i,b=first+j*sides+(i+1)%sides;
    metal.tri(a,b,b+sides,a,b+sides,a+sides);
  }
  for(let i=1;i<sides-1;i++)metal.tri(first+2*sides,first+2*sides+i,first+2*sides+i+1);
}

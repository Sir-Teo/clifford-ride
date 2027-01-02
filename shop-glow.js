// Light that lit shop windows throw on the pavement and on people outside.
// It goes into the street lamp map, so it costs no light and no extra pass.
// Only fronts whose own material is lit at night take part.
const fronts=['shop','mall0','mall1','mall2','mall3','mingShops','martGlass','suitesWindow','streetWindow','zhongfuWindow'];

// One soft source for each 3.5 m of glass, standing 1.2 m in front of it.
export function shopGlow(root,mats,night,ground,cell=3.5){
  const level=new Map(night.map(([m,k])=>[m,k])),lit=new Map();
  for(const name of fronts)if(level.get(mats[name])>0)lit.set(mats[name],level.get(mats[name]));
  const bins=new Map();
  if(lit.size)root.traverse(o=>{
    const position=o.geometry?.attributes.position;
    if(!lit.has(o.material)||!position?.array?.length||o.isInstancedMesh)return;
    const p=position.array,index=o.geometry.index?.array,n=index?index.length:position.count,k=lit.get(o.material);
    const e=o.matrixWorld.elements,at=i=>{const x=p[i*3],y=p[i*3+1],z=p[i*3+2];
      return [e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]};
    for(let t=0;t+2<n;t+=3){
      const [a,b,c]=[0,1,2].map(j=>at(index?index[t+j]:t+j));
      const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);
      const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],size=Math.hypot(nx,ny,nz);
      if(size<.2||Math.abs(ny)>.5*size)continue;
      // A stretched front is sampled often enough to follow its length.
      const steps=Math.min(24,Math.ceil(Math.max(Math.hypot(...u),Math.hypot(...v),Math.hypot(...b.map((q,i)=>q-c[i])))/1.7));
      const flat=Math.hypot(nx,nz),area=size/2/(steps*(steps+1)/2);
      for(let i=0;i<steps;i++)for(let j=0;j<steps-i;j++){
        const s=(i+1/3)/steps,w=(j+1/3)/steps,x=a[0]+u[0]*s+v[0]*w,y=a[1]+u[1]*s+v[1]*w,z=a[2]+u[2]*s+v[2]*w;
        const key=`${Math.floor(y/3.2)},${Math.round(x/cell)},${Math.round(z/cell)},${Math.round(Math.atan2(nz,nx)*4/Math.PI)&7}`;
        let bin=bins.get(key);
        if(!bin)bins.set(key,bin={x:0,y:0,z:0,nx:0,nz:0,area:0,light:0});
        bin.x+=x*area;bin.y+=y*area;bin.z+=z*area;bin.nx+=nx/flat*area;bin.nz+=nz/flat*area;bin.area+=area;bin.light+=area*k;
      }
    }
  });
  const sources=[];
  for(const b of bins.values()){
    if(b.area<1.5)continue;
    const d=Math.hypot(b.nx,b.nz)||1,x=b.x/b.area+b.nx/d*1.2,z=b.z/b.area+b.nz/d*1.2;
    // Upper floors light nothing below them.
    if(Math.abs(b.y/b.area-ground(x,z)-1.9)>2.4)continue;
    sources.push({x,z,h:2.3,reach:5.2,gain:.42*Math.min(1,b.light/8)});
  }
  return sources;
}

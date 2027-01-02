// Follow the surveyed street axis and crossfall. At the Hongfu corner
// the planting returns east instead of continuing along the avenue.
export function clippedHedge({ground,buf},axis,a,b,width,height,colour,bottom=-.14,alongX=false,mat='hedge'){
  const across=(u,v)=>alongX?[v,u]:[u,v],normal=([x,y,z])=>alongX?[z,y,-x]:[x,y,z];
  const count=Math.ceil((b-a)/1.4),m=(a+b)/2,B=buf(mat,...across(axis(m),m));
  const section=z=>{
    const x=axis(z),r=width/2+.016*Math.sin(z*3.15),h=height+.027*Math.cos(z*2.34);
    const at=(d,h)=>{
      const [u,v]=across(alongX?x-d:x+d,z);
      return [u,ground(u,v)+h,v];
    };
    return [at(-r,bottom),at(-r,h-.083),at(-r+.09,h),
      at(r-.09,h),at(r,h-.083),at(r,bottom)];
  };
  const cap=(p,d)=>{
    for(const ids of [[0,5,4,1],[1,4,3,2]]){
      const q=(d>0?ids:ids.reverse()).map(i=>p[i]);
      const k=alongX?2:0;
      B.quad(...q,normal([0,0,d]),q.map(v=>[v[k]-p[0][k],v[1]-p[0][1]]),colour,undefined,
        ids.map(k=>tone[k]));
    }
  };
  const h=height-bottom-.083,v=[0,h,h+.12,h+width-.06,h+width+.06,2*h+width+.06];
  const tone=[.27,.80,.92,.92,.80,.27];
  const e=.68,f=Math.sqrt(1-e*e);
  const normals=[[-1,0,0],[-e,f,0],[0,1,0],[e,f,0],[1,0,0]].map(normal);
  let p=section(a);
  cap(p,-1);
  for(let i=1;i<=count;i++){
    const q=section(a+(b-a)*i/count),u=p[0][alongX?0:2]-a,U=q[0][alongX?0:2]-a;
    for(let k=0;k<5;k++){
      const j=k+1;
      B.quad(p[k],q[k],q[j],p[j],normals[k],
        [[u,v[k]],[U,v[k]],[U,v[j]],[u,v[j]]],colour,undefined,
        [tone[k],tone[k],tone[j],tone[j]]);
    }
    p=q;
  }
  cap(p,1);
}

// Short cuts in a north-south hedge. Follow the surveyed street axis
// and the crossfall rather than leaving a lip at each change of grade.
export function clippedHedge({ground,buf},axis,a,b,width,height,colour,bottom=-.14){
  const count=Math.ceil((b-a)/1.4),B=buf('hedge',axis((a+b)/2),(a+b)/2);
  const section=z=>{
    const x=axis(z),r=width/2+.016*Math.sin(z*3.15),h=height+.027*Math.cos(z*2.34);
    const at=(d,y)=>[x+d,ground(x+d,z)+y,z];
    return [at(-r,bottom),at(-r,h-.083),at(-r+.09,h),
      at(r-.09,h),at(r,h-.083),at(r,bottom)];
  };
  const cap=(p,d)=>{
    for(const ids of [[0,5,4,1],[1,4,3,2]]){
      const q=(d>0?ids:ids.reverse()).map(i=>p[i]);
      B.quad(...q,[0,0,d],q.map(([u,v])=>[u-p[0][0],v-p[0][1]]),colour,undefined,
        ids.map(k=>tone[k]));
    }
  };
  const h=height-bottom-.083,v=[0,h,h+.12,h+width-.06,h+width+.06,2*h+width+.06];
  const tone=[.27,.80,.92,.92,.80,.27];
  const normals=[[-1,0,0],[-.68,.733,0],[0,1,0],[.68,.733,0],[1,0,0]];
  let p=section(a);
  cap(p,-1);
  for(let i=1;i<=count;i++){
    const q=section(a+(b-a)*i/count),u=p[0][2]-a,U=q[0][2]-a;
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

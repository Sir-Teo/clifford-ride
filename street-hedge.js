// Follow the surveyed street axis and crossfall. At the Hongfu corner
// the planting returns east instead of continuing along the avenue.
// Shears leave shallow dips and a few loose shoulders, so the outline never
// repeats. Dark leaves with paler new growth follow the 2017 street views.
const wave=(z,k)=>.5+.2*Math.sin(z*2.31+k)+.17*Math.sin(z*5.17+k*2.7)+.13*Math.sin(z*9.73+k*1.9);
// Callers keep their own hue. Only the bright ones come down, unless the
// colour was matched to a street picture.
const shaded=c=>{
  if(c.matched)return c;
  const k=Math.min(1,.43/c[1]);
  return [c[0]*k*.95,c[1]*k,c[2]*k];
};
export function clippedHedge({ground,buf,compact},axis,a,b,width,height,colour,bottom=-.14,alongX=false,mat='hedge',own=mat!=='hedge'){
  const across=(u,v)=>alongX?[v,u]:[u,v],normal=([x,y,z])=>alongX?[z,y,-x]:[x,y,z];
  const count=Math.ceil((b-a)/(compact?1.4:.9)),m=(a+b)/2,B=buf(mat,...across(axis(m),m));
  const seed=axis(m)*.37+m*.11,slack=Math.min(.12,height*.17),dye=own?colour:shaded(colour);
  const section=z=>{
    const x=axis(z),h=height+slack*(.27-wave(z,seed));
    const l=width/2+.014-.11*Math.min(1,width)*wave(z,seed+2.1),r=width/2+.014-.11*Math.min(1,width)*wave(z,seed+4.4);
    const at=(d,h)=>{
      const [u,v]=across(alongX?x-d:x+d,z);
      return [u,ground(u,v)+h,v];
    };
    const e=.07+.06*wave(z,seed+1.3),f=.07+.06*wave(z,seed+3.1);
    return [at(-l,bottom),at(-l,h-e),at(-l+.1,h-.012),
      at(r-.1,h),at(r,h-f),at(r,bottom)];
  };
  const cap=(p,d)=>{
    for(const ids of [[0,5,4,1],[1,4,3,2]]){
      const q=(d>0?ids:ids.reverse()).map(i=>p[i]);
      const k=alongX?2:0;
      B.quad(...q,normal([0,0,d]),q.map(v=>[v[k]-p[0][k],v[1]-p[0][1]]),dye,undefined,
        ids.map(k=>tone[k]));
    }
  };
  const h=height-bottom-.083,v=[0,h,h+.12,h+width-.06,h+width+.06,2*h+width+.06];
  const tone=[.24,.78,.95,.95,.78,.24];
  // Warp the leaf photograph a little so its repeat doesn't show in a row.
  const shift=z=>.34*Math.sin(z*.83+seed)+.21*Math.sin(z*1.91);
  const lit=(z,k)=>tone[k]*(.74+.5*wave(z*.43,seed+k*.8));
  const e=.68,f=Math.sqrt(1-e*e);
  const normals=[[-1,0,0],[-e,f,0],[0,1,0],[e,f,0],[1,0,0]].map(normal);
  let p=section(a);
  cap(p,-1);
  for(let i=1;i<=count;i++){
    const q=section(a+(b-a)*i/count),u=p[0][alongX?0:2]-a,U=q[0][alongX?0:2]-a;
    const t=u+shift(u+a),T=U+shift(U+a),c=dye.map((v,j)=>v*(1+[.13,.02,-.1][j]*Math.sin((u+a)*.57+seed)));
    for(let k=0;k<5;k++){
      const j=k+1;
      B.quad(p[k],q[k],q[j],p[j],normals[k],
        [[t,v[k]],[T,v[k]],[T,v[j]],[t,v[j]]],c,undefined,
        [lit(u+a,k),lit(U+a,k),lit(U+a,j),lit(u+a,j)]);
    }
    p=q;
  }
  cap(p,1);
}

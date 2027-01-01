// Walking height on the painted parking bays. The world builder adds each
// bay from the corners it drew, so shoes rest on the same sloping slab.
export function bayFloors(){
  const cells=new Map(),size=8;
  const key=(x,z)=>Math.floor(x/size)*8192+Math.floor(z/size);
  return {
    // Corners run around the slab as paveBay returns them.
    add(corners){
      const [a,b,,d]=corners,xs=corners.map(p=>p[0]),zs=corners.map(p=>p[2]);
      const u=[b[0]-a[0],b[2]-a[2]],v=[d[0]-a[0],d[2]-a[2]];
      const slab={x:a[0],z:a[2],u,v,U:1/(u[0]**2+u[1]**2),V:1/(v[0]**2+v[1]**2),
        h:corners.map(p=>p[1])};
      for(let i=Math.floor(Math.min(...xs)/size);i*size<=Math.max(...xs);i++)
        for(let j=Math.floor(Math.min(...zs)/size);j*size<=Math.max(...zs);j++){
          const k=key(i*size,j*size),list=cells.get(k);
          if(list)list.push(slab);else cells.set(k,[slab]);
        }
    },
    // The highest bay at this point, or -Infinity on open ground.
    height(x,z){
      let best=-Infinity;
      const list=cells.get(key(x,z));
      if(list)for(let i=0;i<list.length;i++){
        const q=list[i],X=x-q.x,Z=z-q.z;
        const s=(X*q.u[0]+Z*q.u[1])*q.U,t=(X*q.v[0]+Z*q.v[1])*q.V;
        if(s<0||s>1||t<0||t>1)continue;
        const h=(q.h[0]*(1-s)+q.h[1]*s)*(1-t)+(q.h[3]*(1-s)+q.h[2]*s)*t;
        if(h>best)best=h;
      }
      return best;
    }
  };
}

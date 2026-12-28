// Take the 3D point directly from the two triangles spanning this
// station. The cross-hatching must follow both the climb and the camber.
export function roadSample({cols,batch,first,stations},origin=0){
  const n=cols.length;
  return (s,t,lift=.012)=>{
    const d=origin+s,i=stations.findIndex(x=>x>d)-1,j=cols.findIndex(c=>c[0]>t)-1;
    const a=(d-stations[i])/(stations[i+1]-stations[i]),b=(t-cols[j][0])/(cols[j+1][0]-cols[j][0]);
    const k=(first+i*n+j)*3,P=batch.P;
    const at=q=>(1-Math.max(a,b))*P[k+q]+Math.min(a,b)*P[k+q+(n+1)*3]+
      (a>b?(a-b)*P[k+q+n*3]:(b-a)*P[k+q+3]);
    return [at(0),at(1)+lift,at(2)];
  };
}

export function roadBrush(surface,B,tint,origin=0){
  const sample=roadSample(surface,origin);
  return (a,b,c,d)=>{
    const n=Math.ceil(Math.hypot(c-a,d-b)*2),u=(d-b)*.045/(n/2),v=(a-c)*.045/(n/2);
    for(let j=0;j<n;j++){
      const p=(i,k)=>sample(a+(c-a)*i/n+u*k,b+(d-b)*i/n+v*k);
      B.quad(p(j,-1),p(j+1,-1),p(j+1,1),p(j,1),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],tint);
    }
  };
}

// The inside of 祈福天湖路 follows the estate boundary. Join the two
// pavement normals at each bend so pedestrians do not jump at a vertex.
export function atTianhu(r){
  return r?.n==='祈福天湖路'&&r.w===7.6&&r.p.length===28&&
    r.p[4][0]===1322.8&&r.p[8][1]===25.3&&r.p[27][0]===1164.4;
}

export function insideWalk(r){
  if(!atTianhu(r))return;
  const knots=[];
  let u,v;
  for(let i=0;i<r.p.length;i++){
    const [x,z]=r.p[i];
    let a=u,b=v;
    if(i+1<r.p.length){
      const l=r.L[i+1]-r.L[i];
      a=(r.p[i+1][0]-x)/l;b=(r.p[i+1][1]-z)/l;
      if(!i){u=a;v=b}
    }
    const k=(i===8?3.53:5)/(1+u*a+v*b);
    // Clear the projecting apartment corner before turning north.
    if(i===8)knots.push([166.4,1361.75,26.67]);
    knots.push([r.L[i],x+(v+b)*k,z-(u+a)*k]);
    u=a;v=b;
  }
  return knots;
}

export function insidePoint(knots,d,dir){
  let a=0,b=knots.length-1;
  while(a+1<b){
    const i=(a+b)>>1;
    if(knots[i][0]<d)a=i;else b=i;
  }
  const [s,x,z]=knots[a],[t,X,Z]=knots[b],k=(d-s)/(t-s),dx=X-x,dz=Z-z;
  const f=dir/Math.hypot(dx,dz);
  return [x+dx*k,z+dz*k,dx*f,dz*f];
}

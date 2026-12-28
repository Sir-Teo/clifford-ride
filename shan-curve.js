// Between the two gates, the parked cars follow the half-circle in the
// photographs. Angles grow from the north end towards the southern arm.
const X=-1134,Z=168.15,degree=Math.PI/180;
const white=[.875,.866,.822],silver=[.554,.539,.523],black=[.031,.034,.035],
  grey=[.151,.165,.173],gold=[.94,.658,.019],navy=[.026,.043,.062];
const inner=[
  [34.7,white,0],[44.65,white,0],[54.6,silver,2],[64.55,grey,0],[74.5,silver,0],
  [84.45,white,0],[94.4,black,2],[104.35,white,0],[114.3,navy,0],
  [134.7,grey,0],[144.65,black,0]
];
const outer=[
  [59.28,black,0],[67.31,white,2],[75.35,white,0],
  [94.68,[.621,.585,.52],3],[102.83,silver,2],[110.78,gold,4]
];
const bands=[
  [33.45,36.96,0,180],
  [42.02,45.55,55.34,79.04],
  [42.02,45.55,89.11,115]
];
const point=(a,r)=>[X-r*Math.sin(a),Z-r*Math.cos(a)];
export function curveCars(){
  const result=[];
  for(const row of [inner,outer])for(const [degrees,c,parkModel] of row){
    const a=degrees*degree,[x,z]=point(a,row===inner?35.08:43.934);
    const s=a-Math.PI/2+(row===outer?Math.PI:0);
    result.push({x,z,s,k:4,c,parkModel});
  }
  return result;
}

export function curveClear({x,z,k,s=1}){
  if(x> -1151||x< -1184||z<125||z>210)return false;
  const r=Math.hypot(x-X,z-Z);
  if(k===4)return x<=-1153&&r<38.7;
  const a=Math.atan2(X-x,Z-z)/degree,m=k===2?.31+s:k<2?.55*s+.22:.17;
  return bands.some(([lo,hi,start,end])=>r>lo-m&&r<hi+m&&a>start-2*m&&a<end+2*m);
}
export function curveLift(x,z){
  if(x> -1153||x< -1180||z<128||z>205)return 0;
  const r=Math.hypot(x-X,z-Z),a=Math.atan2(X-x,Z-z)/degree;
  return bands.some(([lo,hi,start,end])=>r>=lo&&r<=hi&&a>=start&&a<=end)?.144:0;
}

export function makeCurve({buf,ground,lin}){
  const lane=buf('lane',-1174,Z),concrete=lin('#a39e97');
  const kerb=buf('pave',-1174,Z),stone=lin('#b7b09c');
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(const [lo,hi,start,end] of bands){
    const span=start?end-start:180-2*Math.asin(19/hi)/degree;
    const n=Math.ceil(hi*span*degree/.68);
    // On the inside, meet both straight aprons precisely at x = −1153.
    const vertex=(r,i,h=.144)=>{
      const first=start?start*degree:Math.asin(19/r);
      const a=first+(start?span*degree:Math.PI-2*first)*i/n;
      const [x,z]=point(a,r);
      return [x,ground(x,z)+h,z];
    };
    for(let i=0;i<n;i++){
      for(let j=0;j<5;j++){
        const near=lo+j*(hi-lo)/5,far=lo+(j+1)*(hi-lo)/5;
        const q=[vertex(near,i),vertex(far,i),vertex(far,i+1),vertex(near,i+1)];
        lane.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.61,z*.61]),concrete);
      }
      const a=start?hi:lo,b=a+(start?.147:-.147);
      const p=vertex(a,i,.246),q=vertex(a,i+1,.246),m=vertex(b,i,.246),t=vertex(b,i+1,.246);
      const cap=[p,m,t,q];
      if(!start)cap.reverse();
      kerb.quad(...cap,[0,1,0],uv,stone);
      for(const [r,u,v,dir] of [[a,q,p,start?1:-1],[b,m,t,start?-1:1]]){
        const normal=[dir*(X-u[0])/r,0,dir*(Z-u[2])/r];
        const side=[u,v,[v[0],v[1]-.305,v[2]],[u[0],u[1]-.305,u[2]]];
        if(start)side.reverse();
        kerb.quad(...side,normal,uv,stone);
      }
    }
  }
  return curveCars();
}

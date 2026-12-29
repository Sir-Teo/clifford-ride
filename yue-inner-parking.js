// Back-to-back parking southwest of the upper service drive. See
// docs/estate-kornville.md for the three generations of imagery.


const u=30/Math.hypot(30,40.4),v=40.4/Math.hypot(30,40.4);
const x0=-807.8,z0=549.3;
export const innerPoint=(d,t)=>[x0+d*u-t*v,z0+d*v+t*u];
// The short end aisles link to the existing road. The outer return keeps
// an unbroken walking line behind both rows of parked cars.
const start=8.1,pitch=2.96,slots=9,end=start+pitch*slots;
let active=false;
export function prepareInnerParking(data){
  active=!!data.yue&&data.roads[1113]?.[5]?.slice(-4).join()==='-8078,5493,-7778,5897';
}
export function innerApron(x,z,pad=0){
  if(x< -825||x> -778||z<546||z>600||!active)return false;
  const a=x-x0,b=z-z0,d=a*u+b*v,t=b*u-a*v;
  return d>=2.4-pad&&d<=end+5.7+pad&&t>=2.16-pad&&t<=19.1+pad;
}

export function innerParked(){
  if(!active)return [];
  const cars=[],swatches=[[.77,.76,.72],[.043,.04,.041],[.4,.42,.43],[.072,.094,.121]];
  for(const side of [0,1]){
    for(let j=0;j<slots;j++){
      if((side?[1,3,7]:[4,6]).includes(j))continue;
      const [x,z]=innerPoint(start+(j+.5)*pitch,5.37+side*5.51);
      cars.push({x,z,s:Math.atan2(-v,u)+((side+(j%4===1))%2)*Math.PI,
        k:4,c:swatches[[0,0,1,2,3,0,2,0,1][(j+side*3)%9]],parkModel:[0,1,0,2,4][(j+side)%5]});
    }
  }
  return cars;
}
export function innerPaving({buf,ground,lin,box}){
  if(!active)return;
  const pos=(d,t,h)=>{
    const [x,z]=innerPoint(d,t);
    return [x,ground(x,z)+h,z];
  };
  function strip(m,a,b,c,d,h,col){
    const p=[pos(a,d,h),pos(b,d,h),pos(b,c,h),pos(a,c,h)];
    buf(m,x0,z0).quad(...p,[0,1,0],p.map(([x,,z])=>[x*.27,z*.27]),lin(col));
  }
  for(let d=2.4;d<end+5.7;d+=pitch){
    const b=Math.min(end+5.7,d+pitch);
    for(const [l,r] of [[2.16,5.3],[5.3,8.12],[8.12,11],[11,13.92],[13.92,16.8],[16.8,19.1]])
      strip('lane',d,b,l,r,.126,'#b5b0a5');
  }
  for(let j=0;j<=slots;j++){
    const d=start+j*pitch;
    for(const t of [2.71,8.12])for(let k=0;k<2;k++)
      strip('paint',d-.035,d+.035,t+k*2.7,t+(k+1)*2.7,.15,'#dbd9cc');
    if(j===slots)break;
    strip('paint',d,d+pitch,8.07,8.17,.152,'#e2dfcd');
    const [x,z]=innerPoint(d+pitch/2,8.12);
    box('plain',x,ground(x,z)+.1,z,1.72,.17,.22,'#c8bd9e',Math.atan2(-v,u));
  }
}

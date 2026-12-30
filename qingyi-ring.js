// Radial parking on 青怡路, north of the booth. See docs/qingyi-ring.md.
const cx=-313.55,cz=22.35,rad=Math.PI/180;
const core=7.72,rim=25.38,west=-152,end=-96;
const polar=(a,r)=>[cx+r*Math.sin(a*rad),cz+r*Math.cos(a*rad)];
const position=(x,z)=>[Math.atan2(x-cx,z-cz)/rad,Math.hypot(x-cx,z-cz)];
const inner=new Map([
  [-3043,[325,45]],[-2998,[223,99]],[-3005,[177,117]],[-3024,[142,135]],[-3059,[109,153]],
  [-3241,[137,-135]],[-3265,[175,-117]],[-3272,[217,-99]],[-3231,[321,-45]]
]);
const inside=(x,z)=>inner.get(x)?.[0]===z;
const stall=(a,r,back=false)=>{
  const [x,z]=polar(a,r);
  return [Math.round(x*10),Math.round(z*10),4,Math.round((a+(back?180:0))*rad*100)];
};

export function qiCirclePlan(D){
  if(!D.qiEntry||D.qiCircle)return D;
  const r=D.roads[574];
  if(r?.[0]!==7||r[1]!==5.5||r[4]!=='青怡路'||r[5]?.length!==54||
    r[5].slice(0,4).join()!=='-3135,391,-3095,386'||r[5].slice(26,28).join()!=='-3136,56')return D;
  const bays=D.bays.filter(([x,z])=>!inside(x,z));
  if(D.bays.length-bays.length!==inner.size)return D;
  const cars=[],items=D.items.map(t=>{
    const [X,Z,k,s]=t;
    if(k===4&&inside(X,Z)){
      const car=stall(inner.get(X)[1],10.71,s<0);
      cars.push(car);
      return car;
    }
    if(k>2||X< -3390||X> -2940||Z<0||Z>375)return t;
    const [a,d]=position(X/10,Z/10);
    if(d>=14&&!(d<25.22&&a>=west-2&&a<=end+2))return t;
    // A planted core replaces the tree ring formerly in the bays.
    // Keep the outside trees in the spaces between the western houses.
    let [x,z]=polar(a,k===2?6.6:d>11.15?5.12:1.82);
    if(d>=14){
      [x,z]=polar(a,k===2?25.88:26.5);
      if(x< -338.5)[x,z]=[-338.12,14.2];
    }
    return [Math.round(x*10),Math.round(z*10),k,s];
  });
  if(cars.length!==inner.size)return D;
  const white=[.738,.724,.71],silver=[.381,.388,.406],charcoal=[.063,.069,.079];
  const paint=new Map(D.qiBays.paint);
  for(const [i,c] of [[0,white],[1,silver],[2,white],[3,charcoal],[4,silver],[5,white],[6,white]]){
    const car=stall(west+8*i+4,22.47,i===3);
    paint.set(car,{c,parkModel:i%2});
    items.push(car);
    cars.push(car);
  }
  return {...D,items,bays,qiBays:{...D.qiBays,paint},qiCircle:{cars}};
}

export function qiCircleBay(x,z){
  if(x< -339||x> -299||z<0||z>37)return false;
  const [a,r]=position(x,z);
  return r>=core&&r<=14.12||a>=west&&a<=end&&r>=19.13&&r<=rim;
}

// Share the curved pavement profile with the two other circles.
export function radialPaving({ground,buf,lin},x0,z0){
  const up=[0,1,0],concrete=lin('#c4c5c3'),stone=lin('#aea997'),milk=lin('#fffff3');
  const point=(a,r,h)=>{
    const x=x0+Math.sin(a*rad)*r,z=z0+Math.cos(a*rad)*r;
    return [x,ground(x,z)+h,z];
  };
  // Share the vertices between successive stations. The lip has
  // separate normals for its top, inside face and outside face.
  const arc=(start,stop,step,radii,edge,dir)=>{
    const lane=buf('lane',x0,z0),lip=buf('kerb',x0,z0);
    const emit=(b,a,r,h,n,c)=>{
      const [x,y,z]=point(a,r,h);
      return b.v(x,y,z,...n,x*.31,z*.31,...c);
    };
    const join=(b,i,stride)=>b.tri(i-stride,i+1-stride,i+1,i-stride,i+1,i);
    for(let a=start;a<=stop+.00001;a+=step){
      const n=[Math.sin(a*rad)*dir,0,Math.cos(a*rad)*dir],k=edge-dir*.156;
      const row=lane.nv;
      for(const r of radii)emit(lane,a,typeof r==='function'?r(a):r,.143,up,concrete);
      if(a>start)for(let j=0;j<radii.length-1;j++)join(lane,row+j,radii.length);
      const side=(r,h,R,H,N)=>{
        const first=emit(lip,a,r,h,N,stone);
        emit(lip,a,R,H,N,stone);
        if(a>start)join(lip,first,6);
      };
      side(edge,.143,edge,.25,n);
      side(edge,.25,k,.25,up);
      side(k,.25,k,-.05,n.map(v=>-v));
    }
  };
  const mark=(a,w,r,R)=>{
    const p=[point(a-w,r,.157),point(a-w,R,.157),point(a+w,R,.157),point(a+w,r,.157)];
    buf('paint',x0,z0).quad(...p,up,p.map(([x,,z])=>[x*.31,z*.31]),milk);
  };
  return {arc,mark};
}

export function qiCirclePaving(site){
  const {arc,mark}=radialPaving(site,cx,cz);
  arc(0,360,6,[core,9.85,11.97,14.12],core,1);
  arc(west,end,4,[19.13,21.22,23.29,rim],rim,-1);
  for(let a=0;a<360;a+=18)mark(a,.268,core+.12,13.46);
  for(let a=west;a<=end;a+=8)mark(a,.128,19.95,rim-.14);
}

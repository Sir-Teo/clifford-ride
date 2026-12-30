// Local frame on the straight run of 福宁路, entirely on the residential
// side of the checkpoint. East lies to the left of a southbound rider.
const length=Math.hypot(39.2,99.5),u=39.2/length,v=99.5/length;
export const innerPoint=(d,t)=>[944.6+u*d+v*t,-495.8+v*d-u*t];
export const innerStation=(x,z)=>(x-944.6)*u+(z+495.8)*v;
export const innerOffset=(x,z)=>(x-944.6)*v-(z+495.8)*u;
const angle=Math.atan2(v,-u);
export const innerStart=44.1,innerEnd=90.65;

export function innerFuningPlan(D){
  if(!D.aqu||D.roads?.[48]?.[5]?.slice(0,8).join()!=='9446,-4958,9838,-3963,9865,-3910,9902,-3863'||
    D.roads[48][1]!==8.5||D.roads[690]?.[4]!=='福华六街'||D.roads[691]?.[4]!=='福华五街')return D;
  // Preserve the lights and both original cars in the raw street order.
  const items=D.items.map(row=>{
    const [X,Z,k,a]=row;
    // Keep the last shrub in the Fifth Street bed off the footway.
    // Leave the red Sixth Street hydrant visible below the hedge.
    if(k===2&&X===9669&&Z===-4175)return [9654,-4186,k,a];
    if(k===2&&X===9690&&Z===-4175)return [9652,-4196,k,a];
    if(k===2&&X===9535&&Z===-4580)return [9511,-4596,k,a];
    if(X<9570||X>9900||Z< -4660||Z> -4070)return row;
    const d=innerStation(X/10,Z/10),t=innerOffset(X/10,Z/10);
    // Keep the existing trees and groundcover beyond both kerb returns.
    if((k===0||k===2)&&t>=6.3&&t<12.5&&(d>40.6&&d<48.9||d>90.65&&d<93.5)){
      const [x,z]=innerPoint(d,k===0?12.69:12.22);
      return [Math.round(x*10),Math.round(z*10),k,a];
    }
    if(d<43||d>91||t<2.8||t>10.67)return row;
    const record=(s,b,yaw=a)=>{
      const [x,z]=innerPoint(s,b);
      return [Math.round(x*10),Math.round(z*10),k,yaw];
    };
    if(k===0||k===2)return record(d,k===0?11.49:11.1);
    if(k===4&&X===9714&&Z===-4364)return record(65.23,7.18,Math.round(angle*100));
    if(k===4&&X===9759&&Z===-4248)return record(76.25,7.18,Math.round((angle-Math.PI)*100));
    return row;
  });
  return {...D,items,innerFuning:true};
}

export function innerCut(x,z,i){
  if(i!==48||z< -461||z> -405||innerOffset(x,z)<4)return false;
  const d=innerStation(x,z);
  return d>42.7&&d<92.4;
}

export function innerLift(x,z){
  if(x<957||x>990||z< -461||z> -405)return 0;
  const d=innerStation(x,z),t=innerOffset(x,z);
  if(t>=6.37&&t<=11.97&&d>=40.65&&d<=93.35&&
    (d<innerStart||d>innerEnd||d<48.6&&t>10.96))return .251;
  if(t<4.25||t>10.96||d<42||d>93)return 0;
  if(d<innerStart||d>innerEnd){
    if(t>6.37)return 0;
    const k=d<innerStart?(innerStart-d)/(innerStart-42):(d-innerEnd)/(93-innerEnd);
    return .151+.109*k;
  }
  return t<10?.151:.251;
}

const light=[.825,.817,.79],silver=[.372,.395,.423],dark=[.032,.037,.053];
export function innerCars(){
  // Leave the gaps between groups and at the retained lamp near d=80.
  return [[47,1,light],[49.87,0,silver],[52.63,6,dark],[57.93,0,silver],
    [62.29,1,light],[68.1,0,light],[73.07,3,dark],[82.93,0,dark],
    [85.71,4,silver],[89.02,5,light]].map(([d,parkModel,c],i)=>{
    const [x,z]=innerPoint(d,7.18);
    return {x,z,k:4,s:angle-(i%3===0?0:Math.PI),parkModel,c};
  });
}

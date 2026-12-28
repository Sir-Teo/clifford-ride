// The stone and tile service buildings opposite 倚湖湾 12座.
// Traced separately from the small temporary shed. See docs/yihu-utility.md.
import {risePoint} from './yihu-rise-plan.js';
export const utilityRings=[
  [[708.1,899.7],[709.06,906.53],[718.97,905.15],[718.01,898.32]],
  [[725.55,879.18],[725.55,897.18],[738.55,897.18],[738.55,879.18]],
  [[734.35,860.1],[734.35,870.1],[741.35,870.1],[741.35,860.1]]
];
export function utilityRoofs(ground){
  return utilityRings.map((p,i)=>{
    const grades=p.map(q=>ground(...q));
    return {p,lo:Math.min(...grades)-.35,top:grades[0]+[8.14,8.49,8.08][i],floors:2,st:4,name:''};
  });
}

// The same mitres as the 12座 side, with positive offsets towards the
// utility buildings. Invert the taper of each span for the kerbs and tyres.
export const yardPoint=(s,d)=>risePoint(s,-d);
export const courts=[
  [142.32,157.7314,8.49],[157.7314,161.02,3.16],[161.02,167.24,8.49],
  [167.24,173.2185,5.82],[173.2185,188.7237,8.49],[188.7237,199.5,6.31],
  [199.5,204.1862,5.94],[204.1862,216.71,5.94],[216.71,217.63,5.31]
];
const spans=courts.map(([a,b,h])=>{
  const [x,z]=yardPoint(a,0),[X,Z]=yardPoint(b,0);
  const u=(X-x)/(b-a),v=(Z-z)/(b-a);
  const [p,q]=yardPoint(a,1),[P,Q]=yardPoint(b,1);
  return {a,b,h,x,z,u,v,start:(p-x)*u+(q-z)*v,end:(P-X)*u+(Q-Z)*v};
});
function over(x,z,near,extra,max=11){
  if(x<674||x>736||z<858||z>916)return false;
  for(const {a,b,h,x:X,z:Z,u,v,start,end} of spans){
    const d=(z-Z)*u-(x-X)*v;
    if(d<near||d>max||d>h+extra)continue;
    const t=(x-X)*u+(z-Z)*v;
    if(t>=d*start&&t<=b-a+d*end)return true;
  }
  return false;
}
export function utilityCut(x,z,i){
  return i===19&&over(x,z,1.89,1.15,4.21);
}
export const paths=[
  [706.75,708.99,900.12,906.41],[723.38,725.62,879.19,897.24],[725.55,738.61,877.19,879.19],
  [723.38,725.55,877.19,879.19],[727.14,728.65,875.79,877.19]
];
export function utilityLift(x,z){
  if(x<674||x>739||z<858||z>916)return 0;
  if(over(x,z,x<690?2.787:2.702,0))return .12;
  return paths.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)?.137:0;
}
export function utilityClear({x,z,k}){
  if(k>2||x<674||x>742.4||z<858||z>916)return false;
  return over(x,z,2.24,1.45)||
    (x>705.9&&x<719.8&&z>=897.41&&z<=907.18)||
    (x>722.34&&x<739.48&&z>875.68&&z<=898.34)||
    (x>733.43&&z>859.12&&z<871.22);
}

export function utilityPlan(D){
  if(!D.yihuShops||D.yihuUtility||D.buildings[1132][3]!=='12座'||
    D.roads[19][5].slice(28,40).join()!=='7302,8574,7230,8710,7135,8832,7020,8936,6888,9017,6744,9074')return D;
  const silver=[.5,.483,.473],white=[.844,.85,.829],bronze=[.28,.193,.127],grey=[.152,.148,.141],
    dark=[.021,.021,.027],blue=[.086,.123,.152],cars=[],paint=new Map(D.yihuDrive.paint);
  for(const [s,c,parkModel=0,side=0] of [
    [143.97,dark],[146.82,white,2],[151.87,silver],
    [162.65,white],[165.29,bronze],[170.64,blue,0,-1],
    [176.38,silver],[179.1,grey],[181.78,silver,2],[184.55,silver],
    [192.12,dark,0,1],[205.07,grey,0,-1],[214.05,white,0,1]
  ]){
    const [x,z]=yardPoint(s,side?4.36:5.67),{u,v}=spans.find(r=>s>=r.a&&s<=r.b);
    const yaw=Math.atan2(-v,u)+(side?side*Math.PI/2:Math.PI);
    const row=[Math.round(10*x),Math.round(10*z),4,Math.round(yaw*100)];
    cars.push(row);paint.set(row,{c,parkModel});
  }
  // Clear displaced plants before the game's trunk test for parked cars.
  const items=D.items.filter(([x,z,k])=>k>2||!utilityClear({x:x/10,z:z/10,k})).concat(cars);
  return {...D,items,yihuDrive:{...D.yihuDrive,paint},yihuUtility:{cars}};
}

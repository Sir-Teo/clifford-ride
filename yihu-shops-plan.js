// North-facing shops, May 2017. See docs/yihu-shops.md. Local x runs
// east along the tiled piers and positive depth heads out towards the lane.
const a=544.56,b=928.5;
export const yaw=Math.atan2(2.54,-33.53)*-1;
const c=-Math.cos(yaw),s=-Math.sin(yaw);
export function shopPoint(u,v){
  return [a+c*u-s*v,b-s*u-c*v];
}
export const shopWidth=Math.hypot(33.53,2.54),depth=5.89;
export const shopRing=[[a,b],shopPoint(0,-depth),shopPoint(shopWidth,-depth),shopPoint(shopWidth,0)]
  .map(pair=>pair.map(t=>Math.round(t*100)/100));
export function shopRoof(ground){
  const y=ground(562,927.18);
  return {p:shopRing,lo:y-.66,top:y+5.91,floors:1,st:4,name:''};
}

export function shopPlan(D){
  if(!D.yihuRise||D.yihuShops||D.roads[19][5].slice(44,50).join()!=='5962,9172,5646,9191,5329,9200'||
    D.buildings[1137][3]!=='9座'||D.buildings[1134][3]!=='10座')return D;
  const silver=[.508,.512,.526],white=[.836,.847,.836],bronze=[.604,.237,.104];
  const cars=[],paint=new Map(D.yihuDrive.paint);
  // The two cars by the wine shop show their fronts from the west.
  // Keep a pulling-out gap between them before the striped cone.
  for(const [x,c,model] of [[546.6,silver,0],[553.4,white,0],[559.7,silver,2],
    [565.85,bronze,0],[571.6,silver,0],[585.4,silver,1]]){
    const t=[Math.round(x*10),Math.round((axis(x)+3.97)*10),4,
      Math.round((-Math.PI/2+(x<564.6?.0284:.06))*100)];
    cars.push(t);paint.set(t,{c,parkModel:model});
  }
  // Exclude the old trees before obstructedParking checks for trunks.
  const items=D.items.filter(([x,z,k])=>k>1||!shopClear({x:x/10,z:z/10,k})).concat(cars);
  return {...D,items,yihuDrive:{...D.yihuDrive,paint},yihuShops:{cars}};
}
export const axis=x=>919.1-(x-564.6)*(x<564.6?.9/31.7:1.9/31.6);
export const shopFront=x=>b-(x-a)*s/c;
export const shopCut=(x,z,i)=>i===19&&x>=542.1&&x<591.4&&z-axis(x)>2&&z-axis(x)<4.2;
export const shopClear=({x,z,k})=>k<=2&&x>=542.1&&x<591.4&&z>axis(x)+2.18&&z<935.32;
export const brick=[555.09,570.48];
export function shopLift(x,z){
  if(x<542.1||x>591.4||z<915||z>929.1)return 0;
  const d=z-axis(x);
  if(d>=-2.753&&d<2.756&&x>=brick[0]&&x<=brick[1])return .164;
  if(d<2.712)return 0;
  if(x<=579.22&&z<=shopFront(x)+.2)return d<5.24?.12:.23;
  return x>579.22&&d<=8.88?.12:0;
}

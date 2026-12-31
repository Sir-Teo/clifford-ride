import {mast} from './academy-entrance-plan.js';
// The CA film crosses the flag at 00:02–00:05 and returns to the
// tiled walks at 01:46. Details of the low plinth are estimates.
export {mast};
export const flagBeds=[-156.61,-150.55];
const deck=.304;
export const seat={x:298.82,z:-155.28};

export function platformLift(x,z,g){
  const dx=x-mast.x,dz=Math.abs(z-mast.z);
  if(dx< -1.963||dx>1.6||dz>2.52)return 0;
  // The path climbs towards the lawn. Ease over the two west risers
  // across one stride, and blend back onto nearly level tiles on the east.
  const edge=Math.min(1,(1.963+dx)/.714,(1.6-dx)*3,(2.52-dz)*3);
  return .116+edge*(g(mast.x,mast.z)+deck-g(x,z)-.116);
}

export function forecourt({box,cyl,ground,solid,buf,lin}){
  const {x,z,top}=mast,h=ground(x,z),y=h+deck;
  // Two pink stone returns separated by the brass-coloured cover.
  box('plain',x,y-.493,z,2.81,.459,4.61,'#874d49');
  box('plain',x,y-.045,z,2.89,.045,4.69,'#b87975');
  box('plain',x-1.598,y-.453,z,.384,.263,4.61,'#9b625e');
  box('plain',x-1.598,y-.19,z,.41,.021,4.67,'#c18278');
  for(const s of [-1,1]){
    box('plain',x,y+.001,z+s*1.176,2.79,.01,2.219,'#955454');
    box('plain',x+1.391*s,y+.011,z,.045,.011,4.56,'#d79a84');
    box('plain',x,y+.011,z+s*2.25,2.825,.011,.045,'#d79a84');
  }
  for(const [a,r,H,R,c] of [[0,.254,.112,.254,'#6d6963'],[.107,.224,.314,.139,'#979b9a'],
    [.413,.151,.071,.151,'#b0aaa0'],[.477,.098,top-.964,.046,'#aaaaa4'],
    [top-.496,.076,.061,.076,'#666762'],
    [top-.436,.039,.081,.103,'#898987'],[top-.356,.103,.068,.039,'#d4d4cc']])
    cyl('metal',x,y+a,z,r,H,c,10,R);
  for(const a of [.139,.165])cyl('plain',x+.041,y+.774,z+a,.008,top-1.254,'#e9e1ce',5);
  box('metal',x+.063,y+.713,z+.1,.055,.34,.032,'#83807a');
  box('metal',x+.063,y+top-.472,z+.095,.073,.064,.234,'#757478');
  // Short arm below the cap and a pair of stone edges flanking the
  // walk. Keep both clear of the uphill end of the sloping tile band.
  box('metal',x,y+top-.551,z-.093,.059,.057,.168,'#696a68');
  for(const Z of flagBeds){
    const bed=ground(x+1.25,Z);
    box('plain',x+1.25,bed-.108,Z,.654,.331,1.014,'#865749');
    box('plain',x+1.25,bed+.222,Z,.674,.026,1.033,'#c78a76');
  }
  solid(x,z,.299,.299);
  const {x:u,z:v}=seat,b=ground(u,v)+.113;
  // 01:45.8–01:46.2 shows a low crossbar and feet wider apart
  // than the seat. The exact taper and through-grip are inferred.
  const B=buf('white',u,v),blue=lin('#5789df'),uv=[[0,0],[1,0],[1,1],[0,1]];
  const ring=(a,c,w,d,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,j])=>[u+a+w*i,b+h,v+c+d*j]);
  const normals=[[0,1],[1,0],[0,-1],[-1,0]];
  // Ends of the legs are embedded in the tile and seat.
  function sides(low,high,shade,tilt=0,inward=false){
    const k=1/Math.hypot(1,tilt);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,[x,z]=normals[inward?(i+2)%4:i];
      B.quad(low[i],low[j],high[j],high[i],[x*k,tilt*k,z*k],uv,blue,undefined,shade);
    }
  }
  for(const a of [-1,1]){
    for(const c of [-1,1])sides(ring(.179*a,.179*c,.024,.024,0),
      ring(.14*a,.14*c,.034,.034,.409),[.6,.73,1,.88]);
    box('white',u+.17*a,b+.091,v,.035,.046,.326,'#5789df');
    box('white',u,b+.091,v+.17*a,.326,.046,.035,'#5789df');
  }
  // At 01:45.8 the opening rises almost to the seat. Form the
  // moulded edge directly in the rim instead of four boxed aprons.
  const rim=(w,h)=>ring(0,0,w,w,h),grip=h=>ring(0,0,.063,.017,h);
  const bottom=rim(.17,.399),lower=rim(.182,.417),upper=rim(.182,.438),topEdge=rim(.174,.446);
  const hole=grip(.446),under=grip(.399);
  sides(bottom,lower,[.58,.58,.83,.83],-2/3);
  sides(lower,upper,[.83,.83,1,1]);
  sides(upper,topEdge,[1,1,1,1],1);
  sides(hole,under,[.42,.42,.17,.17],0,true);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    B.quad(topEdge[i],topEdge[j],hole[j],hole[i],[0,1,0],uv,blue);
    B.quad(bottom[j],bottom[i],under[i],under[j],[0,-1,0],uv,blue);
  }
  solid(u,v,.36,.36);
}

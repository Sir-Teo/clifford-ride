// The CA film crosses the flag at 00:02–00:05 and returns to the
// tiled walks at 01:46. Details of the low plinth are estimates.
export const mast={x:267.97,z:-153.49,top:13.83};
export const seat={x:298.82,z:-155.28};

export function platformLift(x,z,g){
  const dx=Math.abs(x-mast.x),dz=Math.abs(z-mast.z);
  if(dx>1.6||dz>2.52)return 0;
  const edge=Math.min(1,(1.6-dx)*3,(2.52-dz)*3);
  return .116+edge*(g(mast.x,mast.z)+.263-g(x,z)-.116);
}

export function forecourt({box,cyl,ground,solid}){
  const {x,z,top}=mast,h=ground(x,z),y=h+.263;
  // Two pink stone returns separated by the brass-coloured cover.
  box('plain',x,y-.375,z,2.81,.341,4.61,'#874d49');
  box('plain',x,y-.045,z,2.89,.045,4.69,'#b87975');
  for(const s of [-1,1]){
    box('plain',x,y+.001,z+s*1.176,2.79,.01,2.219,'#955454');
    box('plain',x+1.391*s,y+.011,z,.045,.011,4.56,'#d79a84');
    box('plain',x,y+.011,z+s*2.25,2.825,.011,.045,'#d79a84');
  }
  for(const [a,r,H,R,c] of [[0,.254,.112,.254,'#6d6963'],[.107,.224,.314,.139,'#979b9a'],
    [.413,.151,.071,.151,'#b0aaa0'],[.477,.098,top-.835,.048,'#aaaaa4'],
    [top-.38,.082,.093,.082,'#767572'],[top-.298,.082,.098,.027,'#d5cdb1']])
    cyl('metal',x,y+a,z,r,H,c,16,R);
  for(const a of [.139,.165])cyl('plain',x+.041,y+.774,z+a,.008,top-1.132,'#e9e1ce',5);
  box('metal',x+.063,y+.713,z+.1,.055,.34,.032,'#83807a');
  box('metal',x+.063,y+top-.354,z+.095,.073,.064,.234,'#757478');
  solid(x,z,.299,.299);
  // The low blue stackable stool in the 01:46 shot stands beside the
  // grass. Tapered splayed legs, open sides and a recessed seat grip.
  const {x:u,z:v}=seat,b=ground(u,v)+.113;
  const blue='#4064aa';
  for(const a of [-1,1]){
    for(const c of [-1,1]){
      box('plain',u+.157*a,b,v+.157*c,.056,.409,.056,blue,0,-.082*c,.082*a);
      box('plain',u+.174*a,b,v+.174*c,.061,.018,.061,'#24426d');
    }
    for(const [y,h,w,t] of [[.332,.081,.284,.141],[.111,.024,.326,.165]]){
      box('plain',u+t*a,b+y,v,.023,h,w,blue);
      box('plain',u,b+y,v+t*a,w,h,.023,blue);
    }
  }
  box('plain',u,b+.407,v,.364,.039,.364,'#5583c5');
  box('plain',u,b+.447,v,.106,.002,.023,'#203763');
  solid(u,v,.36,.36);
}

// The CA film crosses the flag at 00:02–00:05 and returns to the
// tiled walks at 01:46. Details of the low plinth are estimates.
export const mast={x:267.97,z:-153.49,top:9.73};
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

export function forecourt({box,cyl,ground,solid}){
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

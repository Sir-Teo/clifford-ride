// Sideline details visible in the Amap photographs. The notice text
// cannot be resolved, so use colour and layout without adding wording.
export function courtEdges({box,cyl,solid,ground}){
  const floor=(x,z)=>ground(x,z)+.104;
  const red='#bf372d',green='#2c5949',steel='#919897';
  for(const [x,z] of [[709,-392.07],[709.68,-392.09],[711,-392.03],
    [742.34,-392.11],[743.26,-392.03],[745.13,-392.14],[750.97,-402.7],[751,-404.3]]){
    const y=floor(x,z);
    box('plain',x,y+.318,z,.348,.089,.346,red);
    for(const a of [-1,1])for(const b of [-1,1]){
      box('plain',x+a*.133,y,z+b*.133,.056,.333,.06,red,0,-b*.076,a*.076);
    }
    solid(x,z,.34,.34);
  }
  // Tied shades stand beside the removable divider. The weighted feet
  // sit on the red strip between courts, outside the painted sidelines.
  for(const [x,z] of [[735.04,-401.8],[735.01,-410.65],[704.09,-405.33]]){
    const y=floor(x,z);
    box('metal',x,y,z,.61,.143,.61,'#444445');
    cyl('cultureTrim',x,y,z,.038,2.96,steel,8);
    cyl('cultureTrim',x,y+1.01,z,.19,.62,green,10,.087);
    cyl('cultureTrim',x,y+1.63,z,.087,.43,'#365a47',10,.182);
    cyl('cultureTrim',x,y+2.06,z,.182,.81,green,10,.039);
    cyl('cultureTrim',x,y+1.58,z,.108,.109,'#bbbfa2',10);
    solid(x,z,.61,.61);
  }

  for(const [x,w,c] of [[675.4,1.53,'#32638a'],[694.87,1.31,'#286385'],
    [705.6,.72,'#d7af39'],[727.2,1.36,'#2d6799'],[741.3,1.56,'#c16641']]){
    const y=floor(x,-391.4)+1.12;
    box('metal',x,y,-391.27,w,.759,.074,'#dad7c4');
    box('plain',x,y+.518,-391.223,w-.062,.206,.041,c);
    for(let j=0;j<4;j++)box('plain',x,y+.108+j*.103,-391.221,w*(j===0?.48:.78),.029,.036,'#757970');
  }
  for(const [x,w] of [[693.4,7.7],[725.5,5.9]]){
    const y=ground(x,-391.4)+2.84;
    for(const s of [-1,1]){
      box('metal',x+s*(w/2-.19),y-2.77,-391.294,.16,3.61,.155,green);
      box('metal',x,y+s*.609-.041,-391.266,w+.087,.083,.184,'#a2ae99');
    }
  }
  // Raised hinges and open leaves fold along the existing south fence.
  for(const [x,s] of [[697.4,-1],[701.6,1],[729.7,-1],[735.6,1]]){
    const z=-391.234,y=floor(x,z);
    box('metal',x,y,z,.139,2.57,.154,green);
    for(const h of [.31,2.2])cyl('cultureTrim',x,y+h,z+.07,.091,.16,steel,8);
    for(const h of [.284,1.33,2.51])box('metal',x+s*.798,y+h,z+.097,1.58,.069,.064,green);
    for(let i=1;i<=7;i++)box('metal',x+s*i*.225,y+.31,z+.097,.037,2.24,.042,green);
  }
}

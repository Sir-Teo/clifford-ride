// 28 December 2022. A split crown above the shorter crossarm at the
// bend outside 名望天下. Both feet sit inside the forecourt rail.
export function birdCourtLamp({box,ground,solid}){
  const x=780.44,z=-618.56,y=ground(x,z),iron='#313037',trim='#4f4a43';
  const pole=(u,h,w,H,d,c=iron)=>box('metal',x+u,y+h,z,w,H,d,c);
  pole(0,.03,.365,.186,.369);
  pole(0,.215,.294,.638,.301,trim);
  pole(0,.823,.216,5.567,.196);
  pole(0,6.364,.238,.056,.218,trim);
  for(const h of [6.94,7.49,8.01])pole(0,h,.181,.033,.047);
  for(const s of [-1,1]){
    pole(.086*s,6.38,.042,1.709,.065);
    box('metal',x+.689*s,y+8.102,z,1.408,.092,.246,iron,0,0,.123*s);
    box('courtGlow',x+.953*s,y+8.112,z,.746,.022,.174,'#fff5de',0,0,.123*s);
  }
  solid(x,z,.365,.369);

  const a=781.39,b=-618.71,h=ground(a,b);
  box('metal',a,h+.025,b,.247,.481,.245,trim);
  box('metal',a,h+.43,b,.097,4.044,.099,iron);
  box('metal',a+.795,h+4.103,b,1.651,.081,.091,iron);
  for(const u of [1.254,1.543]){
    box('metal',a+u,h+4.151,b,.048,.173,.053,iron);
    box('metal',a+u,h+4.292,b,.141,.146,.231,'#c2c1b6');
    box('metal',a+u,h+4.306,b+.119,.114,.112,.014,iron);
  }
  solid(a,b,.247,.245);
}

// North return on road 14. The return fence and the leaf are folded
// behind the paved walk. The red and white arm is raised for through use.
export function breezeNorthGate({ground,box,cyl,solid}){
  const x=-1104.6,z=225.52,y=ground(x,z)+.25;
  const stone='#cbb69e',base='#9e7b62',cream='#eee4d6',iron='#313732';
  const part=(u,v,b,w,d,h,color,m='plain')=>box(m,x+u,y+b,z+v,w,h,d,color);
  part(0,0,-.87,3.12,2.95,1.58,base);
  part(0,0,.71,3.03,2.88,1.81,'#354e51','metal');
  for(const s of [-1,1]){
    part(0,s*1.459,.675,3.15,.154,.116,cream);
    part(s*1.531,0,.675,.137,2.87,.116,cream);
    for(const t of [-1,1]){
      part(s*1.453,t*1.362,.69,.197,.19,1.87,stone);
      part(s*.487,t*1.452,.714,.054,.047,1.794,cream);
      part(s*1.53,t*.445,.714,.054,.047,1.794,cream);
    }
  }
  part(0,0,2.52,3.29,3.06,.379,stone);
  part(0,0,2.899,3.66,3.45,.15,cream);
  part(0,0,3.049,3.46,3.23,.12,base);
  solid(x,z,3.12,2.95,0);

  const X=x-1.37,Z=228.82,Y=ground(X,Z)+.175;
  box('metal',X,Y-.102,Z,.397,1.173,.395,'#c38a31');
  for(let j=0;j<9;j++)box('metal',X,Y+1.071+j*.318,Z,.085,.319,.09,j%2?cream:'#ae3831');
  solid(X,Z,.397,.395,0);

  // Stone end posts and a black iron return at the tablet.
  for(const U of [-1105.86,-1102.75]){
    const h=ground(U,239.34);
    box('plain',U,h-.225,239.34,.47,2.784,.47,base);
    box('plain',U,h+2.559,239.34,.615,.157,.615,cream);
    solid(U,239.34,.47,.47,0);
  }
  for(let j=0;j<15;j++){
    const u=-1105.59+j*.184,h=ground(u,239.34),rise=2.032+.253*Math.sin(j*Math.PI/14);
    box('metal',u,h+.152,239.34,.044,rise,.044,iron);
    cyl('metal',u,h+.152+rise,239.34,.056,.128,iron,5,.006);
  }
  const left=ground(-1105.7,239.34),right=ground(-1102.91,239.34);
  for(const h of [.29,1.66,1.968])
    box('metal',-1104.305,(left+right)/2+h,239.34,Math.hypot(2.804,right-left),
      .068,.078,iron,0,0,Math.atan2(right-left,2.79));
  solid(-1104.305,239.34,2.8,.08,0);
}

// The camera looks west along the drive beyond E's last villa. Keep
// the ironwork intact and a planted setback inside it. See kornville-e-lane.md.
const first=-514.22,end=-504.28,centre=478.2;
export function eLaneLift(x,z){
  if(x<first||x>end||z<centre-1.91||z>centre+1.91)return 0;
  return .116+.015*Math.max(0,(-512-x)/2.22);
}

export function eLaneFloor({buf,ground}){
  const b=buf('lane',end,centre);
  const point=(x,v,d=0)=>[x,ground(x,centre+v)+.116+.015*Math.max(0,(-512-x)/2.22)+d,centre+v];
  const face=(q,n,c)=>b.quad(...q,n,q.map(([x,,z])=>[x*.21,z*.21]),c);
  const xs=[first,-512,-510,-508,-506,end],up=[0,1,0],skirt=[.43,.42,.41];
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],x=xs[i];
    for(const s of [-1,1]){
      const v=s*1.91,forward=q=>s>0?q:q.reverse();
      face(forward([point(a,0),point(a,v),point(x,v),point(x,0)]),up,[.74,.73,.71]);
      face(forward([point(a,v,-.21),point(x,v,-.21),point(x,v),point(a,v)]),[0,0,s],skirt);
      if(i===xs.length-1)face(forward([point(x,0),point(x,v),point(x,v,-.21),point(x,0,-.21)]),[1,0,0],skirt);
    }
    if(i>1)face([point(a,-1.91,.003),point(a,1.91,.003),point(a+.017,1.91,.003),
      point(a+.017,-1.91,.003)],up,[.38,.37,.36]);
  }
}

export function eLaneCorner({box,cyl,ground,solid}){
  // A green, pale-bordered plate beside the last drive. No legible text.
  const X=-513.73,Z=475.39,Y=ground(X,Z),iron='#273632';
  cyl('metal',X,Y-.11,Z,.038,2.39,iron,8);
  box('metal',X,Y+1.93,Z,.063,.407,.889,'#e2e2cd');
  box('metal',X,Y+1.96,Z,.078,.347,.829,'#13665a');
  solid(X,Z,.11,.11);

  // Two dark lantern heads just outside the corner pier at the turn.
  const x=-500.56,z=493.71,y=ground(x,z);
  const rim=(h,r,H,R=r)=>cyl('metal',x,y+h,z,r,H,iron,8,R);
  rim(-.12,.164,.19);rim(.07,.121,.43,.074);rim(.5,.056,1.996,.044);
  rim(2.47,.082,.14,.031);
  box('metal',x,y+2.34,z,.065,.059,.56,iron);
  for(const s of [-1,1]){
    const v=z+s*.248;
    cyl('metal',x,y+2.393,v,.101,.099,iron,6,.143);
    cyl('white',x,y+2.49,v,.122,.312,'#c6c3a9',6,.172);
    cyl('metal',x,y+2.802,v,.214,.166,iron,6,.046);
    cyl('metal',x,y+2.959,v,.031,.091,iron,6,.009);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      box('metal',x+.148*Math.sin(a),y+2.486,v+.148*Math.cos(a),.022,.322,.022,iron,a,.159);
    }
  }
  solid(x,z,.29,.29);
}

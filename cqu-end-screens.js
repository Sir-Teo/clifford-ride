// East ends of C strips 18–20. The narrow screens are above the wall
// between opposing rear stair blocks, clear of the passage at ground level.
export function endScreens({box,fits},{n,north,south},edge){
  const [X,L]=north.p[1],[,R]=south.p[1],z=(L+R)/2;
  const x=edge(z),y=Math.max(north.base,south.base)+3.004;
  const trim='#60635d',pale='#dad9c7';
  // Offset vertical run, elbow and short return to the small square box.
  for(const [Z,d] of [[L,-1],[R,1]]){
    const u=X+.07,t=Z+d*.24;
    box('plain',u,y-.09,t,.134,6.41,.138,pale);
    box('plain',u,y+.13,t+d*.391,.12,.119,.86,pale);
    box('metal',u,y+.24,t+d*.78,.084,.51,.085,trim);
    box('plain',u,y+.72,t+d*.78,.182,.49,.285,pale);
    for(const h of [.58,2.02,3.47,4.91])
      box('metal',u,y+h,t,.156,.055,.172,trim);
  }
  // The shed roof slopes down towards the northern half. A solid panel
  // obscures most of the equipment on 18 and 20.
  const open=n===19,h=open?1.21:.99,d=R-L;
  box('plain',x-.034,y-.17,z,.20,.18,d,pale);
  box('metal',x-.67,y+h,z,1.42,.073,d+.06,open?'#868c7e':'#777b73',0,-.142);
  box('metal',x-.026,y+.062,z,.048,.052,d,trim);
  for(let j=0;j<=10;j++){
    const t=d*(j/10-.5);
    box('metal',x-.024,y,z+t,.046,h+t*.142+.026,.042,trim);
  }
  if(open){
    for(const Z of [z-.55,z+.55]){
      box('plain',x-.49,y,Z,.66,.106,1.052,pale);
      fits.push([3,x-.728,y+.456,Z,Math.PI/2,1,1,[.72,.73,.7]]);
    }
  }else{
    box('metal',x-.132,y-.247,z,.055,h+.247,d,n===18?'#494345':'#a0aaa0',0,-.142);
  }
}

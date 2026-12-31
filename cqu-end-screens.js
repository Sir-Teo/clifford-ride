// East ends of C strips 18–20. The narrow screens are above the wall
// between opposing rear stair blocks, clear of the passage at ground level.
export function endScreens({box,fits,buf,lin},{n,north,south},edge){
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
    box('metal',x-.056,y+.676,z,.052,.04,d,trim);
    for(const Z of [z-.55,z+.55]){
      box('plain',x-.49,y,Z,.66,.106,1.052,pale);
      fits.push([3,x-.728,y+.456,Z,Math.PI/2,1,1,[.72,.73,.7]]);
    }
    return;
  }
  // Only the top follows the roof. The sill meets the level wall cap.
  const b=buf('metal',x,z),c=lin(trim),uv=[[0,0],[1,0],[1,1],[0,1]];
  const p=(u,v,w=-.105)=>[x+w,y+v,z+u];
  const top=u=>p(u,h+.026+u*.142);
  const front=[1,0,0],infill=lin(n===18?'#494345':'#a0aaa0');
  const a=n===20?.69:d/2,r=d/2;
  b.quad(p(a,0),p(-r,0),top(-r),top(a),front,uv,infill);
  // The two photographed leaf outlines on 20 are flat strips welded
  // onto the front of the grille. Keep them in its existing metal batch.
  if(n===20){
    for(const mid of [-.32,.64])for(const side of [-1,1]){
      const leaf=(u,v)=>p(mid+side*u,v,.005);
      for(const [u,v,U,V] of [[0,.26,.092,.397],[.092,.397,.085,.497],
        [.085,.497,0,.615],[0,.26,.122,.337],[.122,.337,.32,.35]]){
        const a=side*(V-v),q=side*(u-U),r=.016/Math.hypot(a,q);
        b.quad(leaf(u-a*r,v-q*r),leaf(U-a*r,V-q*r),leaf(U+a*r,V+q*r),leaf(u+a*r,v+q*r),
          [1,0,0],uv,c);
      }
    }
    // The southern opening sits behind the panel, under a short return.
    const t=.422,w=-.209;
    b.quad(p(r,t),p(a,t),top(a),top(r),front,uv,infill);
    b.quad(p(r,t,w),p(a,t,w),p(a,t),p(r,t),[0,-1,0],uv,c);
    b.quad(p(a,0,w),p(a,0),p(a,t),p(a,t,w),[0,0,1],uv,c);
    b.quad(p(r,0,w),p(a,0,w),p(a,t,w),p(r,t,w),front,uv,lin('#454843'));
    b.quad(p(r,.682,.005),p(-r,.682,.005),p(-r,.718,.005),p(r,.718,.005),front,uv,c);
  }
}

// Three blue rectangles, with a much paler fourth quadrant in Esri's
// overhead. Keep the latter unmarked. Sideline dimensions are in metres.
const sheet=[[0,0],[1,0],[1,1],[0,1]];
export function deckCourts(W,y){
  const court=W.buf('kerb',-580,-537),line=W.buf('white',-580,-537);
  function rect(x,z,w,d,c,band=false){
    const p=(a,b)=>[x+w*a,y+(band?.019:.001),z+d*b];
    const q=[p(-.5,-.5),p(-.5,.5),p(.5,.5),p(.5,-.5)];
    (band?line:court).quad(...q,[0,1,0],q.map(([x,,z])=>[x*.27,z*.27]),W.lin(c));
  }
  const ink='#406363',white='#e8eceb';
  W.box('kerb',-580.1,y-.154,-537.06,46.9,.148,93.24,'#905846');
  for(const x of [-590.36,-569.76])for(const z of [-554.98,-518.94]){
    const pale=x< -580&&z> -530;
    rect(x,z,20.44,35.85,pale?'#b1a28f':'#386594');
    if(pale)continue;
    for(const s of [-1,1]){
      for(const a of [5.485,4.115])rect(x+s*a,z,.076,23.81,white,true);
      rect(x,z+s*11.885,10.99,.083,white,true);
      rect(x,z+s*6.4,8.282,.07,white,true);
      W.cyl('metal',x+s*6.35,y,z,.042,1.113,ink,6);
    }
    rect(x,z,.076,12.83,white,true);
    for(let i=0;i<6;i++)W.box('metal',x,y+.147+i*.14,z,12.7,.033,.022,ink);
    W.box('white',x,y+.994,z,12.7,.054,.038,white);
  }
  const steel=W.buf('metal',-580,-537);
  const fence=(x,z,X,Z)=>{
    const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),n=Math.ceil(L/4.1);
    const p=(s,h)=>[x+dx*s/L,y+h,z+dz*s/L],normal=[-dz/L,0,dx/L];
    for(let i=0;i<=n;i++)W.cyl('metal',x+dx*i/n,y,z+dz*i/n,.039,3.15,ink,5);
    for(let j=0;j<=8;j++){
      const h=.32+j*.35;
      steel.quad(p(0,h),p(L,h),p(L,h+.023),p(0,h+.023),normal,sheet,W.lin(ink));
    }
    for(let i=0;i<L;i+=.393)
      steel.quad(p(i,0),p(i+.017,0),p(i+.017,3.11),p(i,3.11),normal,sheet,W.lin(ink));
  };
  for(const x of [-600.68,-559.44])fence(x,-572.98,x,-501.03);
  for(const z of [-572.98,-536.96,-501.03])fence(-600.68,z,-559.44,z);
  for(const x of [-600.11,-560.02])for(const z of [-567.2,-537.6,-506.83]){
    W.cyl('metal',x,y,z,.076,5.88,ink,7);
    W.box('metal',x,y+5.62,z,.337,.349,1.04,ink);
    W.box('zfTube',x+(x< -580?.177:-.177),y+5.633,z,.042,.291,.968,'#fff4df');
  }
}

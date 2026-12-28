// 绿怡十六街. The covered terrace on the south side of the east entrance.
// Two street bearings show the corner opening, machine and sunflower net.
const uv=[[0,0],[1,0],[1,1],[0,1]],north=[0,0,-1];
const steel='#726147';
export function sixteenLaundry(W,lo,from,to,z){
  const {ground,box,buf,lin,walls}=W;
  const y=lo-.08,h=y+2.62,A=88.54,B=89.61;
  const Q=buf('white',87,z),M=buf('metal',87,z),cloth=buf('cloth',87,z);
  const frame=(x,v,w,d,b,t)=>box('metal',x,b,v,w,t-b,d,steel);
  // The front wall jogs out 1.4 m at the balcony. Two depths of
  // awning keep the steelwork flush right up to the underside of its sill.
  for(const [a,b,wall] of [[from,84.4,-490.2],[84.4,to,-488.8]]){
    const x=(a+b)/2,w=b-a,v=(z+wall)/2,d=wall-z;
    box('plain',x,y-.69,v,w,.69,d,'#cabda2');
    box('metal',x,h,v-.035,w,.051,d+.07,'#9d8d6e');
    const n=Math.ceil(w/.82);
    for(let j=1;j<=n;j++)frame(a+w*j/n,v,.035,d,h-.076,h);
  }
  for(const [x,pier] of [[from,.34],[81.87],[83.13,.27],[84.52],[85.87],[87.22],[88.26,.29],[A],[B],[to]]){
    if(pier){
      const b=ground(x,z)-.1;
      box('plain',x,b,z,pier,y+1.28-b,pier,'#ddd9cd');
      box('white',x,y+1.28,z,pier+.105,.086,pier+.105,'#d7d2be');
    }
    frame(x,z,.058,.058,y+(pier?1.366:0),h);
  }
  for(const b of [h-.286,h-.063]){
    frame((from+to)/2,z,to-from+.071,.055,b,b+.053);
    frame(to,(z-488.8)/2,.055,-488.8-z,b,b+.053);
  }
  // Square mesh under the rail with a clear, stepped return into the
  // private yard. The public stair at the neighbouring gable stays open.
  for(const [a,b] of [[from,A],[B,to]]){
    const X=(a+b)/2;
    box('plain',X,y+.142,z+.016,b-a,.954,.03,'#315957');
    frame(X,z,b-a,.036,y+1.086,y+1.127);
    for(let x=a+.31;x<b;x+=.49)frame(x,z+.045,.018,.018,y,y+1.25);
    walls.push([a,z,b,z]);
  }
  box('plain',to-.016,y+.142,(z-488.8)/2,.03,.954,-488.8-z,'#315957');
  frame(to,(z-488.8)/2,.036,-488.8-z,y+1.086,y+1.127);
  walls.push([to,z,to,-488.8]);
  for(let i=1;i<=2;i++)
    box('plain',(A+B)/2,y-.66,z-.297*(i-.5),B-A,.66-.165*i,.297,'#c9b28d');
  W.solid((A+B)/2,z-.073,B-A,.146);

  // The low planting stops before the parking taper eats into the verge.
  for(const [x,w] of [[81.42,2.79],[85.59,1.22],[87.08,1.64]])
    box('hedge',x,ground(x,z-.249)-.06,z-.249,w,.552,.328,'#abc17a');

  // Gold flower heads against the darker woven strip. Painted petals
  // surround a brown disc. Keep the corner to the right of the gate clear.
  const leaf=lin('#486538'),gold=lin('#ecc33e'),centre=lin('#684d29');
  box('hedge',84.01,y+1.079,z+.082,8.11,.126,.116,'#748454');
  for(let j=0;j<32;j++){
    const x=80.1+j*.252;
    if(Math.abs(x-83.13)<.21)continue;
    const v=y+1.205+.035*Math.sin(j*1.2);
    const p=(u,d)=>[x+u,v+d,z-.028];
    Q.quad(p(-.132,-.039),p(0,-.102),p(.129,.012),p(0,-.054),north,uv,leaf);
    Q.quad(p(-.037,-.038),p(-.037,.038),p(.037,.038),p(.037,-.038),north,uv,centre);
    const pt=(a,r)=>p(Math.cos(a)*r,Math.sin(a)*r);
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4+j;
      Q.quad(pt(a,.023),pt(a+.32,.061),pt(a,.079),pt(a-.32,.061),north,uv,gold);
    }
  }

  // A grey sheet clipped high at three points, then several smaller
  // pieces on the line across the open east corner. Fold over the rail
  // where the white and blue-green hand towels overlap.
  const drape=(x,v,t,w,l,c,east=false,shape)=>{
    const dye=lin(c),n=east?12:16;
    const p=(i,f)=>{
      const u=i/n-.5,q=w*u*(1+.19*f),d=.031*Math.cos(i*1.75)+f*.034;
      const Y=t-l*f-(1-f)*(w>.9?.25:.043)*Math.abs(Math.sin(u*2*Math.PI));
      return east?[x+d,Y,v+q]:[x+q,Y,v-d];
    };
    const garment=shape!==undefined;
    if(garment)box('metal',x,t-.048,v,.035,.078,.035,steel);
    const U=i=>shape/4+.006+.238*i/n;
    for(let i=0;i<n;i++){
      const a=Math.sin(i*1.75)*.48,b=Math.sqrt(1-a*a);
      const pattern=garment?[[U(i),.076],[U(i),.922],[U(i+1),.922],[U(i+1),.076]]:uv;
      (garment?cloth:Q).quad(p(i,1),p(i,0),p(i+1,0),p(i+1,1),east?[b,0,a]:[a,0,-b],pattern,dye,
        undefined,i%2?[.83,.76,1,.9]:[1,.85,.77,.86]);
    }
  };
  drape(81.44,z-.088,h-.254,1.06,1.64,'#a4a3a0');
  for(const [x,w,l,c,shape] of [[87.61,.46,.91,'#70b7ce',3],[88.06,.41,.67,'#e4d5c2',0],[89.86,.43,.78,'#eee5d4',0],
    [90.28,.36,.64,'#96816f',1],[90.72,.49,.92,'#71acc9',3]])drape(x,z,h-.264,w,l,c,false,shape);
  drape(90.28,z-.065,y+1.157,.46,.88,'#e2dac8');
  drape(90.14,z-.124,y+1.155,.43,.4,'#436f62');
  for(const [i,c] of ['#dfd3b8','#77a9c7','#e2decd'].entries())
    drape(to,z+.47+i*.61,h-.26,.56,.976,c,true,[0,1,2][i]);

  // White front-loader on the back wall. Model the hoop, recessed glass,
  // control strip and detergent bottle at the scale visible from the road.
  const x=89.1,v=-489.625;
  box('white',x,y,v,.633,.851,.654,'#e2dfdb');
  box('white',x,y+.683,v-.334,.632,.139,.021,'#cdc8b9');
  box('metal',x+.155,y+.716,v-.349,.217,.068,.018,'#444343');
  const disc=(a,r,d)=>[x+r*Math.cos(a),y+.379+r*Math.sin(a),v-.33-d];
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8,b=a+Math.PI/8;
    for(const [r,d,R,D,tint] of [[.221,0,.207,.047,[.47,.43,.39]],[.207,.047,.154,.041,[.73,.73,.71]],[.154,.041,0,.008,[.029,.041,.049]]])
      M.quad(disc(a,r,d),disc(a,R,D),disc(b,R,D),disc(b,r,d),north,uv,tint);
  }
  W.cyl('white',x-.16,y+.851,v,.047,.201,'#ece9dd',8,.03);
  W.cyl('metal',x-.16,y+1.052,v,.028,.043,'#895039',8);
  box('white',x+.441,y+.256,v-.43,.264,.055,.256,'#9b3546');
  for(const a of [.34,.54])for(const b of [.335,.52])box('white',x+a,y,v-b,.033,.256,.033,'#a53649');
}

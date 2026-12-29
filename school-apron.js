// West of the vaulted gym. The road falls to the north so a straight
// ramp starting at the corner would be too steep. Two flights share a
// return landing. See docs/school-sports.md for the evidence limits.
const ivory='#eeeae0',shadow='#aaa69b',steel='#c2c5bf';
export const gymDoorZ=-373.95;
const north=-396,south=-351.5,edge=253.25,baseX=258.23;
const first=258.35,divider=260.46,last=262.57,head=-394.57,turn=-392.43;
const toe=-380.7,landing=-384.39,end=gymDoorZ-6.321;
const riser=.14,step=.329,topTread=262.46;
const uv=[[0,0],[0,1],[1,1],[1,0]];
const clamp=t=>Math.min(1,Math.max(0,t));
const apron=g=>g(265,gymDoorZ+6.7)+.099;
const mix=(a,b,t)=>a+(b-a)*t;

function yardHeight(x,z,g,floor){
  const ground=g(x,z)+.055;
  // Ease out to the service lane. Keep a level strip in front of the
  // bottom riser even though the footway is nearly a metre lower.
  const k=clamp((x-edge)/(baseX-edge))*clamp((z-north)/14.6);
  return mix(ground,Math.max(ground,floor),k);
}

export function rampLevel(x,z,g){
  if(x<edge||x>265||z<north||z>south)return;
  const y=apron(g),mid=y+4.5*riser,top=y+9*riser;
  if(z>=head&&z<=end&&x>=first){
    if(x>=divider&&z>=landing)return top;
    if(x<=last){
      if(z<=turn)return mid;
      if(x>=divider)return mix(mid,top,(z-turn)/(landing-turn));
      if(z<=toe)return mix(mid,y,(z-turn)/(toe-turn));
    }
  }
  if(Math.abs(z-gymDoorZ)<=6.322&&x>=topTread-8.5*step){
    const t=Math.max(0,Math.min(8,(topTread-x)/step));
    return top-t*riser;
  }
  return yardHeight(x,z,g,y);
}

// Keep the vehicle wall. Only the visible masonry opens at the landing.
export function gymDoorWall(batch,[x,z],[X,Z],n,bottom,top,g,paint,
  coords=[[0,0],[1,0],[1,1],[0,1]],shade){
  if(x!==265||X!==265||Math.min(z,Z)>gymDoorZ-1||Math.max(z,Z)<gymDoorZ+1)return false;
  const y=rampLevel(x,gymDoorZ,g),s=Math.sign(Z-z),a=gymDoorZ-s,b=gymDoorZ+s;
  const wall=(u,v,lo,hi)=>{
    if(hi>lo)batch.quad([x,lo,u],[x,lo,v],[x,hi,v],[x,hi,u],n,coords,paint,undefined,shade);
  };
  wall(z,a,bottom,top);wall(b,Z,bottom,top);
  wall(a,b,bottom,Math.min(top,y-.012));wall(a,b,Math.max(bottom,y+2.404),top);
  return true;
}

function switchback(W,y){
  const mid=y+4.5*riser,high=y+9*riser;
  const B=W.buf('plain',260,turn);
  const face=(a,b,c,d,n,col)=>B.quad(a,b,c,d,n,uv,W.lin(col));
  const bottom=W.ground(260,head)-.19;
  const flight=(l,r,a,b,h,H)=>{
    const dz=b-a,rise=H-h,length=Math.hypot(dz,rise);
    face([l,h,a],[l,H,b],[r,H,b],[r,h,a],[0,dz/length,-rise/length],'#d5d1c6');
    for(const x of [l,r])face([x,h,a],[x,bottom,a],[x,bottom,b],[x,H,b],[x===l?-1:1,0,0],shadow);
    for(const [z,v] of [[a,h],[b,H]])face([l,bottom,z],[r,bottom,z],[r,v,z],[l,v,z],[0,0,z===a?-1:1],shadow);
  };
  flight(first,last,head,turn,mid,mid);
  flight(first,divider,turn,toe,mid,y);
  flight(divider,last,turn,landing,mid,high);
  flight(divider,264.75,landing,end,high,high);
  const rail=(x,z,X,Z,h,H)=>{
    const run=Math.hypot(X-x,Z-z),rise=H-h,len=Math.hypot(run,rise),rot=Math.atan2(X-x,Z-z);
    const tilt=-Math.atan2(rise,run),L=Math.ceil(run/1.32);
    const panel=(m,w,offset,height,c)=>W.box(m,(x+X)/2,(h+H)/2+offset,(z+Z)/2,w,height,len,c,rot,tilt);
    panel('plain',.134,-.087,.747,ivory);
    panel('white',.162,.651,.053,'#f7f5ea');
    panel('metal',.052,.947,.047,steel);
    W.solid((x+X)/2,(z+Z)/2,x===X?.162:run,x===X?run:.162);
    for(let i=0;i<=L;i++)W.cyl('metal',mix(x,X,i/L),mix(h,H,i/L)+.653,mix(z,Z,i/L),.02,.307,steel,7);
  };
  for(const x of [first,last])rail(x,head,x,turn,mid,mid);
  rail(first,head,last,head,mid,mid);
  rail(first,turn,first,toe,mid,y);
  rail(divider,turn,divider,landing,mid,high);
  rail(last,turn,last,landing,mid,high);
  rail(last,landing,264.72,landing,high,high);
  rail(divider,landing,divider,end,high,high);
}

function treads(W,y){
  for(let i=0;i<9;i++){
    const x=topTread-i*step,h=y+(9-i)*riser,w=i===0?265-topTread+step/2:step;
    W.box('plain',x+(w-step)/2,y-.131,gymDoorZ,w+.001,h-y+.131,12.644,'#cac5b8');
    W.box('plain',x-step/2+.018,h-.027,gymDoorZ,.045,.026,12.626,ivory);
    // Dark shallow channels at the tile joints of each riser.
    for(let j=-10;j<=10;j++)W.box('plain',x-step/2-.003,h-.137,gymDoorZ+j*.595,.008,.108,.009,'#9c958a');
  }
  for(const side of [-1,1]){
    const z=gymDoorZ+side*6.53,x=topTread-8.5*step;
    const w=side<0?2.484:2.82,rise=w*riser/step;
    for(let i=0;i<14;i++){
      const q=(i+.5)/14;
      W.box('plain',x+q*w,y-.173,z,w/14+.001,1.05+rise*q,.374,'#e4e0d4');
    }
    W.box('white',x+w/2,y+.833+rise/2,z,Math.hypot(w,rise)+.03,.108,.402,ivory,0,0,Math.atan2(rise,w));
    W.solid(x+w/2,z,w,.395);
  }
}

export function recreationApron(W){
  const y=apron(W.ground),height=(x,z)=>yardHeight(x,z,W.ground,y);
  const tile=(a,b,A,B,col,h=0,m='pave')=>{
    const p=(x,z)=>[x,height(x,z)+h,z],list=[p(a,b),p(a,B),p(A,B),p(A,b)];
    W.buf(m,a,b).quad(...list,[0,1,0],list.map(([x,,z])=>[.415*x,.415*z]),W.lin(col));
  };
  for(const [x,X,c] of [[edge,256.32,'#928c84'],[256.32,baseX,'#b2ada4'],[baseX,265,'#b2ada4']]){
    const n=Math.ceil((X-x)/1.04);
    for(let j=0;j<n;j++)for(let i=0;i<45;i++){
      const v=north+(south-north)*i/45;
      tile(mix(x,X,j/n),v,mix(x,X,(j+1)/n),v+(south-north)/45,c);
      if(j===0&&x===edge)tile(256.25,v,256.35,v+(south-north)/45,'#d1ac5b',.021,'white');
    }
  }
  for(let i=0;i<17;i++){
    const z=-394.82+i*2.623;
    for(let x=edge;x<256;x++)tile(x,z,x+1,z+.086,'#dadad1',.018,'white');
  }
  for(const z of [-391,-385.29,-379.32,-372.96,-366.18,-358.76]){
    const x=257.78,h=height(x,z);
    W.cyl('metal',x,h-.057,z,.283,.068,'#4b4842',14);
    W.cyl('metal',x,h+.01,z,.235,.018,'#737065',14);
    for(let i=-2;i<=2;i++)W.box('metal',x+i*.065,h+.029,z,.029,.012,.343,'#414040');
  }
  // Bins to the right of the steps. Their mouths face the lane.
  for(const z of [-366.39,-365.87]){
    const x=261.44,h=height(x,z);
    W.box('metal',x,h,z,.439,.879,.51,'#463d32');
    for(let j=-2;j<=2;j++)W.box('plain',x-.226,h+.096,z+j*.088,.022,.552,.068,'#925839');
    W.box('metal',x-.226,h+.681,z,.021,.128,.302,'#271e1c');
    W.box('metal',x,h+.878,z,.501,.044,.524,'#514539');
  }
  W.solid(261.44,-366.13,.501,1.045);
  for(let i=0;i<6;i++){
    const z=-364.08+i*2.19;
    W.box('hedge',261.93,height(261.93,z)-.19,z,1.444,1.052,2.19,'#688153');
  }
  W.solid(261.93,-358.605,1.444,13.14);
  switchback(W,y);
  treads(W,y);
  return y+9*riser;
}

// The Open Day map puts 小广场 on this axis between the two blocks.
// Continue the driveway over the grass gap, easing down to the plaza.
export function gateWalkLift(x,z){
  if(x>=267&&x<=281&&z>=-310.55&&z<=-306.45)return .045+.103*(281-x)/14;
}

export function gateWalk(W){
  const mesh=W.buf('pave',274,-308);
  function stone(x,z,X,Z,c){
    const p=(u,v)=>[u,W.ground(u,v)+gateWalkLift(u,v),v];
    mesh.quad(p(x,z),p(x,Z),p(X,Z),p(X,z),[0,1,0],
      [[x,z],[x,Z],[X,Z],[X,z]].map(([u,v])=>[u*.37,v*.37]),W.lin(c));
  }
  for(let i=0;i<14;i++){
    const x=267+i;
    for(const [a,b] of [[-310.55,-310.28],[-310.28,-309],[-309,-307.81],[-307.81,-306.72],[-306.72,-306.45]])
      stone(x,a,x+1,b,b-a<.3||i===3||i===12?'#b98d7a':'#e0dbcf');
  }
  // Temporary open-day wayfinding, drawn for the game. East is ahead.
  const x=286.9,z=-304.43,y=W.ground(x,z);
  for(const k of [-1,1]){
    W.box('metal',x,y-.125,z+.83*k,.088,2.249,.089,'#627070');
    W.box('plain',x,y-.067,z+.83*k,.388,.226,.256,'#a8a49b');
  }
  W.box('plain',x,y+.682,z,.106,1.443,1.964,'#153c55');
  W.box('metal',x,y+2.123,z,.206,.043,2.035,'#687980');
  W.sign('',x-.056,y+1.4,z,-Math.PI/2,1.895,1.376,{bg:'#fff8eb',glow:.25,pixelsPerMetre:236,
    draw(g,w,h){
      g.scale(w/500,h/360);
      g.fillStyle='#153c55';g.fillRect(0,0,500,74);
      g.fillStyle='#fff9e9';g.font='bold 35px sans-serif';g.textAlign='center';
      g.fillText('小广场   ·   OPEN DAY',250,38);
      for(const [i,[arrow,title,en]] of [
        ['↖','国际楼','International'],['←','体艺楼','Recreation'],['→','中学楼','Secondary']
      ].entries()){
        const v=122+91*i;
        g.fillStyle=i?'#207769':'#b64934';g.font='bold 61px sans-serif';g.fillText(arrow,54,v);
        g.fillStyle='#143c53';g.font='bold 34px sans-serif';g.fillText(title,164,v);
        g.font='bold 29px sans-serif';g.fillText(en,356,v,234);
        if(i<2){g.fillStyle='#c1c9c0';g.fillRect(18,v+43,464,2)}
      }
    }});
  W.solid(x,z,.384,1.976);
}

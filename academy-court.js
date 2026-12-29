// Upper Elementary, building 5776. The paired sports markings are visible
// in the current vertical image. See docs/school-tour.md for earlier views.
const uv=[[0,0],[1,0],[1,1],[0,1]];
const tile='#eeeae1',frame='#bbc2c0',teal='#498f8e';
function paint(g,w,d){
  g.fillStyle='#b4a68f';g.fillRect(0,0,w,d);
  g.fillStyle='#d1c3b1';
  for(let i=0;i<34;i++)for(let j=0;j<44;j++)g.fillRect(i*.6+.014,j*.6+.014,.572,.572);
  g.fillStyle='#af554b';g.fillRect(.25,.3,15.64,21.32);
  for(const a of [1.036,8.475]){
    g.fillStyle='#316f5e';g.fillRect(a,4.122,6.1,13.4);
    g.fillStyle='#396e5a';
    for(let j=0;j<9;j++)g.fillRect(a,4.122+j*1.48,6.1,.714);
    // Paint directly on the slab. A second strip of geometry vanishes
    // behind the offset pavement at shallow rider-height angles.
    g.fillStyle='#ebece4';
    const line=.062;
    for(const x of [0,.46,5.64,6.1])g.fillRect(a+x-line/2,4.122,line,13.4);
    for(const z of [0,.76,4.72,8.68,12.64,13.4])g.fillRect(a,4.122+z-line/2,6.1,line);
    for(const z of [0,8.68])g.fillRect(a+3.05-line/2,4.122+z,line,4.72);
  }
  // Two shaded edges of the yard show through as the sun moves.
  const edge=g.createLinearGradient(0,0,w,0);
  for(const [t,c] of [[0,'#3c353b8c'],[.074,'#3c353b00'],[.87,'#3c353b00'],[1,'#3c353b8c']])edge.addColorStop(t,c);
  g.fillStyle=edge;g.fillRect(0,0,w,d);
}

function courtLights(W,t,x,z,yaw,length,count){
  const nx=Math.sin(yaw),nz=Math.cos(yaw),normal=[nx,0,nz];
  const v=(u,y,d)=>[x+u*nz+d*nx,t.lo+y,z-u*nx+d*nz];
  const panel=(m,u,y,d,w,h,c)=>{
    const a=u-w/2,b=u+w/2;
    W.buf(m,x,z).quad(v(a,y,d),v(b,y,d),v(b,y+h,d),v(a,y+h,d),normal,uv,
      Array.isArray(c)?c:W.lin(c),undefined,[.97,.97,.77,.77]);
  };
  const H=(t.top-t.lo-.98)/6,k=length/count;
  for(let j=0;j<6;j++){
    const y=j*H;
    W.box('plain',...v(0,y+H-.25,.189),length,.271,.427,tile,yaw);
    for(let i=0;i<count;i++){
      const u=(i+.5)*k-length/2,w=k-1.02;
      const door=!j&&i===0;
      const bottom=y+(door?-.14:.856);
      const height=door?2.91:1.914;
      panel('plain',u,bottom-.084,.042,w+.173,height+.153,'#546364');
      panel('foyer',u,bottom,.061,w,height,[.66,.86,.93]);
      for(let b=0;b<=6;b++)panel('metal',u+w*(b/6-.5),bottom,.095,.053,height,frame);
      panel('metal',u,bottom+height*.72,.098,w,.061,frame);
      if(!door)panel('plain',u,y+.123,.092,w+.165,.673,teal);
      else for(const s of [-1,1])panel('metal',u+s*.134,.8,.104,.065,.432,frame);
    }
  }
}

export function upperCourt(W,t){
  const {box,cyl}=W;
  W.patch(296.9,-253.7,317.3,-227.3,W.compact?16:32,paint,.08);
  // The service housings just overlap the parapet. Both graphics modes
  // use the same ten covers and the circular stair head.
  const h=t.top;
  cyl('plain',307.3,h-.5,-272.5,6.2,3.6,'#8b857b',28);
  cyl('white',307.3,h+3.1,-272.5,6.6,.35,tile,28);
  for(const x of [291.8,321.5])for(let i=0;i<5;i++){
    box('plain',x,h-.5,-260+i*10,8,2.9,7.6,'#a39d92');
    box('plain',x,h+2.4,-260+i*10,8.6,.22,8.2,'#b0a99c');
  }
  box('plain',307.2,h-.5,-209,9.5,1.6,34,'#99938a');
  courtLights(W,t,307.1,-254,0,21,3);
  courtLights(W,t,307.1,-227,Math.PI,21,3);
  courtLights(W,t,296.6,-240.5,Math.PI/2,27,4);
  courtLights(W,t,317.6,-240.5,-Math.PI/2,27,4);
}

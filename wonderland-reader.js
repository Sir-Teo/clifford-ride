// 迎福路 at the east end of the coach drop-off. In the 2019 and
// 2022 panoramas the lane joins the street beside a low parking reader.
export function readerVerge(items){
  for(const t of items){
    const {x,z,k}=t;
    if(x<480||x>503||z< -898||z> -889)continue;
    if(k===4&&z<=-896.6){
      const i=[484.7,490.9,497.1].indexOf(x);
      if(i<0)continue;
      t.x=492.25+i*3.52;t.z=-892.5;t.s=Math.PI;
      t.c=i===1?[.018,.019,.021]:[.9,.89,.85];
      t.parkModel=i===1?1:0;t.samplePaint=1;
    }else if(k<=2){
      t.z+=5.37;
    }
  }
}

export function readerDrive(x,z){
  return x>=478.4&&x<501.75&&z>=-896.45&&z< -889.25;
}

export function readerCourt({box,buf,solid,ground,lin,sign}){
  const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
  const pad=(a,b,c,d,h,tint,m='lane')=>{
    const p=(x,z)=>[x,ground(x,z)+h,z];
    buf(m,a,c).quad(p(a,c),p(a,d),p(b,d),p(b,c),up,uv,lin(tint));
  };
  for(let x=478.4;x<501.75;x+=1.5)for(let z=-896.75;z< -889.25;z+=1.5)
    pad(x,Math.min(501.75,x+1.5),z,z+1.5,.124,'#c4c2b9');
  // Narrow metal inspection covers run across the parking mouth.
  for(let i=0;i<31;i++){
    const x=480.65+.67*i;
    pad(x,x+.632,-894.83,-892.55,.139,'#95928b','laneIron');
  }
  const x=479.71,z=-894.59,y=ground(x,z)+.124;
  const post=(x,z,w,h,d,col)=>box('metal',x,ground(x,z)+.124,z,w,h,d,col);
  post(x,z,2.57,.21,.79,'#dbac48');
  post(x,z,.42,1.13,.43,'#a37647');
  post(x-.79,z,.09,1.34,.1,'#424344');
  box('metal',x-.79,y+1.19,z,.85,.46,.12,'#302e29');
  // Raised boom keeps this continuous with the driving surface.
  box('white',x,y+1,z,.096,3.57,.086,'#ecece2');
  for(let j=0;j<4;j++)box('metal',x,y+1.41+j*.87,z,.104,.27,.094,'#ac3933');
  solid(x,z,2.57,.79);
  const px=500.84,pz=-889.67;
  post(px,pz,1.31,2.44,.25,'#423c46');
  sign('P   →',px,ground(px,pz)+1.93,pz-.131,Math.PI,1.23,.75,
    {bg:'#423c46',fg:'#faf7ef',fill:.92,glow:.38});
  solid(px,pz,1.31,.25);
  for(let i=0;i<4;i++){
    const a=490.49+3.52*i;
    pad(a,a+.095,-894.87,-889.66,.152,'#e3dfd1','paint');
  }
}

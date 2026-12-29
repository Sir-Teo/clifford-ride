// West shop row, between the service drive and the southwest corner.
// The 2021 sign is on the left looking east. See docs/office-bank.md.

export function officeBank({ground,box,sign,buf,lin},lo){
  const top=lo+4.77,yaw=-Math.PI/2,slate='#202127',steel='#54565a';
  // Reuse the hall, lamp and glass batches from the adjoining entrance.
  const lights=buf('officeLED',629,-931),uv=[[0,0],[1,0],[1,1],[0,1]];
  // Continuous steel fascia and the open ribbed underside. The last
  // three ribs turn east around the glazed return onto 迎福路.
  box('metal',628.89,top,-940.74,2.75,.12,48.1,slate);
  box('metal',627.51,top-.1,-940.74,.14,.53,48.1,slate);
  for(let j=0;j<31;j++){
    const z=-917.57-1.55*j;
    box('metal',628.94,top-.135,z,2.8,.153,.074,steel);
    box('conventionLamp',628.21,top-.19,z,.114,.064,.12,'#ffe8bb');
  }
  box('metal',633.01,top,-917.66,5.73,.12,1.96,slate);
  for(let j=0;j<5;j++){
    const x=630.34+1.22*j;
    box('metal',x,top-.135,-917.66,.087,.152,1.96,steel);
    box('conventionLamp',x,top-.19,-917.09,.071,.067,.19,'#ffe8bb');
  }
  const mid=-931.06;
  for(let j=-1;j<=1;j++){
    const z=mid+j*7.31,y=ground(629.8,z);
    box(j?'plain':'conventionHall',629.91,y-.4,z,.26,top-y+.39,7.32,slate);
    for(let i=-2;i<=2;i++){
      const Z=z+1.144*i;
      box('metal',629.798,y+.03,Z-.55,.067,top-y-2.02,.045,slate);
      box('conventionGlass',629.757,y+.04,Z,.067,top-y-2.02,1.091,'#729099');
      box('metal',629.698,y+2.73,Z,.079,.076,1.14,steel);
      if(!j){
        box('conventionLamp',629.698,y+1.18,Z,.073,.092,1.12,'#fff9c7');
        if(Math.abs(i)===1)box('metal',629.61,y+.92,Z-i*.452,.082,.76,.049,'#bec1bb');
      }
    }
    if(j!==0)for(const d of [-1,1])box('conventionLamp',629.61,y+1.67,z+3.12*d,.164,1.07,.28,'#ffe1a2');
  }
  // The fascia has a continuous red sill below the white panel.
  box('conventionLamp',629.67,top-1.99,mid,.18,1.73,6.11,'#ece6db');
  box('white',629.56,top-2,mid,.1,.128,6.11,'#ce152a');
  sign(['中国银行','BANK OF CHINA'],629.525,top-1.09,mid+.53,yaw,3.39,1.42,
    {fg:'#504541',weight:800,fill:.98,glow:.36});
  sign('',629.52,top-1.09,mid-1.91,yaw,1.24,1.24,{glow:.91,draw(g,w,h){
    g.save();g.translate(w/2,h/2);g.scale(w,h);
    g.strokeStyle='#ac1324';g.lineWidth=.095;g.beginPath();g.arc(0,0,.423,0,2*Math.PI);
    g.moveTo(0,-.42);g.lineTo(0,-.14);g.moveTo(0,.14);g.lineTo(0,.42);
    g.stroke();g.strokeRect(-.142,-.142,.284,.284);g.restore();
  }});
  // The door to the north has a blue rather than red sill. Its name
  // is obscured by palms from this station.
  box('conventionHall',629.67,top-1.99,mid-7.31,.18,1.73,6.11,'#dddcd1');
  box('white',629.56,top-2,mid-7.31,.1,.128,6.11,'#235597');
  for(const [z,c] of [[mid,'#f51e26'],[mid-7.31,'#2756bc']]){
    const p=(u,v)=>[629.498,top-2+v,z+u];
    lights.quad(p(-3,0),p(3,0),p(3,.125),p(-3,.125),[-1,0,0],uv,lin(c));
  }
  // Soft spill from the glazing across the forecourt. Follow the
  // ground in short sections so the light stays above the paving bands.
  for(let i=-4;i<4;i++){
    const p=(x,k)=>{
      const z=mid+k*1.05;
      return [x,ground(x,z)+.118,z];
    };
    const intensity=k=>Math.min(1,(4-Math.abs(k))*.65);
    lights.quad(p(626,i),p(626,i+1),p(629.65,i+1),p(629.65,i),[0,1,0],uv,
      lin('#5e4226'),undefined,[0,0,intensity(i+1),intensity(i)]);
  }
  // Dark curved granite bands over the existing apron, with no level change.
  const path=buf('pave',628,mid);
  for(let j=-2;j<=2;j++){
    const p=(k,s)=>{
      const x=626.89+k*.39,z=mid+j*2.41+.177*(x-628.66)**2+s;
      return [x,ground(x,z)+.106,z];
    };
    for(let k=0;k<7;k++){
      const q=[p(k,0),p(k,.22),p(k+1,.22),p(k+1,0)];
      path.quad(...q,[0,1,0],q.map(([x,,z])=>[x,z]),lin('#918c80'));
    }
  }
}

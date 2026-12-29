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
    }
    if(j!==0)for(const d of [-1,1])box('conventionLamp',629.61,y+1.67,z+3.12*d,.164,1.07,.28,'#ffe1a2');
  }
  // Paired glass leaves with round pulls and a red safety strip.
  // The door frames and notices sit just clear of the glazing.
  const y=ground(629.8,mid),trim=buf('conventionHall',629,mid);
  const face=(x,z,h,w,t,c)=>{
    const p=(u,v)=>[x,y+h+v,mid+z+u];
    trim.quad(p(-w/2,0),p(w/2,0),p(w/2,t),p(-w/2,t),[-1,0,0],uv,lin(c));
  };
  for(const d of [-1,1]){
    for(const u of [.59,.79])face(629.679,d*u,.098,.028,2.63,'#bac0bd');
    face(629.673,d*1.66,1.36,2.03,.098,'#a91d31');
    face(629.665,d*1.88,1.26,.27,.41,'#ede9d9');
    face(629.665,d*1.47,1.41,.4,.67,'#9e4345');
    face(629.657,d*1.47,1.59,.34,.048,'#edcfc2');
    const p=(i,r)=>[629.602,y+1.167+r*Math.sin(i*Math.PI/8),mid+d*.69+r*Math.cos(i*Math.PI/8)];
    for(let i=0;i<16;i++){
      trim.quad(p(i,.177),p(i+1,.177),p(i+1,.15),p(i,.15),[-1,0,0],uv,
        lin(i%8<3?'#f0ecdf':'#9a9d98'));
    }
  }
  // Silver side panel under the red header, opposite a narrow notice.
  face(629.676,-2.39,.09,.82,2.63,'#999a98');
  face(629.668,-2.39,1.53,.81,1.18,'#9f1427');
  face(629.661,-2.39,1.64,.72,.82,'#e7dfd6');
  // The 24 on the north panel is the only legible part of this notice.
  const ink='#30283a';
  for(const h of [1.8,2.02,2.24])face(629.65,-2.535,h,.204,.057,ink);
  face(629.65,-2.461,2.077,.056,.163,ink);
  face(629.65,-2.609,1.857,.056,.163,ink);
  face(629.65,-2.346,2.02,.056,.277,ink);
  face(629.65,-2.19,1.8,.056,.497,ink);
  face(629.65,-2.262,2.02,.112,.057,ink);
  face(629.66,2.47,1.12,.31,1.53,'#dededb');
  face(629.651,2.47,1.35,.31,.1,'#378491');
  for(let i=0;i<5;i++)face(629.651,2.47,1.65+i*.115,.22,.029,'#767d83');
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

// Looking north at the teaching block in the CA film at 01:39.57.
// Only the rooftop fittings live here. The six storeys, two courts
// and pool are registered to the surveyed footprint in academy-site.
const ivory='#f6f5ec',grey='#b7b7ad',alloy='#c3c6c4',cool='#858e90';
const sides=[-1,1],up=[0,1,0];
// The two top quadrants are weathered bitumen and pale concrete.
// The bottom two are the fan guard and the coil on the opposite side.
function surfaces({cv,tx,mats,compact}){
  if(!mats?.white||!cv||!tx)return 'plain';
  if(mats.courtRoof)return 'courtRoof';
  const size=compact?512:1024,[c,g]=cv(size,size);
  g.scale(size/1024,size/1024);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  let seed=5776;
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let side=0;side<2;side++){
    g.save();g.translate(512*side,0);
    rect(0,0,512,512,side?'#d2cfc4':'#68645f');
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      rect(i*128,j*128,128,128,r()>.43?'#6359440a':'#fffff811');
      rect(i*128,j*128,1.4,128,'#32281e62');
      rect(i*128,j*128,128,1.25,'#32281e62');
      if(!side&&r()>.73)rect(i*128+2,j*128+2,18+r()*106,14+r()*65,'#34313444');
    }
    for(let i=0;i<180;i++){
      const x=512*r(),y=512*r(),d=4+r()*68;
      const t=g.createRadialGradient(x,y,.1,x,y,d);
      t.addColorStop(0,r()>.43?'#403d3721':'#fff8e71f');t.addColorStop(1,'#726d6700');
      g.fillStyle=t;g.fillRect(x-d,y-d,2*d,2*d);
    }
    // Match the fleck density per texel on the smaller sheet.
    const scale=compact?2:1;
    for(let i=0;i<5200/(scale*scale);i++)
      rect(512*r(),512*r(),scale*(1+r()*5),scale*(.7+r()*2),r()>.5?'#281b1622':'#fff9e21c');
    g.restore();
  }
  rect(0,512,512,512,'#e9e7d9');
  rect(393,516,5,501,'#c2bfb3');
  rect(416,551,61,24,'#748998');
  for(let k=0;k<8;k++)rect(416,798+k*22,62,7,'#98988e');
  g.save();g.translate(199,769);g.scale(.99,1.23);
  function dot(radius,color){
    g.beginPath();g.arc(0,0,radius,0,2*Math.PI);g.fillStyle=color;g.fill();
  }
  dot(189,'#a3a194');dot(183,'#ebe9dd');dot(175,'#404647');
  for(let k=0;k<4;k++){
    g.rotate(Math.PI/2);g.beginPath();g.ellipse(55,76,48,76,-.8,0,Math.PI*2);
    g.fillStyle='#737c78';g.fill();
  }
  for(let k=0;k<12;k++){g.rotate(Math.PI/6);rect(-1,0,2,174,'#d9d7ce')}
  for(let k=39;k<175;k+=13){
    g.beginPath();g.arc(0,0,k,0,Math.PI*2);g.lineWidth=3;g.strokeStyle='#c2c5c2';g.stroke();
  }
  dot(32,'#dedfd9');g.restore();
  rect(512,512,512,512,'#6b706c');
  for(let i=524;i<1017;i+=9)rect(i,512,3,512,'#393e40');
  for(let i=544;i<1024;i+=65)rect(512,i,512,4,'#aaa99f');
  for(let i=672;i<1015;i+=182)rect(i,512,7,512,'#c3c3b7');
  const m=mats.courtRoof=mats.white.clone();
  m.map=tx(c);m.map.anisotropy=4;m.roughness=.87;
  return 'courtRoof';
}

const crops=[0,1,2,3].map(i=>{
  const x=(i%2)/2,y=i<2?.5:0;
  return [[x+.007,y+.007],[x+.493,y+.007],[x+.493,y+.493],[x+.007,y+.493]];
});

export function teachingRoof(W,t){
  // Full buildings have a 95 cm parapet. The compact slab finishes
  // at its crest, so support lengths must differ between the profiles.
  const deck=t.top-(W.compact?0:.95),cap=t.top+2.42;
  const sheet=surfaces(W),white=W.lin('#ffffff');
  const box=(x,y,z,w,h,d,c,m='plain')=>W.box(m,x,y,z,w,h,d,c);
  const face=(x,y,z,w,d,index,turn=0)=>{
    const [a,b,l,r]=[x-w/2,x+w/2,z-d/2,z+d/2],uv=crops[index];
    W.buf(sheet,x,z).quad([a,y,r],[b,y,r],[b,y,l],[a,y,l],up,
      turn?[...uv.slice(turn),...uv.slice(0,turn)]:uv,sheet==='plain'?W.lin(index?'#c3c0b6':'#65615b'):white);
  };
  // Slab joints stop at the open courtyard on both sides. Leave the
  // stepped perimeter and the inset of the existing parapet exposed.
  for(const [x,width] of [[287.8,16.8],[325.67,15.34]])for(let j=0;j<7;j++)
    face(x,deck+.024,-275+j*12,width,12,1,j%4);
  for(const z of [-275,-261,-220,-206])face(307.1,deck+.024,z,21.8,14,1);
  function hood(x,z,w,d,y){
    box(x,deck-.06,z,w-1.31,y-deck-.25,d-1.53,'#b4b1a6');
    box(x,y-.4,z,w-.26,.132,d-.26,grey);
    box(x,y-.28,z,w,.28,d,ivory,'white');
    // The dark felt finishes inside the pale perimeter in the CA pass.
    // Lay it on the white slab without another enclosed roof box.
    face(x,y+.021,z,w-.29,d-.29,0,Math.abs(Math.floor(z/10))%4);
  }
  // The courtyard is flanked by ten shaded roof bays. The remaining
  // four square projections are over the corner stairs.
  for(const x of [291.77,322.02])for(let i=0;i<5;i++)hood(x,-260+i*10,8.53,8.49,cap);
  for(const x of [284.55,329.2]){
    hood(x,-282.78,8.44,8.24,cap-.4);
    hood(x,-200.34,8.45,7.97,cap+.13);
  }
  // Long central strip, light edging and two patched transverse joints.
  box(307.1,deck-.1,-209.78,10.48,cap-deck-.45,33.36,'#d6d4c7');
  box(307.1,cap-.55,-209.78,11.12,.33,33.75,ivory,'white');
  for(let j=0;j<3;j++)face(307.1,cap-.198,-221.03+j*11.25,10.86,11.25,0,j);
  for(const z of [-213.84,-203.84])box(307.1,cap-.184,z,4.56,.073,.65,'#3d3d3a');
  // The space under the circular overhang is open. The film shows
  // daylight through the supports and a smaller central cylinder.
  const center=307.22,z0=-272.48,disc=cap+.92;
  const drum=(m,r,y,h,c)=>W.cyl(m,center,y,z0,r,h,c,36);
  drum('plain',3.48,deck-.035,disc-deck-.27,'#989a93');
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5;
    W.cyl('white',center+5.42*Math.sin(a),deck-.1,z0+5.42*Math.cos(a),.178,disc-deck-.22,ivory,10);
  }
  drum('plain',6.06,disc-.399,.135,grey);
  drum('white',6.34,disc-.27,.27,ivory);
  drum('plain',6.05,disc,.061,'#53524d');

  // Most of the units face down the wings, with a rear grille on the
  // north face and a single fan behind the south guard.
  // Reuse the service label and louvres beside the fan on the same sheet.
  const hatch=[[.391,.028],[.481,.028],[.481,.488],[.391,.488]],panel=W.lin('#c1c8c8');
  function condenser(x,z,s,across=true){
    const y=deck+.186,h=1.056,w=1.133,d=.517;
    box(x,y,z,across?w:d,h,across?d:w,'#edeadf','white');
    for(const sign of sides){
      const a=(across?0:sign)*(d/2+.019),b=(across?sign:0)*(d/2+.019);
      const point=(u,v)=>[x+a+(across?sign*u:0),y+v,z+b-(across?0:sign*u)];
      W.buf(sheet,x,z).quad(point(-.514,.063),point(.514,.063),point(.514,.993),point(-.514,.993),
        [across?0:sign,0,across?sign:0],crops[sign===s?2:3],white);
    }
    const edge=w/2+.012;
    const side=(u,v)=>[x+(across?edge:u),y+v,z+(across?-u:edge)];
    W.buf(sheet,x,z).quad(side(-.186,.143),side(.186,.143),side(.186,.816),side(-.186,.816),
      across?[1,0,0]:[0,0,1],hatch,panel);
  }
  for(const s of sides){
    const x=s<0?282.74:330.01;
    for(let j=0;j<7;j++){
      const z=-269+10*j;
      box(x,deck-.043,z,5.02,.233,.79,grey);
      for(let k=0;k<4;k++)condenser(x+(k-1.5)*1.226,z,j%3===1?-1:1);
      const end=x+2.79*s;
      box(end,deck-.05,z,.687,.48,3.68,'#e8e5dc');
      box(x,deck+.036,z+.496,5.03,.11,.169,alloy,'metal');
      box(x-2.484*s,deck+.046,z,.122,.111,1.133,cool,'metal');
      if(!W.compact){
        box(end,deck+.43,z,.762,.073,3.79,ivory);
        for(let k=-2;k<=2;k++)box(end,deck+.1,z+k*.74,.756,.096,.093,grey);
      }
    }
    // Paired lines of equipment either side of the long central run.
    const u=307.1+10.02*s;
    box(u,deck-.012,-205.81,.71,.201,12.06,grey);
    for(let k=-4;k<=4;k++)if(k)condenser(u,-205.81+k*1.32,s,false);
    box(u,deck-.04,-205.81,1.56,.484,.966,ivory);
    // Matching plant below the circular cap, kept clear of its posts.
    const v=center+2.11*s;
    box(v,deck-.04,-262.51,.78,.231,5.73,grey);
    for(let j=0;j<4;j++)condenser(v,-264.49+1.32*j,s,false);
  }
}

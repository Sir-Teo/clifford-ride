// 环湖北路 at the east end of the bridge. See docs/lake-garden-entry.md.
// The dark English panel reads down, with upright characters beside it.
function lettering(g,w,h){
  // Reuse one sign plane. The blue crest and the round red badge
  // project beyond the panel, so leave their corners transparent.
  g.scale(w/92,h/158);
  g.fillStyle='#172856';
  g.fillRect(0,18,75,140);
  g.fillStyle='#168ca0';
  g.fillRect(37,18,38,140);
  g.fillStyle='#fffef4';
  g.font='bold 22px sans-serif';
  [...'烧烤园'].forEach((c,i)=>g.fillText(c,55,54+30*i));
  g.save();
  g.translate(18.5,18);
  g.rotate(Math.PI/4);
  g.fillStyle='#172856';g.fillRect(-12.5,-12.5,25,25);
  g.fillStyle='#25628d';g.fillRect(-11,-11,22,22);
  g.rotate(-Math.PI/4);
  g.fillStyle='#dce8df';g.fillRect(-10,-4,20,2);
  g.fillStyle='#3e9e98';g.fillRect(-11,0,22,4);g.fillRect(-7,6,14,2);
  g.restore();
  // The smaller badge's symbol is indistinct in both panoramas.
  g.fillStyle='#ede7d8';g.beginPath();g.arc(75,19,15,0,2*Math.PI);g.fill();
  g.fillStyle='#a13656';g.beginPath();g.arc(75,19,13,0,2*Math.PI);g.fill();
  g.translate(18.5,94);
  g.rotate(Math.PI/2);
  g.fillStyle='#fffef4';
  g.font='bold 18px sans-serif';
  g.fillText('BBQ Garden',0,0,111);
}

// A short concrete return from the avenue pavement to booth 55.
// Use the existing, higher sidewalk beyond the 6.6 m edge of road 620.
const boothX=549.92,boothZ=593.41,angle55=.315,c=Math.cos(angle55),s=Math.sin(angle55);
export function boothStep(x,z){
  if(x<549||x>552||z<593||z>596)return false;
  const dx=x-boothX,dz=z-boothZ,u=dx*c-dz*s,v=dx*s+dz*c;
  return u>-.83&&u<.83&&v>.81&&v<1.91&&
    (550.9-x)*87.1+(z-575.4)*29.3>=6.6*Math.hypot(87.1,29.3);
}
export function boothVerge(t){
  if(t.k!==2||t.x<546||t.x>551)return;
  if(t.x===550.2&&t.z===594.4){t.x=548.1;t.z=593.3}
  if(t.x===548.8&&t.z===594.7){t.x=547.6;t.z=592.5}
  if(t.x===548.3&&t.z===594.7){t.x=547.9;t.z=594.1}
  if(t.x===546.5&&t.z===595){t.x=546.2;t.z=594.1}
}
export function gardenEntry({ground,box,cyl,sign,solid}){
  const x=boothX,z=boothZ,y=ground(x,z)+.142,a=angle55,C=c,S=s;
  const wall='#e6dfca',trim='#fff8e2',glass='#344957';
  const at=(u,v)=>[x+C*u+S*v,z-S*u+C*v];
  function part(u,v,b,w,h,d,color,m='plain'){
    const [X,Z]=at(u,v);
    box(m,X,y+b,Z,w,h,d,color,a);
  }
  const [px,pz]=at(0,1.36);
  const dh=ground(px,pz),du=ground(px+.5*C,pz-.5*S)-ground(px-.5*C,pz+.5*S),
    dv=ground(px+.5*S,pz+.5*C)-ground(px-.5*S,pz-.5*C);
  box('plain',px+.09*(du*C+dv*S),dh-.032,pz+.09*(dv*C-du*S),
    1.66*Math.hypot(1,du),.18,1.1,'#b4b09c',a,-Math.atan(dv),Math.atan(du));
  // Moulded guard cabin, glazed door towards the bridge, side window
  // facing the avenue. The beacon and notices remain unlit.
  part(0,0,-.56,1.66,.61,1.77,'#aaa394');
  part(0,0,.04,1.43,2.32,1.55,wall);
  solid(x,z,1.66,1.77,a);
  part(0,0,2.32,1.64,.105,1.73,'#968c78');
  part(0,0,2.425,1.56,.136,1.68,'#cdc5ad');
  cyl('metal',x,y+2.561,z,.088,.122,'#a92627',8);
  part(-.08,.79,.109,.93,2.07,.053,'#a8977a');
  part(-.08,.82,.14,.868,2.01,.031,trim);
  part(-.08,.842,.98,.667,1.01,.024,glass,'metal');
  part(-.08,.862,1.652,.39,.225,.024,'#953337');
  part(.269,.871,.894,.122,.042,.045,'#574e41','metal');
  part(.736,0,.869,.059,1.21,1.06,trim);
  part(.772,0,.952,.025,1.051,.938,glass,'metal');
  part(.788,0,.942,.026,1.09,.049,trim);
  for(const b of [.213,.737,.828])part(.742,0,b,.078,.062,1.12,'#cabea0');
  const [u,v]=at(.537,.79);
  sign?.('55',u,y+2.131,v,a,.253,.162,{fg:'#97322c',fill:.94,glow:0});

  const X=546.88,Z=595.18,h=ground(X,Z),angle=.917;
  box('metal',X,h-.19,Z,.094,2.128,.083,'#324353',angle);
  box('plain',X,h+.419,Z,.755,1.41,.082,'#182753',angle);
  const sn=Math.sin(angle),cs=Math.cos(angle);
  sign?.('',X+.044*sn+.085*cs,h+1.214,Z+.044*cs-.085*sn,angle,.92,1.58,
    {glow:0,draw:lettering,pixelsPerMetre:132});
  solid(X,Z,.755,.09,angle);
}

// Looking west past booth 55, the rail rises behind the truck.
// Leave the central part of the line of control posts open for play.
export function gardenBridge({ground,box,cyl,beam,V,walls}){
  const yaw=Math.atan2(63.5,-9.4),u=Math.sin(yaw),v=Math.cos(yaw);
  const rail='#555550',dark='#333c39';
  function point(d,o){
    const x=495+d*u-o*v,z=607.2+d*v+o*u;
    return [x,z,ground(x,z)];
  }
  for(const side of [-1,1]){
    const lateral=side*3.08;
    const [x,z]=point(8,lateral),[X,Z]=point(38,lateral);
    walls.push([x,z,X,Z]);
    // Straight run along the uniform grade. Keep the opening at path 713.
    for(let i=0;i<=15;i++){
      const [a,b,y]=point(8+i*2,lateral);
      box('metal',a,y+.135,b,.068,1.084,.068,dark,yaw);
      box('metal',a,y+.176,b,.141,.078,.141,rail,yaw);
    }
    for(const h of [.57,1.221]){
      const end=d=>{
        const [a,b,y]=point(d,lateral);
        return V(a,y+h,b);
      };
      beam('metal',end(8),end(38),.064,.064,h>1?'#969183':rail);
    }
    const [a,b,y]=point(38.35,side*2.39);
    cyl('metal',a,y+.074,b,.052,.878,rail,8);
    cyl('metal',a,y+.952,b,.057,.037,'#c2bda8',8);
    const [c,d]=point(38.35,lateral);
    walls.push([a,b,c,d]);
    if(side<0){
      // A short notice board beside the inner corner, illegible in 2017.
      box('metal',c,y+.106,d,.063,1.42,.063,dark,yaw);
      box('metal',c,y+1.291,d,.733,.363,.045,dark,yaw);
      box('plain',c+u*.026,y+1.32,d+v*.026,.68,.301,.018,'#d7d1b6',yaw);
      box('plain',c+u*.038,y+1.539,d+v*.038,.584,.026,.009,'#8f4f3f',yaw);
    }
  }
}

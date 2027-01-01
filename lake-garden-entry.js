import {bicycle} from './cuiyi-south-details.js';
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
  if(x>=544&&x<=550.97&&z>=594.7&&z<=597){
    const d=kerbZ(x)-z;
    if(d>=.12&&d<=(x<=550?1.32:.93))return (550.9-x)*87.1+(z-575.4)*29.3>=6.6*Math.hypot(87.1,29.3);
  }
  if(x<549||x>552||z<593||z>596)return false;
  const dx=x-boothX,dz=z-boothZ,u=dx*c-dz*s,v=dx*s+dz*c;
  return u>-.83&&u<.83&&v>.81&&v<1.91&&
    (550.9-x)*87.1+(z-575.4)*29.3>=6.6*Math.hypot(87.1,29.3);
}
export function boothVerge(t){
  if(t.k!==2||t.x<546||t.x>551)return;
  if(t.x===550.2&&t.z===594.4){t.x=548.1;t.z=593.3}
  if(t.x===548.8&&t.z===594.7){t.x=547.6;t.z=592.5}
  if(t.x===548.3&&t.z===594.7){t.x=547.15;t.z=593.49}
  if(t.x===546.5&&t.z===595){t.x=546.2;t.z=594.1}
}
// The parked cycle leans in the gap behind the marker. Sample the
// wheel heights on its own axis as the ground drops towards the bridge.
export function boothCycle(site){
  const x=548.14,z=594.52,a=Math.PI+.247,C=Math.cos(a),S=Math.sin(a);
  bicycle({...site,ground:u=>site.ground(x+C*(u-x),z-S*(u-x))},x,z,a);
}

export function gardenEntry({ground,box,cyl,sign,solid,buf,lin}){
  const x=boothX,z=boothZ,y=ground(x,z)+.142,a=angle55,C=c,S=s;
  const wall='#e6dfca',trim='#fff8e2',glass='#344957';
  const at=(u,v)=>[x+C*u+S*v,z-S*u+C*v];
  function part(u,v,b,w,h,d,color,m='white'){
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
  // Shallow hip over the dark fascia. Four inclined faces meet the
  // small platform carrying the beacon. No hidden base or interior.
  const face=buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const point=(u,v,b)=>[x+C*u+S*v,y+b,z-S*u+C*v];
  for(const d of [-1,1]){
    for(const side of [false,true]){
      const r=side?.81:.855,top=.106,m=.136/(r-top),n=Math.hypot(1,m);
      const corner=(k,b)=>{
        const u=k*(b?top:side?.855:.81),v=b?top:r;
        return point(d*(side?v:u),d*(side?-u:v),b?2.561:2.425);
      };
      const N=side?[C*d*m/n,1/n,-S*d*m/n]:[S*d*m/n,1/n,C*d*m/n];
      face.quad(corner(-1,0),corner(1,0),corner(1,1),corner(-1,1),N,uv,lin('#c7be94'));
    }
  }
  face.quad(point(-.106,.106,2.561),point(.106,.106,2.561),point(.106,-.106,2.561),
    point(-.106,-.106,2.561),[0,1,0],uv,lin('#b9ad90'));
  cyl('metal',x,y+2.561,z,.088,.122,'#a92627',8);

  // Flat printing shares the cabin batch. The door faces the approach.
  // The 55, the double slider and two moulded fields face the avenue.
  const panel=side=>(d,o,b,w,h,color)=>{
    const p=(k,l)=>side?point(d,o-k*w/2,b+l*h):point(o+k*w/2,d,b+l*h);
    face.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),side?[C,0,-S]:[S,0,C],uv,lin(color));
  };
  const door=panel(false),window=panel(true);
  part(-.08,.79,.109,.93,2.07,.053,'#a8977a');
  door(.819,-.08,.14,.868,2.01,trim);
  door(.825,-.08,.98,.667,1.01,glass);
  door(.831,-.08,1.652,.39,.225,'#953337');
  for(let j=0;j<5;j++)door(.837,-.08,1.678+.038*j,j?.275:.332,.011,'#dda79b');
  // Narrow dark seams above the step and at the corner beside 55.
  door(.83,-.08,.184,.839,.016,'#796e60');
  door(.78,.632,.083,.026,2.203,'#b6ac94');
  part(.269,.854,.894,.079,.067,.078,'#574e41','metal');
  door(.83,.269,.826,.019,.074,'#51483d');
  for(const b of [.24,1.87])door(.824,-.51,b,.031,.147,'#827e77');
  part(.736,-.09,.178,.059,1.972,1.068,'#d1c6a9');
  for(const [b,h] of [[.235,.353],[.654,.189]]){
    window(.769,-.09,b,.948,h,'#988c71');
    window(.774,-.09,b,.948,h-.024,'#bbaf92');
  }
  window(.769,-.09,.901,.969,1.167,'#a5a49a');
  window(.774,.134,.96,.373,1.042,'#46535a');
  window(.774,-.318,.959,.45,1.061,glass);
  window(.779,.134,1.267,.243,.472,'#8e908a');
  window(.784,.134,1.318,.057,.351,'#565a57');
  part(.792,-.09,.861,.134,.044,1.059,trim);
  // Pale metal strip at the slider overlap. A single folded sheet
  // rests on the sill, with the outer edge curling down over the lip.
  window(.783,-.071,.947,.024,1.064,'#d6d6cc');
  const paper=(u,b)=>[point(u,-.226,b),point(u,-.514,b)];
  const [A,B]=paper(.785,.909),[D,E]=paper(.869,.917),[F,G]=paper(.899,.892);
  face.quad(A,D,E,B,[-C*.095,.995,S*.095],uv,lin('#dddbe5'));
  face.quad(D,F,G,E,[C*.64,.768,-S*.64],uv,lin('#bebbd2'));
  const [u,v]=at(.724,.573);
  sign?.('55',u,y+2.036,v,a+Math.PI/2,.224,.167,{fg:'#97322c',fill:.94,glow:0});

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
export function gardenBridge({ground,box,cyl,beam,V,walls,details,Buf,buf,lin}){
  const yaw=Math.atan2(63.5,-9.4),u=Math.sin(yaw),v=Math.cos(yaw);
  const rail='#555550',dark='#333c39',iron=lin(dark),uv=[[0,0],[1,0],[1,1],[0,1]];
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
      box('metal',a,y+.135,b,.081,1.218,.081,dark,yaw);
      // Tall posts break the bright top rail. Two slim bars reach the
      // underside in each gap. Crossed faces keep them visible end-on.
      if(i===15)break;
      for(const offset of [2/3,4/3]){
        const [x,z,h]=point(8+i*2+offset,lateral);
        const mesh=details?details.batch('metal',x,z,Buf):buf('metal',x,z);
        for(const [dx,dz] of [[u,v],[-v,u]]){
          const p=(r,H)=>[x+r*dx,h+H,z+r*dz];
          mesh.quad(p(-.014,.144),p(.014,.144),p(.014,1.206),p(-.014,1.206),
            [-dz,0,dx],uv,iron);
        }
      }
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

// Short paved strip behind the north kerb of 717. The flat iron covers
// use the same material as the street drains, following the local fall.
const kerbZ=x=>607.2-(x-495)*9.4/63.5-3*Math.hypot(1,9.4/63.5);
export function gardenApron({ground,buf,lin}){
  const slab=buf('plain',548,596),iron=buf('iron',548,596);
  const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0],stone=lin('#b7aa94');
  const p=(x,d,b=.15)=>[x,ground(x,kerbZ(x)-d)+b,kerbZ(x)-d];
  for(let i=0;i<10;i++){
    const x=544+i*.6,X=x+.6;
    slab.quad(p(x,1.32),p(x,.12),p(X,.12),p(X,1.32),up,uv,stone);
    slab.quad(p(x,1.32,0),p(x,1.32),p(X,1.32),p(X,1.32,0),[-.146,0,-.989],uv,stone);
  }
  // Fill the last corner against the higher avenue pavement.
  slab.quad(p(550,.93),p(550,.12),p(550.97,.12),p(550.97,.93),up,uv,stone);
  for(const x of [544,550]){
    const [a,b]=x===544?[.12,1.32]:[1.32,.12];
    slab.quad(p(x,a,0),p(x,a),p(x,b),p(x,b,0),[x===544?-1:1,0,0],uv,stone);
  }
  for(const x of [545.22,548.82]){
    const z=kerbZ(x)-.71;
    const at=(u,v)=>[x+u,ground(x+u,z+v)+.159,z+v];
    iron.quad(at(-.36,-.36),at(-.36,.36),at(.36,.36),at(.36,-.36),up,uv,lin('#ffd5c0'));
  }
}

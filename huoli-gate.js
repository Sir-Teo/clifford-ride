// Dynamic Garden. Metres in the local map projection. The short approach
// follows the overhead view between 1座 and 13座. The two canopy heights,
// lettering, planting and street furniture follow the entrance photographs.
import {border,shoots} from './huoli-greens.js';
import {huoliLamps,receivers} from './huoli-lights.js';

const tau=Math.PI*2;
const circle=(x,z,r,n=40)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),z+r*Math.sin(i*tau/n)]);
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const ring=circle(37.5,-626,11.75),island=circle(37.5,-626,4.64);
const roofs=[[34.75,-612.08,7.85,3.6],[42.04,-612.08,8.6,4.5]];
const lane=[[31.63,-604.12],[31.06,-616.58],[45.34,-617.22],[45.94,-604.12]];
const decks=[lane,ring,rect(37,-646.7,4.82,21.4)];
const tracks=[[[26.9,-621.7],[7,-621.5],2.33],[[48,-621.7],[71,-621.9],2.3],
  [[37,-657.4],[37,-666],1.8]];
export const huoliGateMap={decks,tracks,island,canopies:roofs.map(r=>rect(...r))};

export function blocksHuoliGate({x,z,k}){
  if(x<3||x>74||z< -668||z> -601)return false;
  if(k===3)return x>29&&x<49&&z> -614;
  return (z>=-625.6&&z<=-618.2&&x>=5&&x<73)||
    Math.hypot(x-37.5,z+626)<13||(z> -618&&x>=27&&x<=51)||
    (z< -635&&x>33&&x<41);
}
export function gateLift(x,z){
  if(z> -603.5||z< -666||x<6||x>72)return 0;
  if(z>=-616.9&&z<=-603.95&&Math.abs(x-38.85-(z+602.76)*.65/14.14)<7.15)return .143;
  if(Math.hypot(x-37.5,z+626)<11.75)return .134;
  if(z< -636&&Math.abs(x-37)<(z< -657.4?1.8:2.41))return z< -657.4?.115:.12;
  for(let i=0;i<2;i++){
    const [[a,b],[u,v],half]=tracks[i];
    const t=(x-a)/(u-a);
    if(t>=0&&t<=1&&Math.abs(z-b-t*(v-b))<half)return .115;
  }
  return 0;
}
export function gatePlants(){
  return [[37.5,-626,1,1.09],[27.6,-613.4,1,.92],[49.1,-614.4,1,1.15],
    [27.9,-632,0,.93],[48.8,-633.1,0,1.05],[28.9,-648,0,1.19],[46,-649,0,1.15],
    [28.7,-658,0,1.08],[45.4,-662,0,1.06],[32.4,-640,1,.84],[41.9,-643,1,1.01],[32.6,-649,1,1.07],[41.8,-653,1,.99],
    [32.7,-659,1,.85],[42.1,-662,1,.94]].map(([x,z,k,s])=>({x,z,k,s,lift:x===37.5?.57:0}));
}

// The lower block in the close view is nearly square. Its butterflies
// climb up the left edge and its letters are grouped on the right.
function emblem(g,w,h,lower=false){
  g.save();
  g.scale(w/850,h/(lower?695:136));
  g.fillStyle='#efe1be';g.fillRect(0,0,850,lower?695:136);
  g.textAlign='center';g.textBaseline='middle';
  for(const [colour,offset] of [['#fff6d3',-2],['#5a3617',3],['#99712d',0]]){
    g.fillStyle=colour;
    if(lower){
      g.save();
      g.translate(189,204);
      g.scale(.923,1.4);
    }
    g.font='700 72px "Noto Serif SC","Songti SC",serif';
    [...'活力花园'].forEach((ch,i)=>g.fillText(ch,232+126*i+offset,51+offset));
    g.font='bold 26px Georgia,serif';
    [...'DYNAMIC GARDEN'].forEach((ch,i)=>g.fillText(ch,207+33*i+offset,(lower?121:106)+offset));
    if(lower)g.restore();
    const cluster=[[208,224,-.73,2.36],[338,117,.43,1.08],[138,346,-.46,1.23],
      [203,453,.63,.96],[298,541,-.25,1.93],[347,607,-.4,.65]];
    for(const [x,y,r,s] of lower?cluster:[[90,66,-.5,1],[143,34,.3,.54],[58,107,.58,.48],[761,63,.44,.95],[702,98,-.4,.42]]){
      g.save();g.translate(x+offset,y+offset);g.rotate(r);g.scale(s,s);
      for(const a of [-1,1]){
        g.beginPath();g.moveTo(0,2);
        g.bezierCurveTo(a*44,-70,a*65,-7,a*22,2);
        g.bezierCurveTo(a*48,25,a*20,51,0,2);g.fill();
      }
      g.restore();
    }
  }
  g.restore();
}

export function huoliGate(env){
  const {ground,box,cyl,buf,lin,sign,solid,walls}=env;
  const light=huoliLamps(env),lamps=[];
  const paving=receivers(env,'pave','huoliDrive',lamps,1.23);
  const base=ground(38.5,-612)+.13;
  const stone='#f6f2ea',coal='#303f42',red='#bd3c2c';
  const slab=(x,y,z,w,h,d,col,mat='plain')=>box(mat,x,base+y,z,w,h,d,col);
  const tile=(points,lift,color)=>{
    const q=points.map(([x,z])=>[x,ground(x,z)+lift,z]);
    paving.batch(q[0][0],q[0][2]).quad(...q,[0,1,0],points.map(([x,z])=>[x*.23,z*.23]),lin(color));
  };
  // Divide the paving into short strips to follow the fall from the road.
  function path(a,b,w,Y){
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.ceil(L/2.6);
    const p=(i,u)=>[a[0]+dx*i/n-dz*u/L,a[1]+dz*i/n+dx*u/L];
    for(let i=0;i<n;i++){
      for(const [u,v,color] of [[-w,-w+.22,'#b3aaa2'],[-w+.22,w-.22,'#cdc5b7'],[w-.22,w,'#b3aaa2']])
        tile([p(i,u),p(i,v),p(i+1,v),p(i+1,u)],Y,color);
    }
  }
  for(const [a,b,w] of tracks)path(a,b,w,.115);
  path([37,-636],[37,-657.4],2.41,.12);
  path([38.8,-603.95],[38.2,-616.9],7.15,.143);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length];
    const p=(x,z,r)=>[37.5+(x-37.5)*r,-626+(z+626)*r];
    for(const [a,b,col] of [[.37,.41,'#968779'],[.41,.7,'#d0bdab'],[.7,.965,'#c4b09e'],[.965,1,'#aa9481']])
      tile([p(x,z,a),p(X,Z,a),p(X,Z,b),p(x,z,b)],.134,col);
    walls.push([...island[i],...island[(i+1)%ring.length]]);
  }
  const y=ground(37.5,-626);
  cyl('pave',37.5,y-.31,-626,4.64,.81,'#9b8e80',40);
  cyl('plain',37.5,y+.5,-626,4.45,.073,'#60804a',40);
  for(let i=0;i<32;i++){
    const x=37.5+3.97*Math.cos(i*tau/32),z=-626+3.97*Math.sin(i*tau/32);
    cyl('hedge',x,y+.53,z,.589,.331,[.92,1.17,.52],7,.494);
    shoots(env,x,y+.812,z,.47,i,14);
    const u=37.5+(x-37.5)*.624,v=-626+(z+626)*.624;
    cyl('hedge',u,y+.55,v,.903,.489,[.69,.72,.61],8,.761);
    shoots(env,u,y+.959,v,.558,i,13,i%7===0);
  }
  for(const d of [-1,1]){
    const x=37+d*3.23;
    for(const z of [-639.3,-645.2,-651.3,-657.1,-663.1]){
      const X=37+d*(z< -657.4?1.921:2.544);
      const y=ground(X,z);
      box('metal',X,y-.11,z,.177,.769,.177,'#434838');
      box(light,X,y+.659,z,.157,.108,.157,'#fff4ce');
      box('metal',X,y+.767,z,.191,.046,.191,'#48493e');
      lamps.push([X,y+.729,z]);
    }
    border(env,[[x,-639],[x,-650],[x,-656.6]],1.14,.637);
    border(env,[[x,-657],[x,-664.6]],1.11,.562);
    const a=38.48+d*8.38;
    border(env,[[a,-604.58],[a-.33,-612],[a-.58,-616]],1.42,.793);
    for(let i=0;i<10;i++){
      const z=-606-i*.91;
      shoots(env,a-.054*i,ground(a,z)+.835,z,.575,i,9,i%4===1);
    }
  }
  // Two offset portals, each with a slit in its roof and a dark reveal.
  for(const [i,[x,z,w,d]] of roofs.entries()){
    const h=i?5.84:5.01;
    for(const s of [-1,1]){
      slab(x,h,z+s*(d-.74)/2,w,.31,.74,stone);
      slab(x,h-.083,z+s*(d-.57)/2,w,.08,.34,coal,'metal');
    }
    // A capped outer rim returns along the ends of the canopy.
    for(const dir of [-1,1]){
      slab(x+dir*(w/2-.133),h,z,.266,.31,d-1.46,stone);
      slab(x,h+.309,z+dir*(d/2-.035),w,.046,.078,'#6f6c62','metal');
      for(const dz of [-.5,.5]){
        const u=x+w*dir*.243,v=z+dz*(d-.63);
        slab(u,h-.103,v,1.07,.029,.159,'#fbf3e6',light);
      }
    }
    lamps.push([x,base+h-.12,z+1.4],[x,base+h-.12,z-1.4]);
    for(let u=-w/2+.12;u<w/2;u+=.83)slab(x+u,h,z,.11,.16,d-1.47,stone);
  }
  for(const [x,w,h] of [[31.66,.72,5.1],[38.43,1.17,5.96],[45.29,.79,5.91]]){
    slab(x,-.48,-612,w,h+.48,1.76,stone);
    solid(x,-612,w,1.76);
    slab(x,-.39,-612,w+.18,1,1.91,coal);
    for(const offset of [-.21,.21])slab(x+offset,.69,-611.095,.035,h-.87,.055,'#b2a999');
  }
  slab(42,4.23,-610.89,6.83,1.31,.16,coal);
  sign('',42,base+4.89,-610.797,0,6.58,1.07,{draw:emblem,glow:.49});
  for(const x of [39.41,44.61])slab(x,5.52,-610.9,.075,.36,.09,coal,'metal');
  // Glazed security booth on the central island. Keep the eastern lane
  // open so the rider can continue to the bridge after leaving the guide.
  slab(38.36,-.19,-611.42,2.17,.58,6.69,'#beb8ae','pave');
  solid(38.36,-611.42,2.17,6.69);
  slab(38.36,.39,-611.8,2,1.08,2.84,stone);
  slab(38.36,1.47,-611.8,1.92,1.32,2.77,'#526d71','metal');
  slab(38.36,2.48,-611.8,1.935,.31,2.781,'#72908d','metal');
  for(const h of [1.438,2.481,2.751])slab(38.36,h,-611.8,2.014,.066,2.849,coal,'metal');
  for(const dz of [-1.4,1.4])slab(38.36,1.469,-611.8+dz,.048,1.292,.067,coal,'metal');
  slab(38.36,2.689,-610.359,1.714,.056,.047,stone,light);
  for(const dx of [-.95,.95])for(const dz of [-1.38,0,1.38])
    slab(38.36+dx,1.45,-611.8+dz,.084,1.4,.084,coal);
  slab(38.36,2.8,-611.8,2.11,.16,2.99,stone);
  slab(38.4,.39,-608.62,1.9,1.46,.3,stone);
  sign('',38.4,base+1.12,-608.461,0,1.873,1.428,{draw:(g,w,h)=>emblem(g,w,h,true),glow:.24});
  // The grey barrier motor and pole camera sit opposite the curved
  // red reader. Leave the east opening clear above the speed hump.
  slab(37.08,.122,-609.13,.38,1.21,.46,'#b2b6ae','metal');
  slab(37.08,1.327,-609.13,.39,.039,.478,red,'metal');
  slab(37.08,1.195,-608.895,.094,.029,.013,coal,'metal');
  cyl('metal',36.82,base+.161,-608.87,.032,1.815,coal,8);
  box('metal',36.82,base+1.94,-608.78,.196,.174,.354,coal,0,.21);
  box('metal',36.82,base+1.923,-608.603,.137,.111,.037,'#172326',0,.21);
  const reader=(x,h,w,H,d,col,tilt=0)=>box('metal',x,base+h,-609.13,w,H,d,col,0,0,tilt);
  reader(39.654,.092,.341,.655,.396,red);
  reader(39.739,.65,.342,.58,.393,red,-.341);
  reader(39.86,1.13,.438,.233,.45,red,-.182);
  slab(39.83,1.164,-608.899,.246,.121,.023,'#232d36','metal');
  slab(39.835,1.259,-608.88,.176,.018,.017,'#99ffd8',light);
  for(let j=0;j<12;j++)slab(32.38+j*.4,1.06,-609.13,.404,.098,.13,j%2?red:stone,'metal');
  walls.push([32.18,-609.13,37.2,-609.13]);
  for(let i=0;i<16;i++){
    const x=39.87+i*.294,z=-611.46;
    box('metal',x,ground(x,z)+.141,z,.293,.048,.242,i%2?'#eac14d':'#343538');
  }
  cyl('metal',38.34,base+.39,-609.61,.044,2.991,coal);
  cyl('metal',38.34,base+3.32,-609.61,.074,.095,'#884d34',10);
  const parasol=buf('white',38.34,-609.61);
  const P=(j,d,h)=>[38.34+d*Math.cos(j*tau/10),base+h,-609.61+d*Math.sin(j*tau/10)];
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=0;j<10;j++){
    const c=Math.cos((j+.5)*tau/10),s=Math.sin((j+.5)*tau/10);
    const fabric=lin(j%2?'#f58631':'#e87228');
    parasol.quad(P(j,.063,3.356),P(j+1,.063,3.356),P(j+1,1.39,2.87),P(j,1.39,2.87),
      [.34*c,.94,.34*s],uv,fabric);
    for(const k of [j,j+.5]){
      const valance=t=>P(t,1.39,Number.isInteger(t)?2.796:2.726);
      const rim=t=>P(t,Number.isInteger(t)?1.39:1.322,2.87);
      parasol.quad(rim(k),rim(k+.5),valance(k+.5),valance(k),[c,0,s],uv,lin('#da6326'));
    }
    parasol.quad(P(j,.06,3.343),P(j,1.383,2.851),P(j+.032,1.383,2.851),P(j+.032,.06,3.343),
      [-.34*c,-.94,-.34*s],uv,lin('#98502c'));
  }
  // Plant the sign base flush with the approach rather than leaving
  // flowerpots floating at the midpoint of the sloping entrance.
  for(let i=0;i<6;i++){
    const x=37.59+i*.31,z=-608.298;
    cyl('plain',x,base+.385,z,.121,.21,'#a65232',8,.159);
    shoots(env,x,base+.575,z,.371,i,11,true);
  }
  border(env,[[37.53,-607.876],[39.26,-607.876]],.454,.32,[1.08,1.42,.559]);
  lamps.push([38.44,base+2.21,-608.492]);
  paving.bake();
}

// Dynamic Garden. Metres in the local map projection. The short approach
// follows the overhead view between 1座 and 13座. The two canopy heights,
// lettering and street furniture follow three circles of December 2022,
// stops 0844231516P, 0902490836P and 0902537246P. See docs/street-view-hongfu.md.
import {border,shoots} from './huoli-greens.js';
import {streetEdge} from './street-edge.js';
import {paint,strip} from './street-marks.js';
import {huoliLamps,receivers} from './huoli-lights.js';

const tau=Math.PI*2;
const circle=(x,z,r,n=40)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),z+r*Math.sin(i*tau/n)]);
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const ring=circle(37.5,-626,11.75),island=circle(37.5,-626,4.64);
const roofs=[[34.45,-612.05,9.9,3.8],[42.95,-612.45,7.9,5.7]];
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
  g.fillStyle=lower?'#dcd9ce':'#cfccc2';g.fillRect(0,0,w,h);
  if(!lower)g.translate(0,(h-w*.16)/2);
  g.scale(w/850,lower?h/695:w/850);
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
  // Grey slabs from the carriageway to the ring, with a worn white line.
  for(let i=0;i<6;i++){
    const a=-603.95-12.95*i/6,b=a-12.95/6,at=(z,u)=>[38.8+(z+603.95)*.6/12.95+u*7.15,z];
    for(const u of [-1,-.33,.33]){
      const q=[at(a,u),at(a,u+.67),at(b,u+.67),at(b,u)];
      buf('lane',38.8,a).quad(...q.map(([x,z])=>[x,ground(x,z)+.143,z]),[0,1,0],q.map(([x,z])=>[x*.21,z*.21]),[.66,.63,.58]);
    }
  }
  const worn=paint(env,[.5,.5,.48]);
  strip(worn,42.3,-608,45.6,-608,.16);strip(worn,43.9,-606.6,43.9,-608,.16);
  const bandKerb=line=>streetEdge(env,{line,kerb:'band',walk:[],base:.14});
  const bed=Array.from({length:13},(_,i)=>[39+1.75*Math.cos(i*tau/12),-606.35-1.05*Math.sin(i*tau/12)]);
  bandKerb(bed.slice().reverse());
  cyl('hedge',38.5,ground(38.5,-606.35)+.15,-606.35,1,.3,[.5,.62,.3],12,.9);
  cyl('hedge',39.5,ground(39.5,-606.35)+.15,-606.35,1,.27,[.56,.68,.34],12,.9);
  bed.forEach((q,i)=>i&&walls.push([...bed[i-1],...q]));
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
  // A white frame of two beams with open slots over the way in. It rests on
  // the piers at the west end and on the tall block of the booth.
  const [fx,fz,fw,fd]=roofs[0],grime='#cfccc3';
  for(const d of [-1,1]){
    const z=fz+d*(fd/2-.25);
    slab(fx,3.85,z,fw,.55,.42,stone);slab(fx,4.92,z,fw,.38,.46,stone);slab(fx,5.3,z,fw+.1,.05,.54,grime);
    for(const u of [-.47,-.22,.05,.3])slab(fx+u*fw,4.4,z,.5,.52,.36,stone);
    slab(29.85,-.48,z,.66,4.4,.5,stone);slab(29.85,-.4,z,.74,1,.58,'#6b625a');
    solid(29.85,z,.66,.5);
  }
  for(const u of [-.46,-.17,.12,.42])slab(fx+u*fw,4.95,fz,.34,.33,fd-.9,stone);
  slab(29.85,3.85,fz,.5,.55,fd-.9,stone);
  lamps.push([33,base+3.9,fz],[36,base+3.9,fz]);
  // The second roof climbs eastwards over the way out, white below as well.
  const [rx,rz,rw,rd]=roofs[1],crest=t=>6.15+1.55*t**.85,n=6;
  for(let i=0;i<n;i++){
    const X=t=>rx+rw*(t-.5),l=X(i/n),q=X((i+1)/n),h=base+crest(i/n),H=base+crest((i+1)/n),B=buf('plain',rx,rz),u=[[0,0],[1,0],[1,1],[0,1]];
    const N=rz-rd/2,S=rz+rd/2,white=lin(stone);
    B.quad([l,h+.3,S],[q,H+.3,S],[q,H+.3,N],[l,h+.3,N],[-.2,.98,0],u,lin('#b9b6ac'));
    B.quad([l,h-.1,N+1.2],[q,H-.1,N+1.2],[q,H-.1,S-1.2],[l,h-.1,S-1.2],[.2,-.98,0],u,lin('#c9c6bc'));
    for(const [e,f,d] of [[S,S-1.2,1],[N,N+1.2,-1]]){
      const face=(a,b,c,k,v,w)=>B.quad(...(d>0?[a,b,c,k]:[b,a,k,c]),v,u,w);
      face([l,h+.08,e],[q,H+.08,e],[q,H+.36,e],[l,h+.36,e],[0,0,d],white);
      // The underside curves in from the eave.
      face([l,h-.1,f],[q,H-.1,f],[q,H+.08,e],[l,h+.08,e],[0,-.97,.24*d],lin('#dedbd1'));
    }
    if(i%2)slab((l+q)/2,crest((i+.5)/n)-.19,rz,.14,.1,rd-1.4,coal,'metal');
  }
  for(const t of [0,1])slab(rx+rw*(t-.5),crest(t)-.1,rz,.1,.46,rd,'#8b8982');
  slab(38.9,5.3,-612,.6,.95,1.3,stone);
  for(const x of [46.05,47.65]){
    const top=crest(Math.min(1,(x-rx)/rw+.5));
    slab(x,-.48,-612.3,.42,top+.5,.5,stone);slab(x,-.4,-612.3,.5,.9,.58,'#6b625a');solid(x,-612.3,.42,.5);
    slab(x,1.05,-612.03,.34,.62,.03,'#2c5f9b');slab(x,1.72,-612.03,.34,.1,.03,'#d9d6cc');
  }
  // Hung sign between dark steel brackets.
  sign('',42.9,base+5.98,-609.72,0,4.2,1.35,{draw:emblem,glow:.35});
  slab(42.9,5.3,-609.86,4.3,1.4,.16,'#8d8a81');
  for(const x of [40.35,40.62])slab(x,4.75,-609.8,.07,2.05,.3,coal,'metal');
  for(let i=0;i<4;i++)slab(40.48,4.85+i*.6,-609.8,.34,.06,.34,coal,'metal');
  lamps.push([42,base+5.9,rz],[45.5,base+6.6,rz]);
  // Glazed security booth on the central island. Keep the eastern lane
  // open so the rider can continue to the bridge after leaving the guide.
  slab(38.36,-.19,-611.42,2.17,.58,6.69,'#beb8ae','pave');
  solid(38.36,-611.42,2.17,6.69);
  // White block up to the beams over a dark brown plinth, with tall windows
  // in black frames on three sides.
  slab(38.36,.3,-611.8,2.06,.72,3.1,'#4d423b');
  slab(38.36,1.02,-611.8,1.96,4.26,3,stone);
  const pane=(x,z,w,d)=>{
    slab(x,1.3,z,w,1.75,d,coal,'metal');
    slab(x,1.39,z,Math.max(.07,w-.16)+(w<.2?.03:0),1.57,Math.max(.07,d-.16)+(d<.2?.03:0),'#68736f','metal');
    slab(x,1.3,z,w<.2?w+.05:.05,1.75,d<.2?d+.05:.05,coal,'metal');slab(x,2.5,z,w+.02,.05,d+.02,coal,'metal');
  };
  pane(38.1,-610.29,1.05,.06);pane(39.35,-611.2,.06,1.15);pane(37.37,-611.5,.06,1.3);
  // Yellow notice, warm light at the counter.
  slab(39.42,.45,-611.2,.02,.5,.75,'#c9a92b');slab(38.1,2.9,-610.24,.9,.05,.02,stone,light);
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
  cyl('metal',38.34,base+3.32,-609.61,.074,.095,'#8d8f8e',10);
  const parasol=buf('white',38.34,-609.61);
  const P=(j,d,h)=>[38.34+d*Math.cos(j*tau/10),base+h,-609.61+d*Math.sin(j*tau/10)];
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=0;j<10;j++){
    const c=Math.cos((j+.5)*tau/10),s=Math.sin((j+.5)*tau/10);
    const fabric=lin(j%2?'#c9cbca':'#b4b8b9');
    parasol.quad(P(j,.063,3.356),P(j+1,.063,3.356),P(j+1,1.39,2.87),P(j,1.39,2.87),
      [.34*c,.94,.34*s],uv,fabric);
    for(const k of [j,j+.5]){
      const valance=t=>P(t,1.39,Number.isInteger(t)?2.796:2.726);
      const rim=t=>P(t,Number.isInteger(t)?1.39:1.322,2.87);
      parasol.quad(rim(k),rim(k+.5),valance(k+.5),valance(k),[c,0,s],uv,lin('#9da2a4'));
    }
    parasol.quad(P(j,.06,3.343),P(j,1.383,2.851),P(j+.032,1.383,2.851),P(j+.032,.06,3.343),
      [-.34*c,-.94,-.34*s],uv,lin('#7d8183'));
  }
  // Flag on the corner of the block, white bollard posts either side.
  cyl('metal',37.75,base+5.25,-610.6,.03,2.9,'#d9d8d2',6);
  for(const d of [1,-1]){
    const B=buf('plain',37.3,-610.6),P=(u,v)=>[37.72-.62*u,base+8-.35*u-1.05*v,-610.6+.16*Math.sin(u*5+v)+.01*d];
    for(let i=0;i<3;i++){const q=[P(i/3,1),P((i+1)/3,1),P((i+1)/3,0),P(i/3,0)];B.quad(...(d<0?q:q.reverse()),[0,0,d],uv,lin('#b3261f'))}
  }
  for(const [x,z,h] of [[36.9,-607.6,1.5],[46.9,-606.9,3.9],[23.4,-607.2,2.5]]){cyl('white',x,ground(x,z)+.1,z,.05,h,'#e9e9e5',7);solid(x,z,.12,.12)}
  // Camera pair on the western post and the folded steel gate by the booth.
  for(const h of [1.5,2.1,2.5])box('white',23.45+.2*(h%1),ground(23.4,-607.2)+h,-607,.2,.3,.34,'#dcdcd7');
  for(let i=0;i<7;i++)box('metal',40.05,base+.05,-613.4-i*.24,.5,1.15,.04,'#9a8d86',i%2?.35:-.35);
  solid(40.05,-614.1,.55,1.7);
  lamps.push([38.44,base+2.21,-608.492]);
  paving.bake();
}

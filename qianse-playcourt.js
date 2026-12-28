// North 千色园. Views in docs/park-walk.md. Distances are in metres.
// Keep the photographed low signs behind the animals distinct from the
// much larger pair of facing dishes farther down the garden.
import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from './lib/three.module.min.js';
import {parkCentre,tortoise} from './park-animals.js';
import {spottedCap} from './qianse-mushrooms.js';

const tau=Math.PI*2,uv=[[0,0],[0,1],[1,1],[1,0]];
const caps=[[122.27,-512.56,1.65],[110.27,-485.24,1.57]];
const dishes=[[112.56,-468.57],[122.92,-476.43]];
const trunk=[111.63,-459.58];
const pad=2.22;
export const shadeDeck=.116;

export function onShadePad(x,z,extra=0){
  if(z< -516||z> -482||x<107||x>126)return false;
  return caps.some(([u,v])=>Math.hypot(x-u,z-v)<pad+extra);
}

// Extend the existing soft pad over the grating at the end of the chute.
export const outlet={
  x:parkCentre[0]-tortoise.u+Math.sin(tortoise.turn)*3.21,
  z:parkCentre[1]+tortoise.d+Math.cos(tortoise.turn)*3.21,
  r:1.32
};
export const onOutlet=(x,z,extra=0)=>Math.hypot(x-outlet.x,z-outlet.z)<outlet.r+extra;

// The chute on the far side of the tortoise is hidden in Photo 4.
// Follow the curve of the casting almost to the tangent point, then
// flatten out just above the paving. The lower tracks face south-west.
function chute({ground,walls,buf,lin}){
  const {u,d,turn,ratio}=tortoise,x=parkCentre[0]-u,z=parkCentre[1]+d;
  const a=Math.sin(turn),b=Math.cos(turn),bed=ground(x,z)+.13;
  const metal=buf('metal',x,z),side=buf('white',x,z);
  const point=(s,w,h)=>[x+a*s+b*w,h,z+b*s-a*w];
  const floor=(s,w)=>{const [X,,Z]=point(s,w,0);return ground(X,Z)-.024};
  const stripe=(s,w,h)=>{
    const t=Math.min(1,(s-.24)/.47);
    return point(s,w,h===null?floor(s,w):bed+height(s)+h*t);
  };
  const R=ratio*1.53;
  function height(s){
    if(s<=1.35)return ratio*(.71+1.05*Math.sqrt(1-(s/R)**2))+.019;
    const p=height(1.35)-.728*(s-1.35);
    return p+.086*Math.max(0,(s-3.26)/.27)**2;
  }
  const profile=[[-.612,null],[-.612,.128],[-.575,.161],[-.489,.161],[-.455,.127],
    [-.445,.022],[-.379,.002],[.379,.002],[.445,.022],[.455,.127],[.489,.161],[.575,.161],[.612,.128],[.612,null]];
  const start=.24,end=3.53;
  for(let i=1;i<=24;i++){
    const s=start+(end-start)*(i-1)/24,t=start+(end-start)*i/24;
    for(let j=1;j<profile.length;j++){
      const [w,h]=profile[j-1],[v,H]=profile[j],steel=j>=6&&j<=8;
      const normal=h===null?-1:H===null?1:(h-H)/Math.hypot(v-w,h-H);
      const up=Math.sqrt(Math.max(0,1-normal**2)),slope=Math.atan2(height(s)-height(t),t-s);
      const n=[b*normal+a*up*Math.sin(slope),up*Math.cos(slope),-a*normal+b*up*Math.sin(slope)];
      const c=steel?j===7?'#a2a09a':'#74756c':j===1||j===13?'#097054':'#1da683';
      (steel?metal:side).quad(stripe(s,w,h),stripe(t,w,h),stripe(t,v,H),stripe(s,v,H),n,uv,lin(c));
    }
  }
  // Close each cheek and lip. Both courses reach the ground below
  // the low edge of the metal trough.
  for(const sign of [-1,1]){
    const pt=(w,h)=>stripe(end,sign*w,h);
    for(const [l,h,r,H] of [[0,.002,.379,.002],[.379,.002,.445,.022],[.445,.022,.455,.127],
      [.455,.127,.489,.161],[.489,.161,.575,.161],[.575,.161,.612,.128]]){
      const p=[pt(l,null),pt(r,null),pt(r,H),pt(l,h)];
      if(sign<0)p.reverse();
      side.quad(...p,[a,0,b],uv,lin('#0c866a'));
    }
  }
  const ring=[[1.09,.614],[end,.614],[end,-.614],[1.09,-.614]].map(([s,w])=>point(s,w,0));
  ring.forEach(([x,,z],i)=>{const [u,,v]=ring[(i+1)%ring.length];walls.push([x,z,u,v])});
}

function shelter(W,[x,z,r],bench){
  const {buf,cyl,ground,solid,lin,box}=W;
  const y=ground(x,z)+shadeDeck,h=y+2.07,pave=buf('pave',x,z);
  const tile=(i,d,dy=0)=>{
    const t=i*tau/32,X=x+d*Math.cos(t),Z=z+d*Math.sin(t);
    return [X,ground(X,Z)+shadeDeck+dy,Z];
  };
  for(let i=0;i<32;i++){
    for(const [inner,outer] of [[0,1.99],[1.99,pad]]){
      const p=[tile(i,inner),tile(i+1,inner),tile(i+1,outer),tile(i,outer)];
      pave.quad(...p,[0,1,0],p.map(([u,,v])=>[u*.76,v*.76]),inner?[.92,.69,.56]:[1.18,1.01,.81]);
    }
    const angle=tau*(i+.5)/32;
    pave.quad(tile(i,pad),tile(i+1,pad),tile(i+1,pad,-.18),tile(i,pad,-.18),
      [Math.cos(angle),0,Math.sin(angle)],uv,[.76,.64,.57]);
  }
  cyl('plain',x,y-.18,z,.251,.33,'#aa9767',18);
  cyl('white',x,y+.14,z,.193,1.99,'#f4d27c',18,.201);
  cyl('white',x,h-.107,z,.207,.112,'#dfa740',18,.34);
  cyl('white',x,h-.053,z,r-.026,.07,'#8e3534',40,r);
  spottedCap(W,x,h,z,r,true);
  solid(x,z,.461,.461);
  if(!bench)return;
  // Curved black seat, thin back uprights and the small lidded yellow bin.
  const iron='#373630';
  for(let j=0;j<16;j++){
    const t=(j-7.5)*.153-Math.PI/2;
    const plank=(v,w,H,d,h)=>box('metal',x+v*Math.sin(t),y+h,z+v*Math.cos(t),w,H,d,iron,t);
    plank(.63,.076,.047,.42,.442);
    plank(.407,.027,.387,.027,.462);
    plank(.407,.082,.045,.044,.831);
    if(j%5===0)plank(.731,.056,.499,.056,-.046);
  }
  solid(x-.535,z,1.012,1.56);
  const X=x-.762,Z=z-1.412,Y=ground(X,Z)+shadeDeck;
  cyl('white',X,Y-.025,Z,.177,.671,'#b98735',12,.201);
  cyl('metal',X,Y+.63,Z,.217,.044,'#67422c',12);
  cyl('white',X,Y+.674,Z,.228,.164,'#d0a14b',12,.069);
  box('metal',X+.194,Y+.466,Z,.014,.109,.142,'#292623');
  solid(X,Z,.37,.37);
}

// Freestanding red dishes face each other on opposite sides of the walk.
// The pale slashes are visible in one face. Do not infer instructions or
// a function from their resemblance to acoustic reflectors.
function dish({buf,box,cyl,ground,solid,lin},[x,z],[u,v]){
  const base=ground(x,z),yaw=Math.atan2(u-x,v-z),s=Math.sin(yaw),c=Math.cos(yaw);
  const n=36,r=.763,hub=base+1.326;
  const b=buf('metal',x,z),red=lin('#bb3938'),rear=lin('#b34232'),rim=lin('#7d2529');
  const depth=t=>.295*(t*t-1);
  const pt=(w,h,d)=>[x+c*w+s*d,hub+h,z-s*w+c*d];
  const at=(i,t,offset)=>pt(r*t*Math.cos(i*tau/n),r*t*Math.sin(i*tau/n),depth(t)+offset);
  const normal=(i,k,t)=>{
    const f=.59*t/r,m=k/Math.hypot(1,f),w=-m*f*Math.cos(i*tau/n);
    return [s*m+c*w,-m*f*Math.sin(i*tau/n),c*m-s*w];
  };
  for(const [offset,tint,sign] of [[0,red,1],[-.049,rear,-1]]){
    const head=b.v(...at(0,0,offset),...normal(0,sign,0),.5,.5,...tint);
    for(let k=1;k<=7;k++)for(let i=0;i<n;i++){
      const t=k/7,j=b.v(...at(i,t,offset),...normal(i,sign,t),t,i/n,...tint),l=j+(i===n-1?1-n:1);
      if(k===1)sign>0?b.tri(head,j,l):b.tri(head,l,j);
      else if(sign>0)b.tri(j-n,j,l,j-n,l,l-n);
      else b.tri(j-n,l,j,j-n,l-n,l);
    }
  }
  for(let i=0;i<n;i++){
    const a=(i+.5)*tau/n;
    b.quad(at(i,1,-.049),at(i+1,1,-.049),at(i+1,1,0),at(i,1,0),
      [c*Math.cos(a),Math.sin(a),-s*Math.cos(a)],uv,rim);
  }
  for(const side of [-1,1]){
    for(let j=-2;j<=2;j++)for(const k of [-1,1]){
      const w=side*.327+j*.061,t=.216*k;
      const mark=(a,h)=>pt(w+a,t+h,depth(Math.hypot(w+a,t+h)/r)+.013);
      b.quad(mark(-.051,-.103),mark(-.026,-.103),mark(.051,.103),mark(.026,.103),
        normal(Math.atan2(t,w)*n/tau,1,Math.hypot(t,w)/r),uv,lin('#e8c9ac'));
    }
    const X=x+c*side*.809,Z=z-s*side*.809;
    cyl('plain',X,ground(X,Z)-.072,Z,.097,.164,'#a89374',10);
    cyl('metal',X,base+.033,Z,.03,1.328,'#99383b',8);
    box('metal',X,hub-.039,Z,.142,.078,.104,'#772c33',yaw);
  }
  solid(x-.12*s,z-.12*c,1.659,.406,yaw);
}

// Mottled cast concrete with uneven ridges winding up through each
// course. One repeating 64 KiB tile. No source imagery or extra canvas.
function flutes(rng){
  const random=rng(4349),size=128,rgba=new Uint8Array(4*size*size);
  const grain=Array.from({length:32},()=>random());
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const v=tau*j/size,u=tau*i/size;
    const phase=u+.084*Math.sin(v*2+u*3)+.056*Math.cos(v*5-u*5)+.02*Math.sin(v*8+u*7);
    const ridge=Math.sin(phase*12+Math.sin(u*4-v))*.5+.5;
    const band=grain[Math.floor(phase/tau*32+32)%32];
    const moss=Math.max(0,1.28*Math.sin(phase*4+v*2)+Math.cos(v*4+u*3)-1.41);
    const k=4*(j*size+i),value=167+band*24+51*random()-45*ridge**4;
    rgba[k]=value-moss*69;rgba[k+1]=value-moss*46;rgba[k+2]=value-moss*102;rgba[k+3]=255;
  }
  const t=new DataTexture(rgba,size,size);
  t.magFilter=LinearFilter;t.minFilter=LinearMipmapLinearFilter;
  t.wrapS=t.wrapT=RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}

// A broad, flat-topped artificial trunk. The west face is visible above
// the clipped border. Form the four openings in the bark itself before
// inset frames, rather than overlaying rectangles on a curved surface.
function bole({buf,lin,ground,walls,rng,mats}){
  if(mats?.plain&&!mats.parkBole){
    mats.parkBole=mats.plain.clone();
    mats.parkBole.map=flutes(rng);
  }
  const [x,z]=trunk,y=ground(x,z),n=72;
  const bark=buf('parkBole',x,z),metal=buf('metal',x,z),green=buf('hedge',x,z);
  const barkColour=lin('#9b9286'),random=rng(9274);
  const rows=[[-.33,3.96],[.29,3.73],[.87,3.42],[1.54,3.19],[2.22,3.05],
    [2.98,3.02],[3.53,2.98],[4.38,2.97],[5.04,3.05]];
  const angle=i=>Math.PI+(i-.5)*tau/n;
  function corner(i,j,inset=0){
    const [h,r]=rows[j],t=angle(i),root=Math.cos(8*t-.71)**6;
    const w=r+.094*Math.sin(5*t+.61)+.582*root*Math.max(0,1-h/2.22)+.042*Math.sin(17*t+j)-inset;
    return [x+w*Math.cos(t),y+h,z+w*Math.sin(t)];
  }
  const panels=[-7,-3,1,5];
  for(let i=0;i<n;i++){
    const u=corner(i,0),v=corner(i+1,0);
    walls.push([u[0],u[2],v[0],v[2]]);
    const t=angle(i+.5),nx=Math.cos(t),nz=Math.sin(t);
    for(let j=0;j<rows.length-1;j++){
      const a=corner(i,j),b=corner(i+1,j),c=corner(i+1,j+1),d=corner(i,j+1);
      if(j===4&&panels.some(k=>(n+i-k)%n<3))continue;
      const brightness=(i,j)=>{
        const t=angle(i),h=rows[j][0];
        return (.62+.26*Math.min(1,h*.74))*(1+.106*Math.sin(9*t+.4*h)+.094*Math.sin(19*t-.74*h));
      };
      const normal=.098*Math.sin(i*6.16+j*.56);
      bark.quad(a,d,c,b,[nx-nz*normal,j<3?.23:0,nz+nx*normal],
        [[i/12,j/8],[i/12,(j+1)/8],[(i+1)/12,(j+1)/8],[(i+1)/12,j/8]],
        barkColour,undefined,[brightness(i,j),brightness(i,j+1),brightness(i+1,j+1),brightness(i+1,j)]);
    }
    const p=corner(i,8),q=corner(i+1,8);
    const rim=([X,H,Z],u,l)=>[X+u*nx,H+l,Z+u*nz];
    const tip=.064+.096*random();
    green.quad(rim(p,.054,-tip),rim(p,.096,.142),rim(q,.092,.184),rim(q,.054,-tip),
      [nx,.14,nz],uv,[.79,.91,.68]);
    green.quad(rim(p,.094,.142),[x,y+5.1,z],[x,y+5.1,z],rim(q,.093,.184),
      [0,1,0],uv,[.68,.72,.52]);
    if(random()<.74){
      const length=.065+.34*random();
      green.quad(rim(p,.095,-.035),rim(q,.094,-.035),rim(q,.08,-length),rim(p,.083,-.07-length*.36),
        [nx,0,nz],uv,[.76,.82,.49]);
    }
  }
  // The bark is painted concrete. Trace broken, winding seams over
  // the flared base and upper surface. Keep the row of panels clear.
  function surface(i,j,bias){
    const k=Math.floor(i),h=Math.floor(j),mix=(p,q,t)=>p.map((a,c)=>a+(q[c]-a)*t);
    const row=l=>mix(corner(k,l,-bias),corner(k+1,l,-bias),i-k);
    return mix(row(h),row(h+1),j-h);
  }
  for(let k=0;k<202;k++){
    let a=random()*n,h=.12+random()*7.42;
    const sign=random()<.5?-1:1,bend=sign*(.187+.36*random()),r=.027+.118*random();
    const tint=lin(k%5===0?'#a09989':k%3?'#766858':'#544635');
    for(let l=0;l<6&&h<7.62;l++){
      const u=a+bend*(random()-.14),H=h+.093+.249*random();
      if(h<5.1&&H>3.9&&(a<9||a>n-9))break;
      const w=r*(1-l/7),t=angle((a+u)/2);
      const pt=(v,d)=>surface(v,d,.022);
      bark.quad(pt(a-w,h),pt(u-w*.8,H),pt(u+w*.8,H),pt(a+w,h),[Math.cos(t),.074,Math.sin(t)],uv,tint);
      a=u;h=H;
    }
  }
  for(const [k,i] of panels.entries()){
    const t=angle(i+1.5),nx=Math.cos(t),nz=Math.sin(t);
    const quad=(A,B,C,D,c)=>metal.quad(A,B,C,D,[nx,0,nz],uv,lin(c));
    for(let j=i;j<i+3;j++){
      const a=corner(j,4),b=corner(j+1,4),c=corner(j+1,5),d=corner(j,5);
      const A=corner(j,4,.125),B=corner(j+1,4,.125),C=corner(j+1,5,.125),D=corner(j,5,.125);
      quad(a,b,B,A,'#77624b');quad(d,D,C,c,'#4a4039');
      if(j===i)quad(a,A,D,d,'#523d2d');
      if(j===i+2)quad(b,c,C,B,'#554132');
      quad(A,D,C,B,k>=2?'#293031':'#682d1c');
    }
    const [X,H,Z]=corner(i+1.5,4,.095);
    const p=(u,h,d)=>[X+u*nz+nx*d,H+h,Z-u*nx+nz*d];
    let off=0;
    const face=(w,a,b,c)=>{
      off+=.011;
      quad(p(-w,a,off),p(-w,b,off),p(w,b,off),p(w,a,off),c);
    };
    face(.297,.093,.673,k>=2?'#383f40':'#aa7345');face(.244,.15,.576,'#272121');
    for(let j=0;j<3;j++)face(.138,.224+j*.099,.249+j*.099,k>=2?'#5a594b':'#9f693f');
  }
}

// The road view shows low green bands around both red dishes,
// two hanging lanterns and a green information panel. Keep the gap to
// the path and the whole space between the dishes accessible.
function border({box,cyl,ground,solid}){
  const x=124.42,z=-479.34,y=ground(x,z);
  for(const s of [-1,1]){
    const Z=z+s*.436;
    cyl('metal',x,y-.11,Z,.026,1.87,'#196b61',8);
  }
  box('white',x,y+.69,z,.059,1.04,.822,'#265649');
  for(const [h,w,c] of [[1.45,.56,'#b5996b'],[1.32,.48,'#b4bba3'],[1.1,.64,'#749489'],[.98,.58,'#7d9c8d']])
    box('white',x-.036,y+h,z,.023,.037,w,c);
  solid(x,z,.12,.918);
  for(const s of [-1,1]){
    const u=124.86+s*.398,v=-478.06,t=ground(u,v);
    cyl('metal',u,t-.092,v,.044,2.339,'#30302b',8);
    cyl('metal',u,t+2.247,v,.093,.09,'#36362f',8,.159);
    cyl('white',u,t+2.337,v,.123,.308,'#b3aa8b',6,.178);
    cyl('metal',u,t+2.645,v,.245,.132,'#353934',6,.035);
    solid(u,v,.118,.118);
  }
  for(const [u,v,w,d] of [[108.61,-469.15,1.02,14.91],[110.52,-465.09,3.26,.84],
    [122.71,-473.38,5.97,.94],[125.76,-476.91,1,6.57],[123.86,-482.01,5.18,1.027]]){
    box('hedge',u,ground(u,v)-.122,v,w,.787,d,[.81,.92,.72]);
    solid(u,v,w,d);
  }
}

export function playCourt(W){
  chute(W);
  caps.forEach((q,i)=>shelter(W,q,i===1));
  dishes.forEach((q,i)=>dish(W,q,dishes[1-i]));
  bole(W);
  border(W);
}

export function playCourtPlants(items){
  for(const t of items){
    if(t.k>2||t.x<105.6||t.x>129||t.z< -516||t.z> -454)continue;
    if(t.x===125.5&&t.z===-481.4)t.x=127.2;
    if(Math.hypot(t.x-trunk[0],t.z-trunk[1])<4.63)t.z=-454.38;
    if(Math.hypot(t.x-108.32,t.z+493.86)<1.58){
      t.x=107.03;t.z=-491.96+.52*Math.cos(t.z);
    }
    if(onOutlet(t.x,t.z,.33))t.x=106.98;
    if(Math.hypot(t.x-caps[0][0],t.z-caps[0][1])<2.65)t.x=125.67;
    if(Math.hypot(t.x-caps[1][0],t.z-caps[1][1])<2.65){
      const a=(t.x+2*t.z)*1.3;
      t.x=109.66+1.93*Math.cos(a);
      t.z=t.k===1||t.z< -485?-489.01+.75*Math.sin(a):-481.36+.82*Math.sin(a);
    }
  }
}

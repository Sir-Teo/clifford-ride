// 湖景居. One side of a back-to-back row. The rear service court is
// open to the sky. Within this strip two flats share a stair on each
// floor. The stepped loggias follow the example two-bedroom plan.
import {DoubleSide,MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';
import {hujingTerrace} from './hujing-roof.js';
import {wallSeed} from './architecture.js';
import {hujingPoint} from './hujing-site.js';

const white='#f6f5f0',stone='#d7d4c9',shadow='#b0b0a6',concrete='#9d9a91';
const iron='#393d3d',jade='#43635e',bronze='#413c35',silver='#c9ccc7';
const shaft=1.22,lip=8.22,inner=7.06,wall=5.45,bed=6.9,bay=7.43;
const uv=(w=1,h=1,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const glassUV=uv(.247,.247,.0015,.0015),unit=uv();
const glass=[[.031,.053,.058],[.027,.042,.048],[.048,.068,.064],[.042,.055,.062]];

function materials({mats,cv,tx,rng}){
  mats.yueGuard??=new MeshStandardMaterial({transparent:true,opacity:.39,depthWrite:false,
    side:DoubleSide,roughness:.2,metalness:.15,vertexColors:true});
  if(mats.hujingTile||!cv||!tx)return;
  // Fine joints and slightly different shades of glaze. Repeat in
  // physical units on all wings, independent of window size or floor.
  const [canvas,g]=cv(512,512),r=rng(79112);
  g.fillStyle='#c1c0bb';g.fillRect(0,0,512,512);
  for(let y=0;y<512;y+=8)for(let x=0;x<512;x+=16){
    const t=244+(r()*11|0);
    g.fillStyle='rgb('+t+','+t+','+(t-1)+')';g.fillRect(x,y,15.45,7.45);
  }
  const map=tx(canvas);
  map.wrapS=map.wrapT=RepeatWrapping;
  mats.hujingTile=new MeshStandardMaterial({map,vertexColors:true,roughness:.74,side:DoubleSide});
}

// U increases east and V points out towards the front garden. Mirror
// both the winding and the texture coordinates for opposite hands.
function wing(env,s,hand){
  const {buf,box,lin,mats}=env;
  const angle=-Math.atan(s.slope),flip=hand*s.side<0;
  const tile=mats.hujingTile?'hujingTile':'plain';
  const point=(u,y,v)=>{
    const [x,z]=hujingPoint(s,hand*u,v);
    return [x,s.base+y,z];
  };
  const color=c=>typeof c==='string'?lin(c):c;
  const block=(u,y,v,w,h,d,c,m='plain')=>box(m,...point(u,y,v),w,h,d,color(c),angle);
  function sheet(m,p,c,tex=unit,id){
    const P=p.map(a=>point(...a));
    if(flip){P.reverse();tex=[tex[3],tex[2],tex[1],tex[0]]}
    const [a,b,,d]=P;
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,l=Math.hypot(nx,ny,nz);
    buf(m,s.x,s.z).quad(...P,[nx/l,ny/l,nz/l],tex,color(c),id);
  }
  const face=(u,v,U,V,y,Y,c,m=tile,tex,id)=>sheet(m,
    [[u,y,v],[U,y,V],[U,Y,V],[u,Y,v]],c,tex??uv(Math.hypot(u-U,v-V)/3.2,(Y-y)/3.2,0,y/3.2),id);
  const front=(u,U,v,y,Y,c,m,tex,id)=>face(u,v,U,v,y,Y,c,m,tex,id);
  function flat(u,U,v,V,y,c,m='plain',down=false){
    const p=[[u,y,v],[u,y,V],[U,y,V],[U,y,v]];
    if(down)p.reverse();
    sheet(m,p,c,p.map(([x,,z])=>[x/3,z/3]));
  }
  // Each opening gets a single room, including the paired sliding
  // panels. An opaque backing leaves a narrow dark gasket at the edges.
  function window(u,v,y,w,h,n,seed,dir=1,frame=iron){
    const plane=(l,r,b,t,d,c,m,tex,id)=>{
      if(dir===2)face(u+d,v-l,u+d,v-r,b,t,c,m,tex,id);
      else front(u+dir*l,u+dir*r,v+dir*d,b,t,c,m,tex,id);
    };
    const a=w/2,e=y+h;
    plane(-a,a,y,e,.009,frame,'metal');
    plane(.054-a,a-.054,y+.055,e-.055,.022,glass[seed%4],'dquPane',glassUV,seed%65535);
    for(let i=1;i<n;i++){
      const x=w*i/n-a;
      plane(x-.024,x+.024,y,e,.041,frame,'metal');
    }
    if(h>1.45&&seed%3)plane(-a,a,e-.376,e-.335,.037,frame,'metal');
  }
  return {point,block,sheet,face,front,flat,window,tile,angle,hand};
}

function landing(k,s,base,c){
  const {front,face,flat,block,window,sheet}=k;
  // A sheltered pair of glazed leaves set behind deep porcelain jambs.
  front(-shaft,shaft,lip,base,0,shadow,'pave');
  front(-shaft,shaft,lip,2.46,11.81,c);
  flat(-.76,.76,7.74,lip,0,stone,'pave');
  flat(-.76,.76,7.74,lip,2.46,shadow,'plain',true);
  front(-.76,.76,7.74,0,2.46,iron,'metal');
  for(const sign of [-1,1]){
    const a=sign*.76;
    front(Math.min(a,sign*shaft),Math.max(a,sign*shaft),lip,0,2.46,c);
    face(a,sign<0?lip:7.74,a,sign<0?7.74:lip,0,2.46,stone);
    front(.377*sign-.324,.377*sign+.324,7.759,.21,2.06,'#718781','foyer',unit);
    block(sign*.108,.83,7.81,.03,.53,.055,'#b59a69','metal');
    block(sign*1.032,.12,lip-.006,.14,11.34,.072,white);
  }
  front(-.67,.67,7.761,2.15,2.39,'#a4b3ac','foyer',unit);
  block(0,2.47,8.179,2.52,.129,.25,stone);
  // Six half-landing lights, some top-hung and tilted open.
  for(let j=0;j<6;j++){
    const y=3.02+j*1.49;
    window(0,lip,y,.786,.706,1,wallSeed(s.seed,45,j));
    block(0,y-.065,lip+.027,.89,.066,.158,stone);
    if((s.seed+j)%3===0){
      const p=(x,h,d)=>[x,y+h,lip+d];
      sheet('foyer',[p(-.37,.09,.254),p(.37,.09,.254),p(.37,.67,.053),p(-.37,.67,.053)],'#69817d');
      front(-.38,.38,lip+.255,y+.072,y+.103,iron,'metal');
    }
  }
  block(0,11.54,7.804,2.59,.1,1.036,stone);
  block(0,11.81,7.737,2.64,.111,1.18,white);
}

function casement(k,a,y,seed,frame){
  const {window,face,flat,front,sheet}=k;
  const x=.76*a,w=.24*a;
  // The square bay sits in front of the bedroom wall. Four real
  // returns give a shaded reveal even with the sun grazing the street.
  const sill=y+.51,h=2.01;
  // The dark lip on the projecting head and sill is visible from the
  // street. The cap falls away from the glazing over a stained edge.
  function ledge(b,t,width,c,row){
    const l=x-width/2,r=x+width/2,end=bay+.042;
    flat(l,r,bed,bay,t,c,'white');
    sheet('white',[[l,t,bay],[l,t-.019,end],[r,t-.019,end],[r,t,bay]],stone);
    front(l,r,end,b,t-.019,c,'dquTrim',uv(width/5,.22,(seed%53)/53,.013+row*.25));
    flat(l,r,bed,end,b,shadow,'white',true);
    for(const u of [l,r]){
      face(u,u===l?bed:bay,u,u===l?bay:bed,b,t,c);
      const tip=[[u,b,bay],[u,t,bay],[u,t-.019,end],[u,b,end]];
      sheet('white',u===l?tip.reverse():tip,c);
    }
  }
  ledge(sill-.13,sill,w+.074,stone,seed%4);
  ledge(sill+h,sill+h+.123,w+.04,white,(seed+1)%4);
  // Follow the same sloping wall coordinates as the sill and head.
  // Both ends and the back of each jamb are already closed by masonry.
  for(const l of [x-w/2,x+w/2-.122]){
    const r=l+.122;
    face(l,bed,l,bay,sill,sill+h,white,'plain');
    front(l,r,bay,sill,sill+h,white);
    face(r,bay,r,bed,sill,sill+h,white,'plain');
  }
  window(x,bay-.178,sill,w-.244,h,w>3?3:2,seed,1,frame);
}

function balcony(k,a,y,seed,frame,r){
  const {face,front,flat,block,sheet,window}=k;
  const step=a*.3,end=a*.62,w=end-step,mid=(step+end)/2;
  window((shaft+end)/2,wall,y+.073,end-shaft-.43,2.37,a>12?5:4,seed,1,frame);
  const floor=y>0?y-.14:k.foot;
  // Two rectangles meet in a stepped slab. Only the perimeter needs
  // an edge. The dark glazing returns at both re-entrant corners.
  for(const [l,h,d] of [[shaft,step,inner],[step,end,lip]]){
    flat(l,h,wall,d,y,'#cbc2b3','pave');
    if(y)flat(l,h,wall,d,floor,'#dfddd8','white',true);
  }
  const outline=[[shaft,inner],[step,inner],[step,lip],[end,lip],[end,bed]];
  for(let i=1;i<outline.length;i++){
    const [x,z]=outline[i-1],[X,Z]=outline[i];
    const len=Math.hypot(X-x,Z-z),dx=(Z-z)/len*.107,dz=(x-X)/len*.107;
    const rail=(lo,hi,c,m,tex)=>face(x,z,X,Z,lo,hi,c,m,tex);
    if(!y){
      rail(floor,0,stone,'pave');
      continue;
    }
    rail(floor,y+.48,white,'dquTrim',uv(len/7,.223,.01,(seed%4)*.25+.014));
    face(X+dx,Z+dz,x+dx,z+dz,y,y+.52,stone);
    const cap=(h,c,m)=>sheet(m,[[x,h,z],[X,h,Z],[X+dx,h,Z+dz],[x+dx,h,z+dz]],c);
    cap(y+.52,stone,'white');
    rail(y+.48,y+.52,concrete,'white');
    face(x+dx*.5,z+dz*.5,X+dx*.5,Z+dz*.5,y+.51,y+.996,jade,'yueGuard');
    rail(y+.995,y+1.046,iron,'metal');
    face(X+dx,Z+dz,x+dx,z+dz,y+.995,y+1.046,iron,'metal');
    cap(y+1.046,iron,'metal');
    for(let j=0;j<len/1.31;j++){
      const t=j/Math.ceil(len/1.31),x0=x+(X-x)*t,z0=z+(Z-z)*t;
      face(x0,z0,x0+(X-x)*.039/len,z0+(Z-z)*.039/len,y+.51,y+1.01,frame,'metal');
    }
  }
  if(!y)return;
  // A recessed light reads mostly as a shadow from below.
  block(mid,y-.175,6.63,.23,.035,.23,'#a59d90','metal');
  // Occasional flat polycarbonate sheets and narrow ribs extend the
  // top balcony under the apron. Keep the neighbouring balcony open.
  if(y===9&&seed%5===1){
    const left=step+.055,right=end-.055;
    const p=(x,z,d=0)=>[x,y+2.839-(z-7.15)*.092+d,z];
    sheet('yueGuard',[p(left,7.15),p(left,lip),p(right,lip),p(right,7.15)],'#a6bab8');
    block(mid,y+2.691,lip-.023,w-.08,.07,.062,frame,'metal');
    block(mid,y+2.787,7.15,w-.08,.07,.062,frame,'metal');
    const ribs=Math.ceil(w/.81);
    for(let j=0;j<=ribs;j++){
      const x=left+(right-left)*j/ribs;
      sheet('metal',[p(x,7.15),p(x,lip),p(x,lip,-.063),p(x,7.15,-.063)],silver);
    }
    for(const x of [left+.085,right-.085]){
      block(x,y+1.04,lip-.06,.052,1.709,.056,frame,'metal');
      block(x,y+2.8,7.15,.052,.309,.056,frame,'metal');
    }
  }
  if(r()<.38){
    const z=7.29,L=Math.min(w-.42,2.4),h=y+2.245;
    front(mid-L*.5,mid+L*.5,z,h,h+.027,silver,'metal');
    for(const side of [-1,1]){
      const x=mid+side*(L*.5-.045);
      front(x-.013,x+.013,z,h,y+(y===9?3.076:2.87),silver,'metal');
    }
    const fabric=['#a4bac2','#687590','#90514a','#f7f4ec','#505855'];
    for(let i=0;i<4;i++){
      const x=mid+(i-1.5)*L*.25,d=z+r()*.027,H=h-.55-r()*.33;
      const t=uv(.246,.99,.25*(r()*4|0)+.002,.005);
      sheet('cloth',[[x-.22,H,d+.087],[x+.22,H,d+.087],[x+.22,h,d],[x-.22,h,d]],
        fabric[r()*fabric.length|0],t);
    }
  }
  if(r()<.52){
    const x=mid+(r()-.5)*(w-1.3),d=lip-.35;
    block(x,y,d,.79,.39,.34,r()<.5?'#985439':'#c4bcb0');
    block(x,y+.36,d,.84,.089,.39,'#ac8266');
    for(let j=0;j<5;j++){
      const u=x+(j-2)*.134,h=y+.98+r()*.4;
      const col=(r()<.54?4:0)+(r()*4|0);
      front(u-.17,u+.17,d+r()*.21-.105,y+.426,h,[1,1,1],'dquFoliage',
        uv(.243,.486,.25*(col%4)+.003,col<4?.506:.006));
    }
  }
}

// The outer cheek steps in behind the projecting bedroom. The blank
// rear panel reaches the end of the run, beside the stack of trays.
function services(k,s,a,free,r,env){
  const {hand,window,face,block,point}=k;
  const wing=.92*a,pipe=a*.56,edge=wing+.565;
  const grey='#c1c3be';
  // Both ledges return to the sloping wall. Omit the buried back.
  function ledge(y,Y){
    const l=5.525,r=6.685;
    k.flat(wing,edge,l,r,Y,stone);
    k.flat(wing,edge,l,r,y,shadow,'plain',true);
    face(edge,r,edge,l,y,Y,stone,'plain');
    face(edge,l,wing,l,y,Y,stone,'plain');
    face(wing,r,edge,r,y,Y,stone,'plain');
  }
  block(pipe,k.foot,-.056,.084,12.68-k.foot,.088,grey,'metal');
  for(let j=0;j<4;j++){
    const y=3*j,seed=wallSeed(s.seed,hand+7,j);
    // Kitchen lights and smaller bathroom windows on the service court.
    window(a*.161,0,y+1.12,1.24,1.235,2,seed,-1);
    window(a*.344,0,y+.89,.87,1.54,1,seed+1,-1);
    window(a*.631,0,y+1.54,.59,.82,1,seed+2,-1);
    window(a*.867,0,y+.97,.83,1.485,1,seed+3,-1);
    if(!free)continue;
    const shelf=y+1.44;
    window(wing,4.63,y+.48,.869,1.97,1,seed+4,2);
    face(a,4.05,a,.008,y+.44,y+.458,'#b5b6ae','white');
    ledge(shelf-.093,shelf);
    ledge(shelf+.743,shelf+.835);
    if(!j||r()<.29)continue;
    const tint=r()<.56?[.83,.84,.79]:[.92,.90,.85];
    if(env.fits)env.fits.push([3,...point(wing+.018,shelf+.352,6.105),
      k.angle+hand*Math.PI/2,1,1,tint]);
    else block(wing+.205,shelf+.034,6.105,.34,.59,.837,tint,'white');
    // Face the hanging loop out along the gable. The bend clears the
    // front lip and the lower run meets the short wall return.
    const p=(v,h)=>[wing+.119,shelf+h,v];
    let outer=p(6.47,.253),inner=p(6.47,.227);
    for(const [u,v] of [
      [p(6.742,.155),p(6.715,.137)],[p(6.742,-.28),p(6.715,-.269)],
      [p(6.622,-.483),p(6.603,-.458)],[p(6.434,-.554),p(6.434,-.525)],
      [p(6.246,-.483),p(6.265,-.458)],[p(6.115,-.331),p(6.115,-.3)]
    ]){
      k.sheet('metal',[outer,u,v,inner],iron);
      outer=u;inner=v;
    }
    face(wing,6.115,wing+.13,6.115,shelf-.331,shelf-.3,iron,'metal');
  }
  if(!free)return;
  // A second stack faces the avenue from inside the slot. The narrow
  // spine is behind the corner, with an open channel between the two
  // sets of shelves. Each pipe is clamped to its own return.
  const rack=a-.552;
  block(rack-.053,3.27,-.58,.106,8.73,1.16,white);
  block(rack-.157,3.27,-1.061,.09,9.72,.09,grey,'metal');
  block(rack-.157,12.99,-1.061,.143,.061,.143,stone);
  for(let i=1;i<4;i++){
    const y=i*3+.83;
    block(rack+.256,y-.1,-.592,.512,.1,1.156,stone);
    block(rack+.256,y+.739,-.592,.512,.085,1.156,stone);
    block(rack-.138,y-.09,-1.061,.151,.048,.142,shadow,'metal');
    if(wallSeed(s.seed,hand+14,i)%5===0)continue;
    const tint=i===2?[.77,.75,.69]:[.89,.88,.84];
    if(env.fits)env.fits.push([3,...point(rack+.01,y+.352,-.592),
      k.angle+hand*Math.PI/2,1,1,tint]);
    else block(rack+.214,y+.055,-.592,.31,.59,.845,tint,'white');
  }
  block(a+.036,k.foot,.16,.091,12.67-k.foot,.09,grey,'metal');
  for(const h of [1.44,4.44,7.44,10.44])block(a+.04,h,.16,.116,.035,.147,shadow,'metal');
}

function half(k,s,env,c){
  const {hand,block,face}=k;
  const a=s.width/2,l=a*.62,u=a*.92;
  const free=hand<0?s.first:s.last;
  const next=hand<0?s.westBase:s.eastBase;
  const r=env.rng(s.seed*71+hand*89),frame=r()<.5?bronze:iron;
  const facade=(x,v,X,V,top=12)=>{
    face(x,v,X,V,k.foot,0,shadow,'pave');
    face(x,v,X,V,0,top,c);
  };
  facade(shaft,lip,shaft,wall,11.81);
  face(shaft,5.79,shaft,wall,11.81,11.976,c);
  facade(shaft,wall,l,wall);
  facade(l,wall,l,bed);
  facade(l,bed,u,bed);
  facade(u,bed,u,4.05);
  facade(u,4.05,a,4.05);
  // One opaque tiled back spans both flats along the service court.
  if(hand>0)facade(a,0,-a,0);
  if(free)facade(a,4.05,a,0);
  else{
    // A shared wall is exposed only above the lower neighbour. At
    // ground level join staggered foundations behind the common plinth.
    const step=next-s.base;
    if(step<0)face(a,4.05,a,0,12+step,12,c);
    face(a-.012,4.05,a-.012,0,k.foot,0,shadow,'pave');
  }

  // Concrete deck with a raised stepped outline behind the clay apron.
  function coping(x,v,X,V){
    const w=Math.abs(X-x),d=Math.abs(V-v);
    block((X+x)/2,12,(v+V)/2,w||.145,.65,d||.145,c);
    block((X+x)/2,12.65,(v+V)/2,w||.225,.09,d||.225,stone);
    const du=Math.sign(v-V)*.078,dv=Math.sign(X-x)*.078;
    face(x+du,v+dv,X+du,V+dv,11.85,12.65,white,'dquTrim',uv((w+d)/6,.23,r(),(r()*4|0)*.25+.01));
  }
  coping(a,.071,0,.071);
  if(free||next<s.base)coping(a-.073,4.05,a-.073,.144);
  coping(u,3.98,free?a-.146:a,3.98);
  coping(u-.071,bed,u-.071,4.05);
  coping(l,bed-.071,u-.144,bed-.071);
  coping(l+.074,5.79,l+.074,bed-.145);
  // Parapet upstand along the rear of the tiled face.
  block(l/2,12,5.733,l,.583,.114,shadow);
  block((u+l)/2,11.894,bed,(u-l)+.095,.109,.208,white);
  block(l-.038,11.89,(wall+bed)/2,.156,.11,bed-wall,white);
  block(u,11.89,(bed+4.05)/2,.17,.11,bed-4.05,white);

  // The end stack and the central living room share the same four
  // storeys. The dark glass is recessed within bright square reveals.
  for(let j=0;j<4;j++){
    const seed=wallSeed(s.seed,hand+2,j);
    casement(k,a,j*3,seed,frame);
    balcony(k,a,j*3,wallSeed(s.seed,hand+8,j),frame,r);
  }
  services(k,s,a,free,r,env);
}

function roof(k,s,r){
  const {block,sheet,flat,front}=k;
  const l=s.width*.31,high=12.62,low=11.984;
  // Only the sloping front band is tiled. The visible flat concrete
  // deck extends to the far wall of the rear service court.
  // The same oxide tiles age together on one continuous slope.
  const fade=.72+.61*r();
  const red=[.375*fade,.22*fade,.232*fade];
  const ramp=(x,X,h,c,m)=>{
    const p=[[x,high+h,5.79],[x,low+h,7.67],[X,low+h,7.67],[X,high+h,5.79]];
    if(h<0)p.reverse();
    sheet(m,p,c,p.map(([u,,v])=>[u/2.45,(7.67-v)/2.317]));
  };
  ramp(-l,l,0,red,'tile');
  ramp(-l,l,-.073,'#d6d0c4','white');
  block(0,low-.092,7.653,2*l+.068,.112,.109,white);
  block(0,12.58,5.754,l*2,.084,.151,stone);
  // Looking up from the balcony, line the projecting slab with a
  // soffit. Otherwise the dark perimeter of the roof finish shows.
  flat(-l,l,wall,5.79,11.976,stone,'white',true);
  front(-l,l,5.79,11.976,12,stone,'white');
  front(-shaft,shaft,5.79,11.81,11.976,white);
  flat(-shaft,shaft,5.79,7.147,11.81,stone,'white');
  for(const side of [-1,1]){
    // Fold the pale edge over the end tiles. The previous short cheek
    // stopped below the slope and showed its back face on one hand.
    const x=side*(l+.014),u=side*(l-.082),foot=low-.092;
    const cheek=(p,c)=>sheet('white',side<0?p.reverse():p,c);
    cheek([[x,foot,5.79],[x,high+.02,5.79],[x,low+.02,7.67],[x,foot,7.67]],white);
    cheek([[u,high+.02,5.79],[u,low+.02,7.67],[x,low+.02,7.67],[x,high+.02,5.79]],stone);
    cheek([[u,high+.02,5.79],[u,high,5.79],[u,low,7.67],[u,low+.02,7.67]],shadow);
    const nose=7.653-.109/2;
    cheek([[u,foot,bed],[x,foot,bed],[x,foot,nose],[u,foot,nose]],stone);
    const start=high+(low-high)*(bed-5.79)/(7.67-5.79);
    cheek([[u,foot,bed],[u,foot,7.67],[u,low-.073,7.67],[u,start-.073,bed]],white);
  }
}

export function hujingBlock(env,s){
  materials(env);
  const base=s.foundation-s.base,r=env.rng(s.seed);
  const c=['#d5d8d5','#e4e5e2','#dfdfdb','#e4e3de'][r()*4|0];
  const east=wing(env,s,1),west=wing(env,s,-1);
  for(const k of [east,west]){
    k.foot=base;
    half(k,s,env,c);
  }
  landing(east,s,base,c);
  roof(east,s,r);
  hujingTerrace(env,east,s);
}

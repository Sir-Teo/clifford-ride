// 祈福 A区 and B区. One house per front door. Mirror the private stair
// and the rest of the house together about the local centreline.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';
import {terraceMosaic,offsetMosaic} from './abc-mosaic.js';
import {terraceRoof,terraceHatch} from './terrace-roofs.js';
import {wallSeed} from './architecture.js';
import {bquPoint,bquDoor} from './bqu-site.js';

const white='#fafaf5',stone='#d3d1c7',shadow='#aca99f',silver='#a9acaa',steel='#414342';
const glass=[[.035,.055,.061],[.034,.043,.047],[.048,.068,.064],[.042,.055,.062]];
const lip=11.4,recess=10.68,back=9.23,top=9.25,deck=6.22,cap=7.25;
const uv=(w=1,h=1,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const one=uv(),room=uv(.247,.247,.0015,.0015);

function tools(env,s,wall){
  const {buf,lin,box}=env,angle=-Math.atan(s.slope);
  const door=bquDoor(s),hand=Math.sign(door),a=s.width/2;
  const aqu=s.district==='A';
  // Localise the two sign photographs to the end pairs. The exact
  // individual lots are estimates. Keep all other terraces seeded.
  const eighth=aqu&&s.side<0&&s.road===251&&s.x<876;
  const tenth=aqu&&s.side>0&&s.road===259&&s.x>1109;
  const corner=eighth&&s.first,glazed=eighth&&s.last;
  const opaque=tenth&&s.last,canopy=tenth&&s.first;
  const point=(u,y,v)=>{
    const [x,z]=bquPoint(s,u*hand,v);
    return [x,y+s.base,z];
  };
  const batches={},palette=new Map();
  const color=c=>{
    if(typeof c!=='string')return c;
    if(!palette.has(c))palette.set(c,lin(c));
    return palette.get(c);
  };
  const block=(u,y,v,w,h,d,c,m='plain')=>box(m,...point(u,y,v),w,h,d,color(c),angle);
  function panel(m,p,c,tex=one,id,shade){
    if(m==='bquTile'&&tex!==one)offsetMosaic(tex,s.seed);
    const P=p.map(a=>point(...a));
    if(s.side*hand<0){
      P.reverse();tex=[tex[3],tex[2],tex[1],tex[0]];
      if(shade)shade=shade.slice().reverse();
    }
    const [a,b,,d]=P;
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,l=Math.hypot(nx,ny,nz);
    const batch=batches[m]??=buf(m,s.x,s.z);
    batch.quad(...P,[nx/l,ny/l,nz/l],tex,color(c),id,shade);
  }
  const face=(x,v,X,V,y,Y,c,m=wall,t,id)=>panel(m,
    [[x,y,v],[X,y,V],[X,Y,V],[x,Y,v]],c,t??uv(Math.hypot(X-x,V-v)/2.56,(Y-y)/2.56,x/2.56,y/2.56),id);
  const front=(x,X,v,y,Y,c,m,t,id)=>face(x,v,X,v,y,Y,c,m,t,id);
  const flat=(x,X,v,V,y,c,m='plain')=>panel(m,
    [[x,y,v],[x,y,V],[X,y,V],[X,y,v]],c,uv((V-v)/3,(X-x)/3));
  // One room per opening, independently seeded per house and floor.
  // The rebated channels and header sit in front of the glazed plane.
  function light(x,v,y,w,h,divisions,id,dir=1,frame=steel){
    const a=w/2,e=y+h;
    const plane=(l,r,b,t,d,c,m='metal',tex,k)=>{
      if(Math.abs(dir)===1)front(x+dir*l,x+dir*r,v+dir*d,b,t,c,m,tex,k);
      else face(x+dir*d/2,v-dir*l/2,x+dir*d/2,v-dir*r/2,b,t,c,m,tex,k);
    };
    plane(-a,a,y,e,.009,frame);
    plane(.05-a,a-.05,y+.05,e-.05,.023,glass[id%4],'dquPane',room,id%65535);
    for(let i=1;i<divisions;i++){
      const u=w*i/divisions-a;
      plane(u-.022,u+.022,y,e,.04,frame);
    }
    if(h>1.45)plane(-a,a,e-.406,e-.362,.043,frame);
    if(dir!==1)return;
    for(const d of [-1,1]){
      const u=d*(a-.028)+x;
      face(u,v,u,v+.069,y,e,frame,'metal');
      front(u-.026,u+.026,v+.069,y,e,frame,'metal');
    }
    flat(x-a,x+a,v,v+.075,e,frame,'metal');
    flat(x-a,x+a,v+.075,v,y,frame,'metal');
  }
  const ac=(x,y,v,dir=1)=>{
    if(env.fits)env.fits.push([3,...point(x,y,v+.01*dir),
      angle+(s.side*dir<0?Math.PI:0),1,1,[.88,.89,.83]]);
  };
  function endAC(d,v,h){
    if(env.fits)env.fits.push([3,...point(d*(a+.015),h,v),
      angle+d*hand*Math.PI/2,1,1,[.91,.9,.84]]);
  }
  return {s,batches,point,color,aqu,corner,glazed,opaque,canopy,endAC,
    block,panel,face,front,flat,light,ac,wall,hand,a,foot:s.foundation-s.base,
    door:Math.abs(door),wide:s.width>=7};
}

// Steel outer grilles, deep thresholds and little tiled canopies meet
// in pairs on the terraces. Separate jambs keep staggered levels legible.
function entrance(k,s,c,r){
  const {a,door:x,wide,front,face,panel,flat,block,light,ac,wall,foot}=k;
  const span=a-x,l=x-span,d=wide ? .683 : .547,v=11.245;
  const brass=wide&&s.index%3!==0;
  const iron=brass?'#746048':r()<.34?'#433e39':r()<.63?'#828780':'#5e605c';
  front(l,a,v,foot,0,shadow,'pave');
  front(l,x-d,v,0,2.455,c);
  front(x+d,a,v,0,2.455,c);
  face(l,recess,l,v,foot,2.455,c);
  front(x-d,x+d,10.8,0,2.455,iron,'metal');
  for(const sign of [-1,1]){
    const u=x+d*sign;
    face(u,sign<0?v:10.8,u,sign<0?10.8:v,0,2.455,c);
    block(u-sign*.028,0,10.863,.057,2.44,.137,iron,'metal');
  }
  front(x-d+.072,x+d-.072,10.817,.435,2.056,'#596a67','foyer',one);
  front(x-d+.072,x+d-.072,10.817,2.12,2.389,'#a7b7a9','foyer',one);
  const n=wide?13:11;
  for(let i=1;i<n;i++){
    const u=x+(i/n-.5)*(2*d-.12);
    front(u-.011,u+.011,10.869,.422,2.39,iron,'metal');
  }
  for(const h of [.165,.399,1.02,1.99,2.11])
    front(x-d+.05,x+d-.05,10.882,h,h+.042,silver,'metal');
  block(x-d+.187,.774,10.932,.041,.42,.112,'#c6b28e','metal');
  // Brass arc inlays on a handful of renovated, wider doors.
  if(brass){
    block(x,0,10.906,.047,2.114,.051,'#b5925d','metal');
    for(const sign of [-1,1]){
      const p=(i,j,offset=0)=>[x+sign*(.051+j*.046+.259*(i/8)**2+offset),1.087+i*.107,10.921];
      for(let j=0;j<4;j++)for(let i=-8;i<8;i++)
        panel('metal',[p(i,j),p(i,j,.018),p(i+1,j,.018),p(i+1,j)],'#cea059');
    }
  }
  if(k.aqu&&s.index%4===0){
    // Accordion grille, seen at the paired entries. Each diagonal
    // meets its neighbour inside the top and bottom crossbars.
    for(let i=0;i<6;i++){
      const a=x-d+.086+i*(2*d-.172)/6,b=a+(2*d-.172)/6;
      for(let j=0;j<3;j++){
        const y=.427+j*.517;
        for(const [l,h] of [[a,b],[b,a]])panel('metal',[
          [l-.01,y,10.848],[l+.01,y,10.848],[h+.01,y+.522,10.848],[h-.01,y+.522,10.848]
        ],silver);
      }
    }
  }
  const switchX=x-d-.147;
  block(switchX,1.191,v+.017,.129,.225,.042,'#4b5250','metal');
  front(switchX-.045,switchX+.045,v+.042,1.218,1.259,'#b4986c','metal');
  for(let i=0;i<4;i++){
    const y=1.316+i*.016;
    front(switchX-.038,switchX+.038,v+.044,y,y+.006,silver,'metal');
  }
  if(r()<.48){
    // A small, unlettered vermilion decoration at the jamb.
    front(x+d+.046,x+d+.14,v+.01,.79,2.31,'#932e21','plain');
    for(let i=0;i<7;i++){
      const y=.917+i*.187,u=x+d+.093;
      panel('metal',[[u-.03,y,v+.02],[u,y-.052,v+.02],[u+.03,y,v+.02],[u,y+.052,v+.02]],'#d4b679');
    }
  }
  // The upper service wall recedes behind a shelf for condensers.
  // Darkened tile under the projecting condenser shelf and the top
  // of the service slot. Keep the bracket and window positions intact.
  panel(wall,[[l,2.455,recess],[a,2.455,recess],[a,deck,recess],[l,deck,recess]],
    c,uv((a-l)/2.56,(deck-2.455)/2.56,l/2.56,2.455/2.56),undefined,[.78,.76,.54,.61]);
  flat(l,a,recess,11.76,2.455,shadow);
  front(l,a,11.76,2.455,2.574,stone);
  for(const u of [l,a]){
    const next=k.hand>0?s.eastBase:s.westBase;
    if(u===a&&next!=null&&next>=s.base)continue;
    panel(wall,[[u,2.455,11.76],[u,2.455,recess],[u,2.944,recess],[u,2.574,11.76]],c);
  }
  panel('tile',[[l,2.944,recess],[l,2.574,11.76],[a,2.574,11.76],[a,2.944,recess]],
    [1.27,.91,.72],[[0,.52],[0,0],[span*.85,0],[span*.85,.52]]);
  front(l,a,11.767,2.487,2.511,'#c1b9a9','white');
  light(x,recess,3.39,span*1.38,.68,2,wallSeed(s.seed,1));
  block(x,4.247,recess+.228,span*1.66,.106,.504,stone);
  const pipe=l+.096;
  block(pipe,2.94,recess+.039,.071,3.303,.084,'#d3d3cb','metal');
  for(const y of [3.17,5.337,6.028]){
    block(pipe,y,recess+.045,.101,.029,.108,'#8d8a7d','metal');
  }
  if(k.aqu){
    // Triangular steel stays below the paired condenser shelves.
    for(const u of [x-.48,x+.48]){
      panel('metal',[[u,4.247,recess+.44],[u,4.247,recess+.38],
        [u,4.12,recess],[u,4.097,recess]],steel);
    }
  }
  if(r()<.69){
    ac(x,4.704,recess);
    const u=x-.45,v=recess+.099;
    // A short service pipe turns back towards the wall at the sill.
    panel('metal',[[u,4.45,v],[u-.158,4.337,v],[u-.127,4.312,v],[u+.02,4.41,v]],silver);
    face(u-.135,v,u-.135,recess,4.31,4.354,silver,'metal');
  }
  if(s.index%5===0||k.aqu&&(s.index%7===3||k.glazed)){
    block(x,5.216,recess+.227,span*1.65,.085,.5,stone);
    ac(x,5.651,recess);
  }
  front(l,a,recess,deck,cap,c);
  front(a,l,recess-.18,deck,cap,stone);
  flat(l,a,recess-.18,recess,cap,stone);
  flat(l,a,back,recess-.18,deck,stone,'pave');
  front(l,a,back,deck,top,c);
  light(x,back,deck+.998,1.13,1.193,2,wallSeed(s.seed,2));
}

// A real curved opening with deep mosaic reveals. The room glazing
// may be brought forward to enclose it, as on individual conversions.
function arch(k,l,r,c){
  const {s,batches,point,color,panel,wall,hand}=k;
  const x=(l+r)/2,w=(r-l)/2,rise=Math.min(1.575,w*.973);
  const at=i=>{
    const t=i*Math.PI/18;
    return [x-w*Math.cos(t),4.306+rise*Math.sin(t)];
  };
  // The mosaic above the opening is planar. Share the crown between
  // two fans, but retain independent shading along all 18 reveal facets.
  const Q=batches[wall],nz=s.side/Math.hypot(1,s.slope),tint=color(c);
  const shift=[0,0];
  if(wall==='bquTile')offsetMosaic([shift],s.seed);
  const vertex=(u,h)=>Q.v(...point(u,h,lip),-nz*s.slope,0,nz,u/2.56+shift[0],h/2.56+shift[1],...tint);
  const tri=(a,b,c)=>s.side*hand>0?Q.tri(a,b,c):Q.tri(c,b,a);
  const left=vertex(l,cap),right=vertex(r,cap);
  let [a,y]=at(0),prev=vertex(a,y);
  for(let i=1;i<=18;i++){
    const [b,Y]=at(i),next=vertex(b,Y);
    tri(prev,next,i<=9?left:right);
    if(i===9)tri(next,right,left);
    panel(wall,[[a,y,lip-.207],[b,Y,lip-.207],[b,Y,lip],[a,y,lip]],
      stone,uv(Math.hypot(b-a,Y-y)/2.56,.081),undefined,[.62,.62,.94,.94]);
    a=b;y=Y;prev=next;
  }
}

// Small additions to individual 福祥 homes. A projecting striped
// valance with a scalloped hem, or a framed glass rain shield.
function awning(k,l,r,glass,colour){
  const {front,face,panel,flat}=k;
  const edge=11.74,high=2.664,low=glass?2.594:2.366;
  const at=(u,v)=>[u,high+(low-high)*(v-recess)/(edge-recess),v];
  if(glass){
    panel('aquCanopy',[at(l,recess),at(l,edge),at(r,edge),at(r,recess)],'#c9dfd7');
    const n=Math.ceil((r-l)/.73);
    for(let i=0;i<=n;i++){
      const u=l+.018+i*(r-l-.036)/n;
      panel('metal',[[u,high-.067,recess],[u,low-.067,edge],at(u,edge),at(u,recess)],steel);
      const bar=(x,z)=>{const p=at(x,z);p[1]+=.012;return p};
      panel('metal',[bar(u-.016,recess),bar(u-.016,edge),bar(u+.016,edge),bar(u+.016,recess)],silver);
    }
    front(l,r,edge,low-.073,low+.014,silver,'metal');
  }else{
    const n=Math.ceil((r-l)/.302),w=(r-l)/(2*n);
    for(let i=0;i<2*n;i++){
      const x=l+i*w,c=i%2?white:colour;
      panel('white',[at(x,recess),at(x,edge),at(x+w,edge),at(x+w,recess)],c);
      panel('white',[[x,low-(i%2?.19:.122),edge],[x+w,low-(i%2?.122:.19),edge],
        at(x+w,edge),at(x,edge)],c);
    }
  }
  for(const u of [l+.048,r-.048]){
    face(u,recess,u,edge,low-.088,low-.06,silver,'metal');
    if(!glass)face(u,edge-.034,u,edge,low-.072,low+.009,silver,'metal');
    flat(u-.016,u+.016,recess,edge,low-.088,steel,'metal');
    panel('metal',[[u,low-.07,edge-.06],[u,low-.07,edge-.138],
      [u,low-.44,recess],[u,low-.47,recess]],steel);
  }
}

// Aluminium kick panels on a few converted ground-floor rooms.
function infill(k,a,b,h){
  k.front(a,b,recess+.016,.042,h,stone,'metal');
  const n=Math.max(3,Math.ceil((b-a)/.7));
  for(let i=0;i<n;i++){
    const x=a+(b-a)*i/n;
    k.front(x+.026,x+(b-a)/n-.026,recess+.028,.087,h-.041,'#9fa59f','metal');
    k.front(x+.026,x+(b-a)/n-.026,recess+.032,h-.062,h-.041,'#737b77','metal');
  }
}

function bay(k,s,l,r,c,id,rnd){
  const {front,face,light,flat,block,foot}=k;
  const w=r-l,x=(l+r)/2,a=l+.143,b=r-.143;
  const frame=k.glazed?'#e4e5df':k.corner||k.opaque?'#353833':rnd()<.44?'#c2c4bd':steel;
  const panels=k.opaque||k.aqu&&!k.corner&&!k.glazed&&s.index%11===2;
  const square=k.glazed||k.aqu&&!k.corner&&!k.opaque&&s.index%15===1;
  const twin=k.corner||k.aqu&&!square&&!k.opaque&&w>3.1&&s.first&&s.index%7===0;
  const seed=i=>wallSeed(s.seed,id,i);
  const sill=panels ? .856 : k.aqu&&!k.glazed&&s.index%3!==1 ? .762 : rnd()<.5 ? .419 : .218;
  front(l,r,recess,foot,0,shadow,'pave');
  front(l,r,recess,0,2.72,c);
  light(x,recess,sill,w-.36,2.46-sill,w>3.17?4:3,seed(0),1,frame);
  block(x,sill-.082,recess+.074,w-.22,.082,.21,stone);
  if(panels)infill(k,l+.154,r-.154,sill-.078);
  if(k.corner||(!panels&&!k.glazed&&rnd()<.37)){
    const z=recess+.143;
    for(let i=1;i<(w-.32)/.134;i++){
      const u=l+.16+i*.134;
      front(u-.009,u+.009,z,sill,2.446,silver,'metal');
    }
    for(const h of [sill,.866,1.65,2.41])front(l+.14,r-.14,z+.014,h,h+.034,steel,'metal');
  }
  if(k.aqu&&!k.corner&&!k.opaque&&!k.glazed){
    const type=seed(18)%17;
    if(k.canopy||type<4)awning(k,l+.055,r-.055,k.canopy||type===0,
      ['#59784e','#a64737','#53685e','#9b8043'][type%4]);
  }
  flat(l,r,lip,recess,2.72,shadow);
  front(l,r,lip,2.72,2.962,white,'dquTrim',uv(w/5.8,.23,.004,.01+.25*(seed(4)%4)));
  front(l,a,lip,2.962,cap,c);
  front(b,r,lip,2.962,cap,c);
  front(a,b,lip,2.962,4.306,c);
  front(b,a,lip-.207,3.11,4.306,stone);
  flat(a,b,lip-.207,lip,4.306,stone);
  if(twin){
    arch(k,a,x-.078,c);
    arch(k,x+.078,b,c);
    front(x-.078,x+.078,lip,4.306,cap,c);
    for(const u of [x-.078,x+.078])face(u,lip,u,lip-.207,4.306,6.06,stone);
  }else if(square){
    front(a,b,lip,5.889,cap,c);
    flat(a,b,lip,lip-.207,5.889,stone);
  }else arch(k,a,b,c);
  if(k.aqu){
    front(a,b,lip+.015,4.272,4.306,steel,'metal');
    flat(a,b,lip,lip+.015,4.306,steel,'metal');
  }
  const closed=square||(!k.opaque&&!twin&&rnd()<.436);
  const z=closed?lip-.309:back;
  flat(a,b,back,lip-.207,3.11,stone,'pave');
  flat(a,b,lip-.207,back,6.062,shadow);
  face(a,lip,a,back,3.11,6.062,c);
  face(b,back,b,lip,3.11,6.062,c);
  front(a,b,z,3.11,6.062,stone);
  light(x,z,closed?4.275:3.147,b-a-.036,closed?1.718:2.662,square?6:w>3?4:3,seed(1),1,frame);
  if(closed){
    front(a,b,z+.081,5.041,5.087,frame,'metal');
    if(!square&&seed(7)%3===0){
      // Narrow cross-lattice screens on retrofitted balcony glazing.
      const width=b-a,n=Math.floor(width/.146);
      for(let i=1;i<n;i++){
        const u=a+i*width/n;
        front(u-.008,u+.008,z+.099,4.31,5.92,silver,'metal');
      }
    }
  }
  if(!closed&&!k.opaque&&!k.corner&&rnd()<.62){
    const U=x+(rnd()-.5)*(w-1.37);
    block(U,4.294,lip-.116,.761,.16,.203,rnd()<.4?'#965239':'#b5afa6');
    for(let j=-1;j<=1;j++){
      const t=U+.232*j,col=rnd()*4|0;
      front(t-.193,t+.193,lip-.087+.038*j,4.44,4.71+rnd()*.286,[1,1,1],
        'dquFoliage',uv(.243,.486,.25*col+.003,.506));
    }
  }
  // Set-back upper bedroom behind the open roof terrace.
  front(l,r,back,deck,top,c);
  light(x,back,deck+.057,w-.477,2.459,w>3.5?4:3,seed(2),1,frame);
  flat(l,r,back,lip-.151,deck,'#cfc3b3','pave');
  front(r,l,lip-.151,deck,cap,stone);
  flat(l,r,lip-.151,lip,cap,white);
  // A narrow shadow line under the coping.
  front(l,r,lip+.008,cap-.061,cap-.035,'#d5d4c9','white');
  if(k.opaque||rnd()<.35){
    const y=8.642,Z=11.301;
    const ch=['#d8dccf','#a3bdbc','#598676','#ded6bc'][rnd()*4|0];
    const p=(u,v)=>[u,y+(Z-v)*.103,v];
    k.panel('white',[p(l+.069,back),p(l+.069,Z),p(r-.069,Z),p(r-.069,back)],ch);
    block(x,y-.061,Z-.029,w-.12,.067,.07,silver,'metal');
    for(const u of [l+.115,r-.115])block(u,cap,Z-.034,.043,y-cap,.041,frame,'metal');
    for(let i=1;i<w/.78;i++){
      const u=l+.077+i*.716;
      k.panel('metal',[p(u,back),p(u,Z),[u,y-.069,Z],[u,y-.069+(Z-back)*.103,back]],silver);
    }
  }else if(seed(5)%4===0){
    // A slim replacement guard above the solid parapet.
    const z=lip-.083;
    block(x,cap+.266,z,w-.237,.034,.052,steel,'metal');
    const count=Math.ceil((w-.28)/.89);
    for(let i=0;i<=count;i++){
      const u=l+.14+i*(w-.28)/count;
      front(u-.014,u+.014,z,cap,cap+.283,steel,'metal');
    }
    front(l+.14,r-.14,z,cap+.116,cap+.139,steel,'metal');
  }
}

// A Y junction drains the terrace. The lower section returns to
// the ground-floor pier under the projecting balcony slab.
function downpipe(k,u){
  const {block,panel,front,foot}=k;
  const z=lip+.044;
  block(u,2.619,z,.084,3.344,.095,stone,'metal');
  block(u,2.619,(z+recess)*.5,.084,.086,z-recess,stone,'metal');
  block(u,foot,recess+.042,.084,2.703-foot,.088,stone,'metal');
  for(const d of k.wide?[-1,1]:[1]){
    const x=u+d*.219;
    panel('white',[[u-.042,5.87,z+.048],[u+.042,5.87,z+.048],
      [x+.042,6.178,z+.048],[x-.042,6.178,z+.048]],stone);
    block(x,6.145,z,.136,.103,.116,silver,'metal');
  }
  for(const h of [2.93,4.116,5.745])
    front(u-.079,u+.079,z+.056,h,h+.048,silver,'metal');
}

function flanks(k,s,d,c,rnd){
  const {a,foot,hand,face,light,block,flat}=k;
  const side=hand*d,x=d*a;
  const next=side<0?s.westBase:s.eastBase;
  const free=next==null;
  const cheek=(u,v,V,y,Y,colour)=>face(u,d>0?V:v,u,d>0?v:V,y,Y,colour);
  // The eaves of two adjoining houses step with the foundations.
  // Only the higher one closes the exposed vertical strip.
  if(free){
    if(k.aqu){
      // Continuous plinth follows the stepped house floor, with
      // a weathered tiled band where the grade falls away.
      cheek(x,0,back,foot,0,shadow);
      cheek(x,0,back,0,top,c);
      cheek(x+d*.011,0,back,.035,.128,stone);
      const q=x+d*.018;
      cheek(q,4.398,4.942,9.546,9.927,steel);
      for(let j=0;j<5;j++){
        const h=9.567+j*.072;
        cheek(q+d*.014,4.409,4.931,h,h+.036,stone);
      }
      if(k.corner||s.index%4===0){
        const y=k.corner?2.19:4.484;
        k.endAC(d,5.73,y);
        for(const v of [5.412,6.048]){
          k.panel('metal',[[x,y-.71,v],[x,y-.65,v],
            [x+d*.349,y-.346,v],[x+d*.404,y-.346,v]],steel);
        }
      }
    }else cheek(x,0,back,foot,top,c);
    for(let i=0;i<3;i++){
      const y=i*3.11;
      light(x,3.41,y+1.087,1.116,1.242,2,wallSeed(s.seed,d+13,i),d*2);
      block(x+d*.068,y+.998,3.41,.175,.089,1.236,stone);
      if(rnd()<.77)light(x,7.38,y+.878,1.57,1.49,2,wallSeed(s.seed,d+16,i),d*2);
    }
    if(s.index%3!==0){
      const V=3.41,z=x+d*.104;
      for(let i=-3;i<=3;i++){
        const v=V+i*.148;
        cheek(z,v-.011,v+.011,1.08,2.354,silver);
      }
      for(const y of [1.12,1.646,2.344])cheek(z,V-.562,V+.562,y,y+.026,steel);
    }
    const u=x+d*.048;
    block(u,foot,.299,.091,top-foot,.091,stone,'metal');
    for(const y of [.68,3.79,6.9])
      cheek(u+d*.051,.218,.38,y,y+.047,steel);
    if(rnd()<.56){
      cheek(u+d*.014,4.34,5.196,5.247,5.778,'#5d635c','metal');
      for(let i=0;i<6;i++){
        const y=5.279+i*.084;
        cheek(u+d*.027,4.34,5.196,y,y+.027,stone);
      }
    }
  }else{
    if(next<s.base)cheek(x,0,back,top+next-s.base,top,c);
    cheek(x-d*.013,0,back,foot,0,shadow);
  }
  const u=free?x:x-d*.009;
  cheek(u,back,recess,foot,cap,c);
  if(d>0)cheek(u,recess,11.245,foot,2.455,c);
  else cheek(u,recess,lip,2.72,cap,c);
  // Solid party screens on either side of the open top terrace.
  const end=d>0?recess:lip;
  cheek(u-d*.122,back,end,deck,cap,stone);
  flat(Math.min(u,u-d*.122),Math.max(u,u-d*.122),back,end,cap+.004,white);
}

function services(k,s,c,rnd){
  const {front,light,block,a,ac,foot,wide}=k;
  front(a,-a,0,foot,0,shadow,'pave');
  front(a,-a,0,0,top,c);
  const pipe=wide?a*.446:a*.211;
  block(pipe,foot,-.055,.093,top-foot,.101,stone,'metal');
  for(let i=0;i<3;i++){
    const y=i*3.11;
    light(-a*.43,0,y+(i ? .904 : 1.176),Math.min(a*.89,2.34),i?1.615:1.129,3,
      wallSeed(s.seed,18,i),-1);
    light(a*.683,0,y+1.522,Math.min(a*.47,1.32),.779,2,wallSeed(s.seed,19,i),-1);
    if(wide)light(a*.163,0,y+.674,a*.387,1.926,2,wallSeed(s.seed,20,i),-1);
    front(pipe+.078,pipe-.078,-.114,y+.797,y+.846,silver,'metal');
  }
  if(rnd()<.376)ac(a*.679,3.989,0,-1);
  if(!wide&&rnd()<.421){
    const x=-a*.43;
    block(x,2.478,-.311,2.14,.066,.623,silver,'metal');
    block(x,2.544,-.31,2.09,.014,.591,'#bbc6bd','white');
  }
}

// Exposed clay roof, a small proportion of renewed sheet roofs, and
// white rendered firebreaks. The gable ends follow the same pitch as
// the pan tiles, including on the stepped party walls of the terraces.
// Linear multipliers on the clay texture. Firewalls and eaves absorb
// dirt and moisture before the middle of a run of pan tiles does.
const clay={
  '.':[.39,.47,.59],r:[.50,.43,.54],d:[.26,.34,.49],
  a:[.54,.68,.85],g:[.26,.47,.76],k:[.135,.25,.47],
};
const cover={p:'#e7e7df',b:'#cbbeaa',s:'#a4b2b6'};
function roof(k,s,c,rnd){
  const {a,hand,flat,panel,front,block,wall,face}=k;
  const ridge=4.67,peak=top+1.447;
  const wear=.9+.2*rnd(),phase=Math.floor(12*rnd());
  const hatch=terraceHatch(s);
  const count=Math.round((s.width-.28)/.195),pan=(s.width-.28)/count;
  const coping=['#b5afa3','#cec5b6','#afa896','#c0bcb4'][rnd()*4|0];
  const v0=-.137,v1=9.557;
  let covered=false;
  for(const sign of [-1,1]){
    const tone=terraceRoof(s,sign);
    const sheet=cover[tone];
    if(sheet)covered=true;
    const e=sign<0?v0:v1;
    const l=-sign*a,r=sign*a;
    const height=v=>top+(peak-top)*(v-e)/(ridge-e);
    const at=(u,v,h=0)=>[u,height(v)+h,v];
    const slope=(x,X,v,V,h,col,m,shade)=>{
      if((X-x)*sign<0)[x,X]=[X,x];
      const p=[at(x,V,h),at(x,v,h),at(X,v,h),at(X,V,h)];
      // Twelve pans across the texture. Align their centres to the eaves.
      const tex=p.map(([u,,z])=>[(phase+(u+a-.14)/pan)/12,(e-z)*sign/2.54]);
      panel(m,p,col,tex,undefined,shade);
    };
    const tint=sheet||clay[tone].map(q=>q*wear);
    const edge=sheet ? .9 : .66+rnd()*.19;
    slope(l,r,e,ridge,0,tint,sheet?'metal':'tile',[1,edge,edge,1]);
    front(l,r,e,top-.122,top,sheet?'#8a8d89':'#7c5947');
    flat(-a,a,sign<0?0:e,sign<0?e:back,top-.122,shadow);
    for(const d of [-1,1]){
      const side=d*hand,next=side<0?s.westBase:s.eastBase;
      const x=d*a,u=x-d*.116;
      slope(x,u,e,ridge,.122,coping,'white',[1,.75,.75,1]);
      const inner=[at(u,e),at(u,ridge),at(u,ridge,.122),at(u,e,.122)];
      if(d*sign>0)inner.reverse();
      panel(wall,inner,shadow,uv(1.94,.048));
      front(d*sign>0?u:x,d*sign>0?x:u,e,top,top+.122,coping);
      if(next==null||next<s.base){
        const lo=next==null?top:top+next-s.base;
        if(next==null)face(x,e,x,sign<0?0:back,top-.122,top,c);
        const hi=next==null?lo:peak+next-s.base;
        const end=[[x,lo,e],[x,hi,ridge],at(x,ridge,.122),at(x,e,.122)];
        const tex=[[0,0],[1.9,0],[1.9,(peak+.122-hi)/2.56],[0,(top+.122-lo)/2.56]];
        const shade=[.93,1,.84,.69];
        if(d*sign<0){end.reverse();tex.reverse();shade.reverse()}
        panel(wall,end,c,tex,undefined,shade);
      }
    }
    if(!sheet&&sign>0){
      // The pan tiles terminate in a scalloped, shaded eaves course.
      for(let j=0;j<count;j++){
        const u=-a+.14+pan*(j+.5),w=pan*.48;
        panel('plain',[[u-w,top-.018,e+.025],[u+w,top-.018,e+.025],
          [u+.037,top+.018,e+.026],[u-.037,top+.018,e+.026]],'#8f5038');
      }
    }
    if(sheet){
      // Standing seams meet the sheet on both sides instead of floating.
      const bays=Math.round((s.width-.232)/.706);
      for(let i=1;i<bays;i++){
        const x=-a+.116+i*(s.width-.232)/bays;
        for(const d of [-1,1]){
          const u=x+d*.021;
          const seam=[at(u,ridge),at(u,e),at(x,e,.042),at(x,ridge,.042)];
          if(sign*d>0)seam.reverse();
          panel('metal',seam,silver);
        }
      }
    }else if(hatch&&hatch[1]*s.side*sign>0){
      // A folded metal curb surrounds the dark inset. Keep the four
      // bevels edge-to-edge so they never flicker over the inset.
      const x=hatch[0]*hand,v=ridge+hatch[1]*s.side;
      const ring=(w,d,h)=>[at(x-w,v-d,h),at(x-w,v+d,h),at(x+w,v+d,h),at(x+w,v-d,h)];
      const rim=ring(.526,.424,0),lid=ring(.454,.352,.109);
      for(let j=0;j<4;j++){
        const i=(j+1)%4;
        panel('metal',[rim[j],rim[i],lid[i],lid[j]],silver);
      }
      panel('metal',lid,'#4d504b');
    }
  }
  // The rounded ridge meets the two firewalls. Its profile hides the
  // ridge joint, with a narrower band of reflected light along the top.
  const profile=[[-.136,-.044],[-.13,.034],[-.057,.1],[.057,.1],[.13,.034],[.136,-.044]];
  const cap=(d,i)=>[d*(a-.116),peak+profile[i][1],ridge+profile[i][0]];
  for(let j=0;j<profile.length-1;j++)
    panel('plain',[cap(-1,j),cap(-1,j+1),cap(1,j+1),cap(1,j)],covered?silver:'#7d4230');
  // A channel and small drop outlet discharge into the rear court.
  block(0,top-.151,v0-.038,s.width-.07,.115,.104,'#a3a49f','metal');
  if(s.count===1||s.first||s.last)
    block(0,top-.169,v1+.012,s.width-.073,.117,.11,'#d5d5cb','metal');
}

export function bquBlock(env,s){
  const k=tools(env,s,terraceMosaic(env)),r=env.rng(s.seed);
  if(k.aqu&&!env.mats.aquCanopy)env.mats.aquCanopy=new MeshStandardMaterial({
    vertexColors:true,metalness:.17,roughness:.22,side:DoubleSide,
    transparent:true,opacity:.56,depthWrite:false
  });
  const c=['#d3d6d2','#dcd8cd','#edece6','#c8c4bc'][r()*4|0];
  const {a,door,wide,face}=k;
  const edge=2*door-a;
  entrance(k,s,c,r);
  if(wide){
    const middle=(edge-a)*.5;
    bay(k,s,-a,middle,c,9,r);
    bay(k,s,middle,edge,c,10,r);
    downpipe(k,middle);
  }else{
    bay(k,s,-a,edge,c,9,r);
    if(s.j%2===0&&s.index%3!==0)downpipe(k,.106-a);
  }
  face(edge,lip,edge,recess,2.72,cap,c);
  for(const d of [-1,1])flanks(k,s,d,c,r);
  services(k,s,c,r);
  roof(k,s,c,r);
}

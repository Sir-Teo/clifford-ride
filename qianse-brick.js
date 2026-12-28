// Photo 5. Face north along the eastern leg of the return loop.
// Measured points are in the photograph's local right/forward frame,
// projected back to the terrain. The return through the grove is inferred.
import * as T from './lib/three.module.min.js';
import {seg} from './navigation.js';
import {fallenLeaf,brickUV,grateUV} from './park-paving.js';
const X=120,Z=-336;
const controls=[
  [-2.4,.33],[0,.03],[2.94,-.31],[4.69,-.54],[6.35,-.69],
  [7.18,-.94],[8.22,-1.46],[9.25,-1.78],[10.1,-1.69],[12.4,-1.08],
  [14.2,-.96],[16.25,-1.05],[20,-2.11],[23,-1.93],[25,-1.53],
  [28,-1.93],[30.8,-1.79],[36,-2.02],[39,-2.46]
];
function lateral(d){
  let i=1;
  while(i<controls.length-1&&controls[i][0]<d)i++;
  const [a,x]=controls[i-1],[b,y]=controls[i],t=(d-a)/(b-a);
  const tangent=j=>{
    const [l,u]=controls[Math.max(0,j-1)],[r,v]=controls[Math.min(j+1,controls.length-1)];
    return (b-a)*(v-u)/(r-l);
  };
  return x+(y-x)*t*t*(3-2*t)+t*(1-t)*((1-t)*tangent(i-1)-t*tangent(i));
}
const stride=i=>-2.4+41.4*i/270;
const half=d=>.73+.24*T.MathUtils.smoothstep(d,6.18,8.75)*(1-T.MathUtils.smoothstep(d,9.56,12.3));
const point=(u,d)=>[X+u,Z-d];
const side=(d,i)=>lateral(d)+i*half(d);
const arc=new T.CatmullRomCurve3([[-2.46,39],[-3.31,40.88],[-6.03,41.71],[-8.6,40.51],
  [-9.19,37.6],[-9.06,29.6],[-9.48,22.2],[-8.94,13.1],[-9.32,4.33],[-9.43,.4]].map(([u,d])=>new T.Vector3(u,0,d)));
const turn=arc.getSpacedPoints(140).map(p=>point(p.x,p.z));
export const northRoute=[...Array.from({length:70},(_,i)=>{const d=-2.4+i*.6;return point(lateral(d),d)}),...turn.slice(1)].reverse();
export function brickPaving(x,z){
  const d=Z-z,u=x-X;
  if(d< -2.4||d>42.8||u< -10.7||u>4)return false;
  if(d<=39){
    if(u>=side(d,-1)-.09&&u<=side(d,1)+.27)return true;
    if(d>=stride(59)&&d<=stride(73)&&u>=side(d,1)&&u<3.19)return true;
    if(d>stride(55)&&d<stride(77)&&u>=side(d,1)&&u<side(d,1)+.615)return true;
    if(d>=stride(79)&&d<=stride(93)&&u<=side(d,-1)&&u> -6.15)return true;
  }
  if(u> -7.45&&d<38)return false;
  for(let i=1;i<turn.length;i++)if(seg(x,z,turn[i-1],turn[i])[0]<.91)return true;
  return false;
}
export function brickLook(ground){
  const d=11,p=-.017,x=X,z=Z-d*Math.cos(p);
  return {x,z,yaw:0,p,d,focus:ground(X,Z)+1.75-ground(x,z)-d*Math.sin(p),fov:60,minD:3,minHorizontalFov:43};
}

// The paired uprights in the foreground and a staggered line of trees
// through the turn frame a view along the bricks towards the turn.
export function brickPlants(items){
  for(const t of items){
    const d=Z-t.z,u=t.x-X;
    if(t.k>=4||d< -1.4||d>43.65||u< -11.4||u>5.5)continue;
    if(d<38&&u> -6.6&&Math.abs(u-lateral(d))<4.55)t.x=X+(u<lateral(d)?-6.82:4.51);
    else if(d>37&&d<43.65)t.z=Z-44.42;
    else if(u< -6.6)t.x=X+(u< -9?-11.3:-6.79);
  }
  const add=(u,d,k,s,c,crown)=>items.push({x:X+u,z:Z-d,k,s,c,crown});
  for(const [u,d,s] of [[-2.95,7.74,1.33],[-2.42,12.75,1.21],[-2.38,15.91,1.31],
      [-2.93,17.55,1.17],[-3.88,22.53,1.05],[-3.72,28.81,1.37],[-3.38,33.91,1.04],
      [1.7,10.59,1.39],[1.21,14.98,1.06],[1.91,20.21,1.37],[.55,26.49,1.08],
      [.11,30.15,1.25],[.6,34.47,.98],[1.98,3.02,1.18],[-2.01,2.29,1.06]]){
    const near=d<18;
    add(u,d,0,near?s*.72:s,near?[.81,.92,.65]:[.54,.65,.57],d>20?0:1);
    if(near)items.at(-1).growth=1.39+.31*Math.sin(d);
  }
  // Matt undergrowth on both sides of the gate. Keep the globes and
  // tiled plaque above the lowest leaves of the left hedge.
  for(let i=0;i<10;i++){
    const d=9.28+.89*i;
    add(2.77+.21*Math.cos(i),d,2,1.41+.39*Math.sin(i),[.82,.89,.63]);
    add(1.76+.19*Math.sin(i),d,2,.91+.19*Math.cos(i),[.68,.81,.69]);
    add(-4.24-.28*i,13.67+.41*Math.sin(i),2,1.72+.16*Math.cos(i),[1.12,1.19,.84]);
    if(i<6)add(-4.39+.22*Math.cos(i),6.12+.56*i,2,1.95+.44*Math.sin(i),[.69,1.01,.75]);
  }
  for(let i=0;i<24;i++){
    const d=13.76+i*.94;
    add(-4.56,d,2,.87,[.95,1.07,.79]);
    add(2.7,d,2,.92,[.74,.83,.69]);
    if(i%4===0)add(-6.21,d,0,1.14,[.6,.72,.57],1);
  }
}

const uv=[[0,0],[0,1],[1,1],[1,0]],up=[0,1,0];
export function brickWalk({ground,buf,lin,rng,walls},sources){
  const random=rng(501);
  const stone=buf('parkStone',X,Z),bed=buf('walkPlaster',X,Z),iron=buf('walkIron',X,Z);
  const p=(u,d,h=.097)=>[X+u,ground(X+u,Z-d)+h,Z-d];
  const row=(d,t,h=d< -1?.103:.097)=>p(lateral(d)+t*half(d),d,h);
  const flat=(b,points,c,shade)=>b.quad(...points,up,
    points.map(([x,,z])=>[x*.74,z*.74]),lin(c),undefined,shade);
  const clay=['#d3b39e','#dcbfae','#d8b9a2','#dcc0b1','#d5b7aa','#d7b6a7'];
  function joint(a,b,c,d,color){
    const shade=([x,,z])=>.93+.32*T.MathUtils.smoothstep(z,-342,-339)+
      .079*Math.cos(x*4.8-z*2.2)+.063*Math.sin(z*8.6+x*2.6)+
      .10*Math.sin(x*2.7-z*2.8)+.045*Math.sin(13*x+11*z);
    const q=[a,b,c,d];
    stone.quad(...q,up,brickUV,lin(color),undefined,q.map(shade));
  }

  function grate(edge,a,b,course,span=1){
    flat(stone,[edge(a,0,.097),edge(b,0,.097),edge(b,.083,.097),edge(a,.083,.097)],'#a8a89a');
    // The dark drain lies below the path and curves up into a blind
    // end just before each drive. Continuous flanges carry rusted
    // grates with a broader transverse joint every four brick rows.
    const strip=(l,r,h,H,c)=>flat(iron,[edge(a,l,h),edge(a,r,H),edge(b,r,H),edge(b,l,h)],c);
    strip(.08,.283,.073,.073,'#342725');
    strip(.079,.087,.097,.077,'#5e4e42');
    strip(.085,.103,.088,.088,'#795748');
    strip(.262,.282,.088,.088,'#795748');
    strip(.279,.287,.077,.094,'#725440');
    stone.quad(edge(a,.101,.087),edge(a,.265,.087),edge(b,.265,.087),edge(b,.101,.087),
      up,grateUV(course,span),lin('#957260'));
    flat(stone,[edge(a,.28,.093),edge(a,.36,.093),edge(b,.36,.093),edge(b,.28,.093)],'#968578');
  }
  for(let i=0;i<270;i++){
    const a=stride(i),b=stride(i+1);
    flat(bed,[row(a,-1,.092),row(b,-1,.092),row(b,1,.092),row(a,1,.092)],'#80796d');
    const n=12;
    for(let j=0;j<n;j++){
      const l=j*2/n-1,r=(j+1)*2/n-1;
      const paint=(j===2||j===3||j===8||j===9)&&i%4===j%4?'#969f8c':clay[Math.floor(random()*6)];
      joint(row(a,l),row(b,l),row(b,r),row(a,r),paint);
    }
    for(const sign of [-1,1]){
      const edge=(d,o,h)=>p(side(d,sign)+sign*o,d,h);
      const left=sign<0;
      const drive=left?i>=79&&i<93:i>=59&&i<73;
      if(drive){
        const end=left?-6.15:3.19;
        const t=(d,j,h)=>p(side(d,sign)+(end-side(d,sign))*j/21,d,h);
        flat(bed,[t(a,0,.083),t(a,21,.083),t(b,21,.083),t(b,0,.083)],'#786657');
        for(let j=0;j<21;j++)joint(t(a,j),t(a,j+1),t(b,j+1),t(b,j),clay[(i+j*3)%6]);
        continue;
      }
      if(left)flat(stone,[edge(a,0,.097),edge(b,0,.097),edge(b,.083,.097),edge(a,.083,.097)],'#a8a89a');
      else if(i<55||i>=77)grate(edge,a,b,i);
    }
  }
  // Curve the channel under both lips of the side path. The inner rail
  // follows a tighter arc than the outer rail, keeping the gap constant.
  for(const [first,dir] of [[55,1],[77,-1]]){
    const d0=stride(first),radius=stride(4)-stride(0);
    const bend=(a,o,h)=>{
      const d=d0+dir*(radius-o)*Math.sin(a);
      return p(side(d,1)+radius-(radius-o)*Math.cos(a),d,h);
    };
    for(let i=0;i<16;i++){
      const a=i*Math.PI/32,b=(i+1)*Math.PI/32;
      const join=t=>p(side(d0+dir*radius*Math.sin(t),1),d0+dir*radius*Math.sin(t));
      flat(stone,[join(a),bend(a,0,.097),bend(b,0,.097),join(b)],clay[i%6]);
      grate(bend,a,b,i/4,.25);
    }
  }
  for(let i=1;i<turn.length;i++){
    const tile=(k,w)=>{
      // Seat the first row against the straight transverse end course.
      // Using the tangent at this bend left a wedge of bare soil.
      if(!k)return row(39,-w/.81);
      const [x,z]=turn[k],[a,b]=turn[k-1]||turn[0],[c,d]=turn[k+1]||turn.at(-1);
      const t=w/Math.hypot(c-a,d-b);
      return p(x-X+t*(d-b),Z-z+t*(c-a),.099);
    };
    for(let j=0;j<10;j++){
      const w=-.81+.162*j;
      joint(tile(i-1,w),tile(i,w),tile(i,w+.162),tile(i-1,w+.162),clay[(i+j)%6]);
    }
  }
  furniture({p,bed,iron,buf,lin,rng,walls,sources});
  const autumn=rng(8891),leaves=buf('qianseLeaves',X,Z);
  const shades=['#bc9b3e','#967647','#ae8b42','#c3a530','#80663d','#667238'].map(lin);
  for(let i=0;i<158;i++){
    const d=2.76+autumn()**1.6*19;
    // At the near end the sweep of debris is caught by the iron edge.
    const gutter=i%3&&!(d>6.5&&d<9.1);
    const u=gutter?side(d,1)+.065+.25*autumn():lateral(d)+(autumn()-.5)*1.43;
    fallenLeaf(leaves,p,u,d,gutter?.096:.101,.025+.079*autumn()**1.55,
      autumn()*Math.PI*2,shades[i%6],autumn()*.33-.17);
  }
}

// Photo 5 has two short entrances, a cream wall with an information board,
// five globe lights, black louvres, planted pots and a low tree label.
function furniture({p,bed,iron,buf,lin,rng,walls,sources}){
  const rand=rng(9132),leaves=buf('qianseLeaves',X,Z),lens=buf('walkLens',X,Z);

  const tau=Math.PI*2;
  const pier=(u,d,y,w,l,h,c,b=bed)=>{
    const q=(s,t,H)=>p(u+s*w/2,d+t*l/2,y+H*h);
    const quad=(s,t,S,T,n)=>b.quad(q(s,t,0),q(S,T,0),q(S,T,1),q(s,t,1),n,uv,lin(c),undefined,[.54,.54,1,1]);
    quad(-1,-1,1,-1,[0,0,1]);quad(1,-1,1,1,[1,0,0]);
    quad(1,1,-1,1,[0,0,-1]);quad(-1,1,-1,-1,[-1,0,0]);
    b.quad(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1),up,uv,lin(c));
  };
  const post=(u,d,y,h,r,R,c,b=iron,v=u,e=d,n=10)=>{
    const at=(a,t)=>p((1-t)*u+t*v+Math.cos(a)*(t?R:r),(1-t)*d+t*e+Math.sin(a)*(t?R:r),y+h*t);
    for(let i=0;i<n;i++){
      const a=tau*i/n,f=a+tau/n;
      b.quad(at(a,0),at(f,0),at(f,1),at(a,1),[Math.cos((a+f)/2),.1,-Math.sin((a+f)/2)],uv,lin(c));
    }
  };
  // A round cover with a recessed grid interrupts the ground cover
  // in the lower-right corner of the photograph.
  const lid=(u,d)=>p(1.21+u,2.84+d,.108);
  for(let i=0;i<40;i++){
    const at=(j,r)=>lid(r*Math.cos(j*tau/40),r*Math.sin(j*tau/40));
    bed.quad(at(i,.379),at(i+1,.379),at(i+1,.344),at(i,.344),up,uv,lin('#b3987a'));
    iron.quad(at(i,.344),at(i+1,.344),at(i+1,.33),at(i,.33),up,uv,lin('#534237'));
    iron.quad(at(i,.33),at(i+1,.33),lid(0,0),lid(0,0),up,uv,lin('#927665'));
  }
  for(let i=-8;i<=8;i++)for(const axis of [true,false]){
    const a=i*.038,r=Math.sqrt(.321**2-a*a);
    const at=(u,d)=>p(1.21+(axis?u:d),2.84+(axis?d:u),.111);
    iron.quad(at(a,-r),at(a,r),at(a+.005,r),at(a+.005,-r),up,uv,lin('#786154'));
  }
  const dark='#353834';
  for(const [u,d] of [[.91,6.37],[.46,9.54],[.58,15.48],[-3.57,20.9],[-.08,25.18]]){
    post(u,d,-.01,.49,.052,.046,dark);
    post(u,d,.48,.15,.059,.059,'#655f51',lens);
    for(let i=0;i<6;i++)post(u,d,.48+.026*i,.02,.065,.065,dark);
    post(u,d,.63,.036,.068,.04,dark);post(u,d,.666,.009,.04,0,dark);
    sources.push(p(u,d,.55));
  }
  walls.push([...point(-2.5,6.91),...point(-2.5,7.47)]);
  walls.push([...point(1.42,6.02),...point(1.58,6.02)]);
  // Square cream tiles on the low wall at the left return.
  const cream='#dfc9ae';
  pier(-3.8,12.9,-.04,.94,.42,1.13,'#998a72');
  for(let i=0;i<7;i++)for(let j=0;j<8;j++)
    pier(-4.204+i*.135,12.681,j*.134,.131,.024,.13,cream);
  for(let i=0;i<17;i++){
    const d=13+i*.75;
    pier(-3.69,d,-.08,.32,.746,1.05,i%2?'#d7c5a7':'#d1bda4');
    pier(-3.69,d,.97,.37,.744,.074,'#cbbda7');
  }
  walls.push([...point(-3.69,12.68),...point(-3.69,25)]);
  pier(-3.166,12.69,.046,.394,.073,1.42,'#f0ecde');
  for(let i=0;i<3;i++){
    const h=.36+i*.255;
    for(let j=0;j<16;j++){
      const q=(r,a)=>p(-3.166+r*Math.cos(a*tau/16),12.65,h+r*Math.sin(a*tau/16));
      iron.quad(q(.073,j),q(.053,j),q(.053,j+1),q(.073,j+1),[0,0,1],uv,lin('#3f6a84'));
    }
  }
  pier(-3.166,12.646,1.011,.22,.008,.043,'#53778a',iron);
  // The small board in the foreground is almost edge-on.
  for(const d of [6.91,7.47])pier(-2.5,d,0,.031,.026,1.64,'#aaa695',iron);
  pier(-2.5,7.19,.48,.032,.56,1.14,'#485447',iron);
  for(const y of [.475,.942,1.619])pier(-2.5,7.19,y,.049,.574,.024,'#b1aea1',iron);
  post(-3.89,14.56,-.05,1.96,.047,.032,'#474039');
  for(let i=-2;i<=2;i++){
    const u=-3.89+.182*i,d=14.56+.22*(i%2),h=i===0?2.09:1.89;
    post(-3.89,14.56,1.55,h-1.55,.018,.014,dark,iron,u,d);
    for(let j=0;j<8;j++){
      const a=(j-4)*Math.PI/8,b=a+Math.PI/8;
      post(u,d,h+.108*Math.sin(a),.108*(Math.sin(b)-Math.sin(a)),
        .104*Math.cos(a),.104*Math.cos(b),i%2?'#f7e6c0':'#e7e6d5',lens);
    }
    if(!i)sources.push(p(u,d,h));
  }
  // Shaded terrace beyond the pots, obscured by the garden trees.
  for(let i=0;i<19;i++){
    const d=6.1+i*.61;
    pier(3.52,d,-.02,.31,.61,1.07,'#685e4c');
    pier(3.54,d,1.05,.46,.605,.067,'#938374');
    pier(3.63,d,1.116,.061,.035,1.08,dark,iron);
    pier(3.63,d,2.178,.069,.61,.043,dark,iron);
    pier(3.98,d,1.11,.25,.61,1.22,'#45453d');
    pier(3.78,d,2.33,.68,.61,1.31,'#938a79');
  }
  walls.push([...point(3.51,5.8),...point(3.51,17.46)]);
  // Forked label tree in front of two glazed planters.
  for(const [u,d,c] of [[2.04,6.64,'#465244'],[2.85,7.91,'#68412c']]){
    post(u,d,.09,.45,.119,.22,c,bed);
    post(u,d,.54,.044,.24,.24,c,bed);
    post(u,d,.57,.01,.227,0,'#473728',bed);
  }
  // The label attaches to the fork in qianse-boughs.js.
  pier(1.42,5.97,1.214,.091,.024,.107,'#69c792',leaves);
  pier(1.42,5.954,1.294,.058,.01,.008,'#d8e4b3',bed);
  post(1.42,5.96,1.315,.089,.005,.005,'#484338',iron,1.44,6.026);
  // Bedding pots behind the small tree. Long leaves droop over the rim.
  for(const [x,d] of [[2.04,6.64],[2.85,7.91]])for(let i=0;i<43;i++){
    const a=i*2.41,c=Math.cos(a),s=Math.sin(a),l=.17+.24*rand();
    const q=(t,b)=>p(x+c*l*t-b*s,d+s*l*t+b*c,.545+l*t*(1.88-1.69*t));
    const tone=lin(['#738e46','#495d2d','#6c824b'][i%3]);
    leaves.quad(q(0,0),q(.36,-.024),q(.64,0),q(.36,.024),up,uv,tone);
    leaves.quad(q(.41,0),q(.62,-.023),q(1,0),q(.62,.023),up,uv,tone);
  }
  // Two slopes of lawn and clumps of arching variegated strap leaves.
  function tuft(u,d,h,bright){
    const tone=rand(),spread=.56+.59*rand(),curl=rand();
    for(let i=0;i<14;i++){
      const a=i*2.39+rand()*.49,c=Math.cos(a),s=Math.sin(a),l=h*(.56+rand()*.65),w=bright?.043:.008;
      const roll=.77+rand()*.48,reach=bright?.26+.69*i/14:1.03;
      const q=(t,k)=>{
        const r=t*l*reach*spread,v=w*k*Math.sin(t*2.99+.108);
        const rise=bright?t*(1.23-(.35+.75*i/14)*t):t*(2.17-(1.72+curl*.36)*t);
        return p(u+r*c-v*s,d+r*s+v*c,.018+l*rise*roll);
      };
      const color=lin((bright?['#91a82e','#426623','#678928']:
        tone>.42?['#6f8869','#a1ae88','#688262']:['#536442','#7d9561','#495f38'])[i%3]);
      const steps=bright?6:3;
      for(let j=0;j<steps;j++){
        const a=j/steps,b=a+1/steps,normal=[-.62*c,.78,.62*s];
        leaves.quad(q(a,1),q(a,-1),q(b,-1),q(b,1),normal,uv,color,undefined,[a+.12,a+.19,b+.2,b+.15]);
        // The long bright blades in the portrait have a cream outer rim.
        if(bright){
          const rim=lin('#d0cf68');
          for(const k of [-1,1])leaves.quad(q(a,k),q(a,k*1.12),q(b,k*1.12),q(b,k),normal,uv,rim,
            undefined,[a+.16,a+.24,b+.26,b+.24]);
        }
      }
    }
  }
  for(const sign of [-1,1])for(let j=0;j<70;j++){
    const d=1.91+j*.165;
    if(sign>0?d>6.32&&d<9.11:d>9.62&&d<12.09)continue;
    for(let i=0;i<(d<6.5?7:5);i++){
      const a=d+.11*rand(),u=side(a,sign)+sign*((sign>0?.454:.18)+i*(d<6.5?.175:.215)+rand()*.132);
      if(Math.hypot(u-1.21,a-2.84)<.446)continue;
      tuft(u,a,.124+rand()*.157,false);
    }
  }
  for(const [u,d,h] of [[1.5,3.56,1.04],[1.22,6,.85],[.59,9.15,.89],[.86,11.85,1.04],[.79,15.69,.9]])
    tuft(u,d,h,true);
}

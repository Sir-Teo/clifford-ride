// South end of the internal drive. No gate leaf crosses the lane.
// The cabinet and pickets are distinct from the taller louvred roof.
import {easternRail} from './kangyi-screens.js';
import {southernRail} from './kangyi-southern.js';
import {hupanEnv} from './hupan-kit.js';
import {gateRing,gateRoof,west,east,north,south,entry} from './kangyi-first-plan.js';

const cream='#edeade',stone='#d3cfc1',dark='#383a38';
function stack({quad,block},s,door,offset,end){
  const w=door?1.31:1.066;
  const strip=(u,y,d,a,h,c,D=d)=>quad('metal',[[u,y,d],[u+a,y,d],[u+a,y+h,D],[u,y+h,D]],c);
  if(door){
    block(s,-.45,.042,w+.342,8.67,.11,'#dad7cb');
    for(const q of [-1,1])block(s+q*(w/2+.133),-.44,.101,.145,8.73,.145,cream);
    block(s,8.05,.116,w+.632,.184,.26,cream);
    block(s,offset,.033,w+.14,2.708,.193,dark);
    for(const q of [-1,1]){
      const x=s+q*.32;
      strip(x-.307,offset+.064,.14,.614,2.572,'#716d60');
      for(let i=0;i<18;i++)strip(x-.282,offset+.106+i*.138,.173,.564,.099,'#999686',.153);
      block(x,offset+1.39,.184,.323,.252,.02,'#e5e0cd');
      block(x,offset+1.525,.198,.252,.035,.02,'#86533d');
      block(s+q*.09,offset+.88,.195,.042,.264,.083,stone,'metal');
    }
    block(s,offset+2.64,.147,w+.214,.123,.337,stone);
  }
  for(let i=0;i<4;i++){
    if(door&&!i)continue;
    const y=.476+2.062*i,u=s-w/2;
    strip(u-.038,y-.051,.125,w+.076,1.073,'#afa998');
    strip(u,y,.137,w,.986,'#302f29');
    for(let j=0;j<15;j++)strip(u+.03,y+j*.064,.182,w-.06,.048,j%2?'#716f66':'#89857a',.148);
    block(s,y-.075,.174,w+.144,.087,.294,stone);
    if(!i||door&&i===1)continue;
    // Shallow iron guard baskets under the upper grilles.
    for(const h of [y-.047,y+.202])block(s,h,.341,w+.128,.03,.034,dark,'metal');
    for(let j=0;j<=8;j++)strip(u-.052+(w+.082)*j/8,y-.036,.352,.022,.277,dark);
    for(const q of [-1,1])block(s+q*(w/2+.052),y+.2,.251,.03,.034,.216,dark,'metal');
  }
  if(!end)return;
  for(const q of [-1,1])block(s+q*(w/2+.248),2.62,.029,.079,5.34,.077,'#deddd4');
}

function building(W,t){
  const {box,ground}=W,x=(west+east)/2,z=(north+south)/2,y=t.top-8.92;
  const layer=(a,b,d,c,m='plain')=>box(m,x,y+a,z,east-west+2*d,b-a,south-north+2*d,c);
  layer(-.62,.312,.048,stone);
  layer(.307,8.247,0,'#e8e7de');
  layer(8.247,8.372,.104,stone);
  layer(8.372,8.524,.166,cream);
  layer(8.524,8.62,.207,'#b9ae9b');
  layer(8.62,8.678,-.348,'#796e62','pave');
  const faces=[
    [x,south,0,1,[-.314,2.773]],
    [west,z,-1,0,[-3.78,-.048,2.993,4.697]],
    [x,north,0,-1,[entry*-1+x,-2.681]],
    [east,z,1,0,[-4.563,-1.605,1.508,4.552]]
  ];
  for(const [X,Z,fx,fz,slots] of faces){
    const env=hupanEnv(W,{x:X,z:Z,fx,fz,base:y});
    const w=(fx?south-north:east-west)/2;
    // Cap the low parapet rather than covering the flat inner deck.
    env.quad('tile',[[-w-.219,8.617,.219],[w+.219,8.617,.219],
      [w-.34,8.92,-.34],[-w+.34,8.92,-.34]],'#bc8566',[[0,0],[w,0],[w,1], [0,1]]);
    env.block(0,8.651,-.367,2*w-.661,.269,.093,'#95684e');
    for(const q of [-1,1]){
      env.block(q*(w-.265),-.43,.03,.463,8.651,.101,'#deddd4');
      env.block(q*(w-.265),7.627,.073,.378,.591,.11,cream);
      env.block(q*(w-.265),7.809,.112,.232,.22,.071,stone);
    }
    slots.forEach((s,i)=>{
      const base=ground(X+fz*s,Z-fx*s)+.068-y;
      stack(env,s,fz!==0&&!i,base,fx===0);
    });
  }
  W.tops.push(t);
  for(const [i,p] of gateRing.entries())W.walls.push([...p,...gateRing[(i+1)%4]]);
  // Only a landing behind the rail. Access is from 康怡一街.
  const pad=(u,a,b)=>{
    const q=W.buf('pave',u,a),point=(x,z)=>[x,ground(x,z)+.066,z];
    for(let z=a;z<b;z+=.64){
      const Z=Math.min(z+.64,b);
      q.quad(point(u-1.17,Z),point(u+1.17,Z),point(u+1.17,z),point(u-1.17,z),
        [0,1,0],[[0,0],[1,0],[1,.42],[0,.42]],[.811,.783,.733]);
    }
  };
  pad(entry,814.12,north+.06);
  pad(x-.314,south-.06,south+1.353);
}

function ironwork({box,ground,walls}){
  // The rail follows the grade around the corner. Quoin piers stand
  // either side of the travelled path. No invented gate across 498.
  const post=(x,z,h)=>{
    const y=ground(x,z)+h;
    box('plain',x,y-.953,z,.378,1.305,.38,stone);
    box('plain',x,y+.303,z,.295,1.304,.298,cream);
    box('plain',x,y+1.607,z,.389,.092,.389,stone);
    box('plain',x,y+1.699,z,.44,.084,.44,cream);
    box('metal',x,y+1.783,z,.366,.052,.366,dark);
  };
  post(-454.92,831.07,0);
  walls.push([-454.92,830.89,-454.92,831.25]);
  const piers=[[-448.62,819.02,0],[-448.62,823.04,.047],[-448.62,827.06,.12],
    [-448.62,831.07,.167],[-448.62,835.08,.388],[-443.69,835.08,.543],
    [-438.54,835.08,.647],[-433.39,835.08,.68]];
  for(const [i,[x,z,h]] of piers.entries()){
    post(x,z,h);
    if(!i)continue;
    const [a,b,H]=piers[i-1],Y=ground(a,b)+H,y=ground(x,z)+h;
    const l=Math.hypot(x-a,z-b),dx=(x-a)/l,dz=(z-b)/l,slope=(y-Y)/l;
    const angle=-Math.atan2(dz,dx),tilt=Math.atan(slope);
    const bar=(w,t,d,k,c,m='plain')=>box(m,(a+x)/2,(Y+y)/2+k,(b+z)/2,
      (l-w)*Math.hypot(1,slope),t,d,c,angle,0,tilt);
    bar(.3,.992,.228,-.94,'#dfddcf');
    bar(.292,.061,.29,.052,stone);
    for(const t of [.17,1.423])bar(.25,.037,.045,t,dark,'metal');
    const n=Math.ceil((l-.32)/.161);
    for(let j=0;j<n;j++){
      const r=.16+(l-.32)*(j+.5)/n;
      box('metal',a+dx*r,Y+r*slope+.108,b+dz*r,.021,1.427,.021,dark);
      if(j%4===2)box('metal',a+dx*r,Y+r*slope+.799,b+dz*r,.068,.059,.068,dark);
    }
    walls.push([a,b,x,z]);
    if(i>=3)for(let j=0;j<4;j++){
      const u=a+(x-a)*(j+.5)/4-dz*.517,v=b+(z-b)*(j+.5)/4+dx*.507;
      box('hedge',u,ground(u,v)-.108,v,l/4+.02,.81,.573,'#4d693f',angle);
    }
  }
}

function cabinet(W){
  const {box,cyl,ground,walls}=W;
  const x=-457.21,z=835.11,g=ground(x,z);
  box('plain',x,g-.32,z,2.16,.54,1.877,'#aba899');
  box('metal',x,g+.22,z,2.073,2.5,1.793,'#deded8');
  box('metal',x,g+2.71,z,2.18,.095,1.887,'#abaea9');
  box('plain',x,g+2.8,z,2.24,.069,1.939,cream);
  // The southern face has an offset joint under the ventilation strip.
  // Keep the blades open at the bottom, against the solid backing.
  const {quad}=hupanEnv(W,{x,z,base:g,fx:0,fz:1});
  for(let k=0;k<5;k++){
    const y=2.396+.055*k;
    quad('metal',[[-.96,y,.918],[.96,y,.918],[.96,y+.024,.899],[-.96,y+.024,.899]],'#868d8b');
  }
  quad('metal',[[.33,.22,.901],[.35,.22,.901],[.35,2.374,.901],[.33,2.374,.901]],'#959b97');
  // Thin rods visible above the lid. The roof attachment points are estimates.
  for(const s of [-1,1])box('metal',x+s*.864,g+2.866,z+s*.732,.029,2.18,.029,'#848985');
  for(const t of [-.42,.42]){
    box('metal',x+1.041,g+.304,z+t,.051,2.334,.791,'#c4c4bb');
    box('metal',x+1.073,g+.329,z+t,.031,2.274,.743,'#e8e7e0');
    box('metal',x+1.099,g+1.17,z+t*.277,.051,.251,.041,dark);
  }
  const green='#254f49';
  const pickets=[[-459.94,837.04],[-454.979,837.04],[-454.979,832.88],[-459.94,832.88]];
  for(let k=1;k<pickets.length;k++){
    const [a,b]=pickets[k-1],[X,Z]=pickets[k],l=Math.hypot(X-a,Z-b),n=Math.round(l/.172);
    walls.push([a,b,X,Z]);
    const t=(ground(X,Z)-ground(a,b))/l;
    const ang=-Math.atan2(Z-b,X-a);
    for(const h of [.17,.813])box('metal',(X+a)/2,ground(a,b)+l*t/2+h,
      (Z+b)/2,l*Math.hypot(1,t),.07,.065,green,ang,0,Math.atan(t));
    for(let j=+(k>1);j<=n;j++){
      const u=a+(X-a)*j/n,v=b+(Z-b)*j/n;
      box('metal',u,ground(u,v)-.065,v,.076,1.155,.076,green);
    }
  }
  // Short yellow posts stay inside the enclosure side of the kerb.
  for(const v of [834.05,835.49,836.94]){
    const u=-454.648,y=ground(u,v);
    cyl('metal',u,y-.065,v,.053,.836,'#cb8b32',8);
    cyl('white',u,y+.681,v,.055,.057,'#f8d9a9',8);
  }
}

export function kangyiFirst(W){
  if(!W.D.kangyiFirst)return;
  building(W,gateRoof(W.ground));
  ironwork(W);
  southernRail(W);
  easternRail(W);
  cabinet(W);
}

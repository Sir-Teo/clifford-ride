// The short walk from Second Street to the northeast corner of the
// roundabout, and the two entrances of First Street. See docs/luyi-first-stop.md.
import {courtSigns,courtPoles} from './cuiyi-signs.js';
import {meadowsSign} from './sixteen-sign.js';

const southName=[-69.6,82.2];
export function firstPlate(r){
  if(r.i===4&&r.n==='绿怡南路'&&r.p[0]?.join()==='-91.6,89')return southName;
  if(r.i===585&&r.n==='绿怡一街'&&r.p[2]?.join()==='-93.8,56.7'&&
    r.p.at(-1)?.join()==='106.1,48.5')return courtPoles(r)[0];
}
const steel='#bac0c0',frame='#838e91';
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// The flared concrete landing carries all three striped posts.
const apron=z=>smooth((z-29.54)/1.76)*(1-smooth((z-32.44)/4.22));
const centre=z=>-113.5+2.77*smooth((z-22.5)/5.1)-1.89*smooth((z-32)/4.8)-1.28*apron(z);
const width=z=>1.337+2.89*apron(z);
// Follow the taper on Second Street's parking apron, where the 5 m
// drive between Second and Third ends just across the lane.
const start=x=>18.9-(x+120)*4.2/11+Math.min(6.47,2.34+(x+116)*1.12);
const lip=z=>.121+.02*smooth((z-34)/2.5);

// Frame along the straight part of the entrance bend.
const length=Math.hypot(10.2,5.3),u=10.2/length,v=-5.3/length;
const at=(a,b)=>[-93.8+a*u-b*v,56.7+a*v+b*u];
const along=(x,z)=>(x+93.8)*u+(z-56.7)*v;
const across=(x,z)=>(z-56.7)*u-(x+93.8)*v;
export function firstStopCut(x,z,i){
  if(i===119)return z>32.4&&z<40&&Math.abs(x+112.62)<2.52;
  return i===585&&x< -80&&x> -98&&along(x,z)>.5&&along(x,z)<11.55;
}
export function firstStopLift(x,z){
  if(z>=20&&z<=39&&Math.abs(x-centre(z))<=width(z)&&z>=start(x))return lip(z);
  if(x> -98&&x< -80&&z>46&&z<63){
    const a=along(x,z),b=Math.abs(across(x,z));
    if(a>=1.1&&a<=10.7&&b>=2.29&&b<=5.23)return .13;
  }
  return 0;
}

// The black car noses up to the roundabout. A red hatchback stands
// across the mouth. Extend the concrete under both sets of wheels.
function turnout({buf,ground,lin}){
  const B=buf('lane',-89,54),stone=lin('#bcbcb9');
  for(const side of [-1,1]){
    const point=(a,b)=>{
      const [x,z]=at(a,b*side);
      const y=ground(x,z)+(b<2.3?.124:.13);
      const k=B.v(x,y,z,0,1,0,x*.21,z*.21,...stone);
      if(a>1.1&&b>2.3){
        if(side<0)B.tri(k-3,k-1,k,k-3,k,k-2);
        else B.tri(k-3,k,k-1,k-3,k-2,k);
      }
    };
    for(let i=0;i<=16;i++){
      point(1.1+.6*i,2.25);
      point(1.1+.6*i,5.23);
    }
  }
  return [
    {x:-90.62,z:50.43,k:4,s:-1.093,parkModel:0,c:[.017,.021,.039]},
    {x:-86.48,z:57.45,k:4,s:-1.161,parkModel:4,c:[.353,.018,.028]}
  ];
}

function walk({buf,ground,lin}){
  // The tiled walk under the canopy gives way to smooth concrete.
  for(const walk of [true,false]){
    const B=buf(walk?'pave':'lane',-111,29),slab=lin(walk?'#b2c0ca':'#bcbdbd');
    const n=walk?20:36;
    for(let i=0;i<=n;i++)for(let j=0;j<=8;j++){
      const side=(j-4)/4;
      const z=walk?(i?22.5+(i-1)*7.04/19:start(-113.5+side*width(21))-.11):29.54+i*9.46/n;
      const x=centre(z)+side*width(z);
      const k=B.v(x,ground(x,z)+lip(z),z,0,1,0,x*.27,z*.27,...slab);
      if(j&&i)B.tri(k-10,k-1,k,k-10,k,k-9);
    }
  }
}

function canopy(W){
  const {ground,box,cyl,solid,buf,lin}=W,x=-110.73,z=28.44,y=ground(x,z)+lip(z);
  for(const dir of [-1,1]){
    const X=x+1.698*dir;
    for(const side of [-1,1]){
      const Z=z+side*.638;
      const base=ground(X,Z)-.018;
      cyl('metal',X,base,Z,.043,y+2.697-base,steel,8);
      cyl('metal',X,base,Z,.079,.145,frame,8);
      solid(X,Z,.134,.134);
    }
    box('metal',X,y+1.123,z,.049,.037,1.315,steel);
    box('metal',x,y+2.539,z+dir*.712,3.92,.108,.131,steel);
  }
  const mesh=buf('metal',x,z),top=lin('#4c7971'),bottom=lin('#32504a'),silver=lin(steel);
  const roof=(a,d,h)=>[x+a,y+2.63+.286*(1-d*d/.58)+h,z+d];
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(let j=0;j<12;j++){
    const a=-.76+j*1.52/12,b=a+1.52/12,s=.286*(a+b)/.58,m=Math.hypot(1,s);
    mesh.quad(roof(-1.94,a,0),roof(-1.94,b,0),roof(1.94,b,0),roof(1.94,a,0),[0,1/m,s/m],uv,top);
    mesh.quad(roof(-1.94,b,-.04),roof(-1.94,a,-.04),roof(1.94,a,-.04),roof(1.94,b,-.04),[0,-1/m,-s/m],uv,bottom);
    for(const d of [-1.94,-1.698,0,1.698,1.94]){
      mesh.quad(roof(d-.026,a,.008),roof(d-.026,b,.008),roof(d+.026,b,.008),roof(d+.026,a,.008),[0,1/m,s/m],uv,silver);
      if(Math.abs(d)===1.94){
        const [u,v]=d<0?[a,b]:[b,a];
        mesh.quad(roof(d,u,-.067),roof(d,v,-.067),roof(d,v,.02),roof(d,u,.02),[Math.sign(d),0,0],uv,silver);
      }
    }
  }

  // Pink and green border behind the notice case.
  for(let i=0;i<10;i++){
    const X=-108+i*.61,Z=25.41-.69*Math.sin(.36*i),Y=ground(X,Z);
    box('hedge',X,Y-.08,Z,.708,.66,.98,i%2?'#66843e':'#768f40',.247*Math.cos(.36*i));
    if(i<7)box('hedge',X,Y+.503,Z-.18,.635,.23,.48,i%2?'#b83459':'#b75075',.17);
  }
  // The case faces the roundabout. Both views show a green sheet
  // below a strip of pale papers and a purple-topped sheet at right.
  const X=x+2.72,Y=ground(X,z);
  // The front view shows a projecting head and sill. Both feet end
  // inside the sill, so the tubes need neither caps nor hidden lengths.
  for(const side of [-1,1]){
    const start=mesh.nv;
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,u=Math.sin(a),v=Math.cos(a);
      const j=start+2*i,k=start+(2*i+2)%16;
      for(const h of [-.118,.861])
        mesh.v(X+.692*side+.036*u,Y+h,z+.036*v,u,0,v,0,0,...silver);
      mesh.tri(j,k,j+1,j+1,k,k+1);
    }
  }
  box('metal',X,Y+.84,z,1.47,1.155,.103,'#d4d3c6');
  box('metal',X,Y+.828,z,1.51,.077,.139,steel);
  box('metal',X,Y+1.952,z,1.535,.058,.166,steel);

  function card(a,b,w,h,c,d=.061){
    const point=(u,v)=>[X+a+u,Y+b+v,z+d];
    mesh.quad(point(0,0),point(w,0),point(w,h),point(0,h),[0,0,1],uv,lin(c));
  }
  card(-.66,.915,1.32,1.026,'#887566',.054);
  card(-.63,1.3,.18,.62,'#cccbd2');
  card(-.445,1.618,.324,.302,'#dcdbe0');
  card(-.116,1.618,.302,.302,'#dad7d4');
  card(-.206,1.122,.338,.488,'#bfd697');
  card(.201,1.311,.407,.609,'#d0bfd1');
  card(.201,1.755,.407,.165,'#895d83',.067);
  for(let j=0;j<4;j++){
    card(-.165,1.502-.079*j,j===2?.17:.249,j===1?.052:.021,'#678465',.067);
    card(.235,1.667-.089*j,.326,.026,'#988392',.067);
  }
  solid(X,z,1.47,.114);
  // Two yellow bands above a flared foot. Only the black tip needs
  // a closed top. Match the eight sides of its cylinder at each joint.
  const gold=lin('#d5a82e'),black=lin('#30302d');
  for(const x of [-115.16,-112.29,-109.24]){
    const z=31.83,y=ground(x,z)+lip(z);
    box('metal',x,y-.091,z,.375,.196,.375,'#46443d',.21);
    const ring=(i,h,r=.058)=>[x+r*Math.sin(i*Math.PI/4),y+h,z+r*Math.cos(i*Math.PI/4)];
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4,n=[Math.sin(a),0,Math.cos(a)];
      mesh.quad(ring(i,.105,.102),ring(i+1,.105,.102),ring(i+1,.188),ring(i,.188),
        [n[0]*.9,.44,n[2]*.9],uv,silver);
      for(const [l,h,c] of [[.188,.394,gold],[.394,.55,black],[.55,.732,gold]])
        mesh.quad(ring(i,l),ring(i+1,l),ring(i+1,h),ring(i,h),n,uv,c);
    }
    cyl('metal',x,y+.732,z,.058,.159,'#30302d',8);
    solid(x,z,.369,.369);
  }
}

export function firstStop(W){
  if(!firstPlate(W.roads[585])||!firstPlate(W.roads[4]))return [];
  courtSigns(W,{i:585});
  meadowsSign(W,southName,-.49,'绿怡南路');
  walk(W);
  canopy(W);
  return turnout(W);
}

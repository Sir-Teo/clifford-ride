// The eight long and eight short split points of the 五街 roundel.
// Clockwise angles in the x,z plane, measured from east.
import {circle,outer} from './shan-star-plan.js';
const tau=2*Math.PI,rim='#d7cdc1',leaf='#53634b',post='#f0ede2';

export function starShade(plants){
  for(const [x,z,s] of [
    [-1324.55,121.8,1.38],[-1324.3,114.5,1.21],[-1320.6,132.75,1.22],
    [-1314.3,132.84,1.31],[-1313,140,.91],[-1322.1,143.83,.85],
    [-1301.02,131.63,1.1],[-1299.1,135.27,1.29],[-1297.34,130.81,.87],
    [-1319.15,111.08,.92]
  ])plants.push({x,z,s,k:0});
  // The five shrubs along the east rim sit behind the pale chain.
  const offset=[14.31,17.74,17.48,17.69,17.81];
  for(const [i,a] of [7,28,33,38,44,95,104,111,114,119,142,199,224,237,241].entries()){
    const t=a*tau/360,r=offset[i]??11.66;
    plants.push({x:circle[0]+r*Math.cos(t),z:circle[1]+r*Math.sin(t),k:2,
      s:.75+.13*Math.sin(a),c:a%4?[.96,1.08,.83]:[1.52,.8,.6]});
  }
}

// Add the low border after choosing the existing apartment gardens.
// The shared canopy exclusion would otherwise displace three established
// plants by the north-facing walls and change the rest of this row.
export function starBorder(){
  const plants=[];
  // Low palm and the row of clipped shrubs north of the conifer.
  plants.push({x:-1295.53,z:119.13,s:.54,k:1,stretch:.97,azimuth:1.14,c:[.89,1.06,.85]});
  for(let i=0;i<16;i++){
    const a=.52+i*.109;
    plants.push({x:-1294.12-5.31*Math.sin(a),z:122.42-5.12*Math.cos(a),k:2,
      s:.68+.07*Math.sin(2.41*i),stretch:.97,azimuth:2.22*i,c:[.77,1.26,.71]});
  }
  return plants;
}

export function makeStar(k){
  const {at,quad,bar,walls}=k,[x,z]=circle;
  const point=(r,t,h=.19)=>at(x+r*Math.cos(t),z+r*Math.sin(t),h);
  // The two colours meet at a spine that alternately crosses and stops
  // short of the fine circular line. Intersect the sides of each point
  // with the subdivided radial lines so that the sides stay straight.
  const n=128,tip=i=>i%16===0?9.5:7.95,valley=4.68;
  const ray=i=>{
    const d=i%8,l=i-d+(d>4?8:0),a=Math.abs(i-l)*tau/n;
    const v=tip(l),b=tau/32;
    return valley*v*Math.sin(b)/(valley*Math.sin(b-a)+v*Math.sin(a));
  };
  // Split the inlays into the paving itself. A separate ring just
  // above the broad wedges disappears into them near the uphill path.
  const radii=[2.16,2.43,3.83,4.05,4.58,4.64,8.53,8.596,9.58,9.71,10.33,outer];
  const palette=['#766455','#e5d5be','#8a6c56','#ddd0c1','#876f5d',null,
    '#876f5d',null,'#a28a78','#dfcbb5','#b39882'];
  for(let j=0;j<n;j++){
    const a=j*tau/n,b=(j+1)*tau/n,l=ray(j),r=ray(j+1);
    const cuts=[0,1];
    for(const v of [8.53,8.596])if((l-v)*(r-v)<0)cuts.push((v-l)/(r-l));
    cuts.sort((u,v)=>u-v);
    for(let k=1;k<cuts.length;k++){
      const u=cuts[k-1],v=cuts[k],A=a+(b-a)*u,B=a+(b-a)*v;
      function band(lo,hi,Lo,Hi,col){
        if(Math.max(hi-lo,Hi-Lo)<1e-6)return;
        const p=[point(lo,A),point(Lo,B),point(Hi,B),point(hi,A)];
        // Compute the normal at the wider end of a triangular piece.
        if(hi-lo<1e-6)p.push(p.shift());
        quad('pave',p,col);
      }
      for(let i=0;i<palette.length;i++){
        const lo=radii[i],hi=radii[i+1];
        if(palette[i])band(lo,hi,lo,hi,palette[i]);
        else{
          const split=t=>Math.min(hi,Math.max(lo,l+(r-l)*t));
          band(lo,split(u),lo,split(v),j%8<4?'#787b81':'#b4ac99');
          band(split(u),hi,split(v),hi,j%8<4?'#d9c6b3':'#e8d7c6');
        }
      }
    }
    const p=point(outer,a),q=point(outer,b);
    quad('white',[p,q,point(outer,b,-.13),point(outer,a,-.13)],'#95816f',[Math.cos(a),0,Math.sin(a)]);
    if(j%2)continue;
    const e=a+2*tau/n,A=point(2.16,a,.34),B=point(2.16,e,.34);
    // The low rim is faced in narrow, upright stones. The fine joint
    // stays darker than the overhanging edge in both rendering modes.
    bar(A,B,.233,.28,'#766656');
    for(const [l,r] of [[a,b],[b,e]]){
      const begin=l+.0019,end=r-.0019;
      const at=(t,h)=>point(2.289,t,h);
      const n=[Math.cos((l+r)/2),0,Math.sin((l+r)/2)];
      quad('white',[at(begin,.188),at(begin,.461),at(end,.461),at(end,.188)],
        (l===a?j:j+1)%3?'#c1b29e':'#b5a792',n);
    }
    bar(point(2.16,a,.48),point(2.16,e,.48),.275,.049,j%6?'#cfbfa9':'#c2b09e');
    if(j%8===0){
      const C=point(2.16,a+tau/16);
      walls.push([A[0],A[2],C[0],C[2]]);
    }
  }
  gardenEdge(k);
  slide(k);
}

function gardenEdge({box,bar,ground,walls}){
  // Leave the diagonal doorway to the southwest, and the narrow north
  // walk, open. The short seats face the paving beside the green bank.
  for(const [x,z,a] of [[-1323.99,118.04,-77],[-1323.65,124.45,71],[-1311.9,132.3,5]]){
    const r=a*tau/360,dx=Math.cos(r),dz=Math.sin(r);
    const y=ground(x,z)+.24;
    for(const d of [-.89,.89]){
      box('plain',x+d*dx,y-.72,z+d*dz,.29,.75,.45,'#948779',-r);
      box('plain',x+d*dx,y+.03,z+d*dz,.32,.058,.48,'#736a5b',-r);
    }
    box('pave',x,y+.088,z,2.85,.135,.56,rim,-r);
    box('plain',x,y+.217,z,2.87,.034,.57,'#e9dfcf',-r);
    walls.push([x-1.44*dx,z-1.44*dz,x+1.44*dx,z+1.44*dz]);
  }

  // The chain mesh is represented by fine diagonal strips between the
  // pale piers. Follow the drop in the grassy bank beside the playground.
  const p=t=>[-1326.9-t*.299,111.05+t];
  for(let i=0;i<6;i++){
    const [x,z]=p(i*3.82),[u,v]=p((i+1)*3.82),y=ground(x,z);
    box('plain',x,y-.82,z,.416,3.66,.416,post,.29);
    box('plain',x,y+2.84,z,.55,.115,.55,rim,.29);
    if(i===5)break;
    const end=ground(u,v);
    const line=(t,h)=>[x+(u-x)*t,y+(end-y)*t+h,z+(v-z)*t];
    for(const h of [-.19,.6])bar(line(0,h),line(1,h),.29,.93,post);
    bar(line(0,1.062),line(1,1.062),.32,.085,rim);
    for(const h of [1.14,2.71])bar(line(0,h),line(1,h),.048,.044,leaf,'metal');
    for(let n=-5;n<=14;n++){
      const s=Math.max(0,n/15),e=Math.min(1,(n+6)/15);
      const a=(s*15-n)/6,b=(e*15-n)/6;
      for(const k of [-1,1]){
        const H=t=>1.925+k*1.56*(t-.5);
        bar(line(s,H(a)),line(e,H(b)),.014,.014,leaf,'metal');
      }
    }
    walls.push([x,z,u,v]);
  }
}

// A small blue slide under the trees in the 2024 preview. The supports,
// canopy shape and colours in shadow are inferred. The chute descends
// with the bank so the open end stands just above the planted shoulder.
function slide({box,bar,quad,walls,ground}){
  const x=-1327.58,z=127.75,y=ground(x,z)+1.18;
  const blue='#3878a0',yellow='#e5ab4c',green='#42796e',step='#b88351';
  const p=(u,v,h)=>[x+u,y+h,z+v];
  const part=(u,v,h,w,H,d,c)=>box('metal',...p(u,v,h),w,H,d,c);
  for(const a of [-1,1])for(const b of [-1,1]){
    part(a*.56,b*.56,-2,.082,3.62,.082,green);
    part(a*.56,b*.56,.83,.126,.077,.126,yellow);
  }
  part(0,0,-.13,1.27,.13,1.27,blue);
  for(const [u,v] of [[0,-1],[-1,0]]){
    part(.56*u,.56*v,.77,v?1.08:.07,.068,u?1.08:.07,yellow);
    for(let i=-3;i<=3;i++)part(.56*u+i*v*.139,.56*v+i*u*.139,0,.037,.77,.037,green);
  }
  for(let j=0;j<4;j++){
    const corner=i=>p(.78*[1,1,-1,-1][i%4],.78*[1,-1,-1,1][i%4],1.56);
    const normal=[[1,0],[0,-1],[-1,0],[0,1]][j],A=corner(j),B=corner(j+1),C=p(0,0,2.12);
    quad('white',[A,B,C,C],j%2?'#ca8e49':yellow,[.583*normal[0],.812,.583*normal[1]]);
    bar(A,B,.058,.093,step);
  }
  for(let j=0;j<7;j++)part(0,.66+.219*j,-.19-j*.171,.84,.079,.24,j%2?step:yellow);
  for(const d of [-1,1]){
    part(.43*d,1.94,-1.67,.054,1.31,.054,green);
    bar(p(.43*d,1.94,-.36),p(.43*d,.56,.82),.064,.058,green);
    bar(p(.43*d,1.94,-1.34),p(.43*d,.56,-.16),.078,.128,green);
    bar(p(.56,d*.56,.81),p(.86,d*.4,.32),.065,.065,yellow);
  }
  const toe=ground(x+3.4,z)+.33-y;
  for(let j=0;j<14;j++){
    const point=(t,v,h)=>p(.585+2.89*t,v,h+toe*(t*t*(3-2*t)));
    const a=(v,h)=>point(j/14,v,h),b=(v,h)=>point((j+1)/14,v,h);
    quad('pave',[a(-.34,0),a(.34,0),b(.34,0),b(-.34,0)],'#509cc6');
    for(const d of [-1,1]){
      bar(a(d*.345,.069),b(d*.345,.069),.068,.228,blue);
      bar(a(d*.345,.18),b(d*.345,.18),.076,.052,'#7db4c3');
    }
  }
  part(3.22,0,toe-.66,.17,.66,.49,green);
  walls.push([x-.57,z,x+3.42,z],[x,z-.57,x,z+2.12]);
}

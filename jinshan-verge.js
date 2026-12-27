// 金山大道西, east of the Hongfu exit and northbound carriageway.
// Toe of the cut every ten metres south to north. Starts outside the
// tunnel return on 291, then follows the outer footway on 188.
import {RepeatWrapping} from './lib/three.module.min.js';

const east=[658.3,665,671.9,678.7,685.4,692,698.4,704.5,710,715.3,
  719.9,724.2,727.7,731.2,734.6,738.6,742.6,746.5,750.3,754,757.7,
  760.7,763.4,766.2,768.9,771.6,774.2,777,779.9,782.8,785.7,788.6,
  791.8,795.4,798.9,802.5,806.3,810,813.7];
function toe(z){
  const t=(-z-1200)*.1,i=Math.min(east.length-2,Math.floor(t));
  return east[i]+(east[i+1]-east[i])*(t-i);
}
export function jinshanVergeAt(x,z){
  if(z> -1200||z< -1580||x<651||x>839)return false;
  const offset=x-toe(z);
  return offset> -3.8&&offset<25;
}

// Baidu 09004800122101250853076885A. Pale, uneven mortar around
// dark cobbles, with a second, much larger scale of staining per panel.
function masonry({cv,tx,rng,mats}){
  const [canvas,g]=cv(256,256),r=rng(828);
  g.fillStyle='#b6b0a6';g.fillRect(0,0,256,256);
  for(let i=0;i<8;i++)for(let j=0;j<10;j++){
    const x=(i+.5*(j%2))*32+5*r(),y=25.6*j+4*r(),tone=42+24*r();
    const pts=Array.from({length:9},(_,k)=>{
      const t=(k+r()*.4)*Math.PI*2/9;
      return [Math.cos(t)*(12+6*r()),Math.sin(t)*(10+4*r())];
    });
    for(const dx of [0,x>128?-256:256])for(const dy of [0,y>128?-256:256]){
      g.beginPath();
      for(const [u,v] of pts)g.lineTo(x+u+dx,y+v+dy);
      g.closePath();
      g.fillStyle='hsl(32,7%,'+tone+'%)';g.fill();
      g.strokeStyle='#3d342c89';g.lineWidth=1.8;g.stroke();
    }
  }
  for(let i=0;i<8400;i++){
    g.fillStyle=i%2?'#392e2236':'#f9eee633';
    g.fillRect(256*r(),256*r(),1+4*r(),1+3*r());
  }
  const stone=mats.jinshanStone=mats.plain.clone();
  stone.map=tx(canvas);stone.map.wrapS=stone.map.wrapT=RepeatWrapping;
}

// 09004800122212251053161856P and 09004800122212251053182486P.
// The dark shade cloth is simplified as an opaque barrel vault with
// a lighter mesh across the front arch. Span and pitch are inferred.
function shelters(W,bank,compact){
  const roof=W.lin('#454641'),frame='#828078',cloth=W.lin('#343732');
  const uv=[[0,0],[1,0],[1,1],[0,1]],n=compact?5:9;
  for(let i=0;i<5;i++){
    const z=-1522-i*8;
    const [x,y]=bank(z-4,4);
    const front=W.buf('plain',x,z),mesh=W.buf('rail',x,z);
    const p=(t,h,back=0)=>{
      const point=bank(z-t*8,4.85+back);
      return [point[0],y+h,point[2]+back*.34];
    };
    for(const j of [0,1]){
      const a=p(j,-1.85),b=p(j,2.51);
      W.box('metal',...a,.08,b[1]-a[1],.08,frame);
    }
    front.quad(p(0,-1),p(1,-1),p(1,2.4),p(0,2.4),[-.94,0,-.34],uv,cloth);
    front.quad(p(0,-1),p(0,-1,11),p(0,2.4,11),p(0,2.4),[-.34,0,.94],uv,cloth);
    const arch=t=>2.4+1.57*Math.sin(t*Math.PI);
    for(let j=0;j<n;j++){
      const t=j/n,T=(j+1)/n,h=arch(t),H=arch(T);
      const slope=(h-H)/((T-t)*8.47),m=Math.hypot(slope,1);
      front.quad(p(t,h),p(T,H),p(T,H,11),p(t,h,11),[.34*slope/m,1/m,-.94*slope/m],uv,roof);
      mesh.quad(p(t,2.36),p(T,2.36),p(T,H),p(t,h),[-.94,0,-.34],uv,cloth);
      W.beam('metal',W.V(...p(t,h)),W.V(...p(T,H)),.058,.056,frame);
    }
  }
}

function utility(W){
  // 09004800122101250853137045A. Recess in the bank by the cycle
  // warning and 500 m service sign. Distances and rear depth estimated.
  const x=789.57,z=-1503.8,ry=Math.atan2(1,.289),c=Math.cos(ry),s=Math.sin(ry);
  const y=W.ground(x-2.7,z-.76)+.28;
  function part(mat,u,h,v,w,H,d,col){
    W.box(mat,x+c*u+s*v,y+h,z-s*u+c*v,w,H,d,col,ry);
  }
  part('plain',0,-.85,0,11.8,4.7,5.7,'#dfdfd8');
  W.solid(x,z,11.8,5.7,ry);
  part('plain',-.52,3.05,-3.4,7.6,.22,1.32,'#cfcfc7');
  part('metal',-.52,3,-4,7.6,.07,.1,'#828482');
  for(const u of [-2.74,-.48,1.78]){
    part('metal',u,-.24,-2.89,1.64,2.85,.11,'#424242');
    for(const dir of [-1,1]){
      part('metal',u+dir*.38,-.18,-2.98,.74,2.73,.11,'#8b8f8d');
      part('metal',u+dir*.38,1.89,-3.05,.58,.51,.05,'#414440');
    }
  }
  for(const v of [-1.72,.65]){
    part('metal',-5.94,2.62,v,.15,.51,.58,'#494b49');
    for(let i=0;i<5;i++)part('metal',-6.02,2.67+i*.089,v,.06,.034,.48,'#969890');
  }
  part('plain',4.4,1.9,-3.08,1.11,.77,.5,'#b4b8b6');
  part('metal',4.4,2.03,-3.34,.59,.54,.03,'#353936');
}

export function jinshanVerge(W,route,compact){
  if(!route)return [];
  masonry(W);utility(W);
  const {ground,buf,lin}=W,r=W.rng(91243),plants=[];
  function bank(z,d,h=0){
    const x=toe(z)+d;
    const end=Math.min(1,(-1200-z)/15,(1580+z)/12.5);
    const gap=Math.max(0,Math.min(1,(Math.abs(z+1504)-9)/7));
    const lift=Math.min(d/4,(18-d)/14)*(z< -1504?3.1:4.25)*end*gap;
    return [x,ground(x,z)-.26+lift+h,z];
  }
  shelters(W,bank,compact);
  let u=0;
  const step=2.5;
  for(let z=-1200;z> -1580;z-=step){
    const Z=z-step,a=bank(z,0),b=bank(Z,0),c=bank(Z,4),d=bank(z,4);
    const dx=b[0]-a[0],len=Math.hypot(dx,step),v=u+len/3.6;
    const normal=(l,h)=>{const m=Math.hypot(l,h);return [-l*step/len/m,h/m,-l*dx/len/m]};
    const stone=z< -1385&&z> -1495||z<= -1515;
    const stain=.81+.42*Math.sin(z*.19)+.33*r(),color=stone?[1,.99,.97]:[.77,.76,.58];
    const B=buf(stone?'jinshanStone':'hedge',a[0],z);
    B.quad(a,b,c,d,normal(d[1]-a[1],4),[[u,0],[v,0],[v,1.6],[u,1.6]],
      color,undefined,[.42,.48,stain,stain+.08]);
    buf('hedge',a[0],z).quad(d,c,bank(Z,18),bank(z,18),[0,1,0],
      [[u,0],[v,0],[v,5],[u,5]],[.92,.85,.66]);
    if(Math.abs(z+1504)>10&&z< -1205&&z> -1575){
      // Prevent a ride through the slope. Keep the path and guardrail free.
      W.walls.push([a[0]+.48,z,b[0]+.48,Z]);
    }
    if(z<= -1335&&z>= -1570&&(z> -1490||z<= -1520)){
      const H=1.22;
      W.box('metal',...bank(z,4,-.1),.07,H+.15,.07,'#78796f');
      buf('rail',a[0],z).quad(d,c,bank(Z,4,H),bank(z,4,H),normal(1,0),
        [[0,0],[2.7,0],[2.7,1],[0,1]],lin('#76776d'));
    }
    u=v;
  }
  // Dark evergreen canopy over the exit, with the cut exposed after
  // the 60 sign. Leave the utility apron and shade houses clear.
  for(let z=-1203;z> -1580;z-=4+r()*3.2){
    const rear=z< -1485&&z> -1567;
    if(compact&&rear&&z< -1515)continue;
    const [x,y]=bank(z,rear?17+r()*5:4.6+r()*6);
    plants.push({x,y:y-.24,z,k:0,s:.97+r()*.53,crown:r()<.6?1:0,
      c:[.82,.94,.84],azimuth:r()*6.28,stretch:.92+r()*.23});
  }
  for(let z=-1202;z> -1579;z-=(compact?1.74:.93)*(.66+r()*.78)){
    if(z< -1491&&z> -1567)continue;
    const bare=z< -1385&&z> -1479;
    const [x,y]=bank(z,bare?4.6+r()*2:.98+r()*4.3);
    plants.push({x,y:y-.24,z,k:2,s:(bare?.64:1.17)+r()*.91,
      c:r()<.25?[1.42,1.03,.68]:[.73,.85,.72],azimuth:r()*6.28,stretch:1+r()*.69});
  }
  for(const z of [-1492,-1493,-1494,-1495,-1496,-1509,-1510,-1511,-1512,-1513]){
    const x=toe(z)+1.8+r()*1.8;
    plants.push({x,y:ground(x,z)-.16,z,k:2,s:1.03+r()*.52,
      c:[.96,.92,.62],azimuth:r()*6.28,stretch:1.35+r()*.8});
  }
  // Untended yellow-green bunch grass above the merge and down the
  // flanks of the hut recess. Reuse the two-sided cutouts on the median.
  if(W.mats.jinshanGrass)for(const [start,end] of [[-1309,-1395],[-1480,-1497],[-1511,-1525]]){
    for(let z=start;z>end;z-=(compact?1.55:.77)*(.34+r())){
      const [x,y]=bank(z,3.2+1.51*r(),-.22);
      const B=buf('jinshanGrass',x,z),h=1.1+r()*1.54;
      for(const t of [.29,1.54]){
        const dx=Math.sin(t)*.59,dz=Math.cos(t)*.59;
        const p=(i,H)=>[x+i*dx-H*.14,y+H*h,z-i*dz];
        B.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),[-.5,.86,-.1],
          [[0,0],[1,0],[1,1],[0,1]],[1.31,.97,.74]);
      }
    }
  }
  return plants;
}

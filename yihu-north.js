// Street-facing gardens north of 12座, May 2017. The towers use the same
// canopy and bowed balconies as 12. Each garden follows its own kerb.
import {northPoint as at,northRoof,mews,curb,reach,breaks,crossings} from './yihu-north-plan.js';
import {globe} from './lakeside-verge.js';
import {crest} from './yihu-one-garden.js';
import {serviceHouse} from './yihu-utility.js';
import {trike} from './yihu-utility-court.js';

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]],iron='#282825';
function groundPatch({ground,buf},compact){
  const point=(x,z,h)=>[x,ground(x,z)+h,z];
  // Split at every change of tangent. The offset of the far edge
  // varies along 15 where the tower and carriageway diverge.
  function tile(a,b,p,q,colour,m='lane',h=.12){
    const B=buf(m,...p((a+b)/2));
    const spans=[a,...breaks.filter(s=>a<s&&s<b),b];
    for(let k=1;k<spans.length;k++){
      const s=spans[k-1],e=spans[k];
      const [x,z]=p(s),[X,Z]=q(s),step=compact?.94:.678;
      const nx=Math.ceil((e-s)/step),nz=Math.ceil(Math.hypot(x-X,z-Z)/step);
      const section=i=>{
        const t=s+(e-s)*i/nx,[a,b]=p(t),[c,d]=q(t);
        return Array.from({length:nz+1},(_,j)=>point(a+(c-a)*j/nz,b+(d-b)*j/nz,h));
      };
      let prev=section(0);
      for(let i=1;i<=nx;i++){
        const row=section(i);
        for(let j=1;j<=nz;j++){
          const poly=[prev[j-1],row[j-1],row[j],prev[j]];
          B.quad(...poly,up,poly.map(([x,,z])=>m==='yihuBond'?[(x+z)/4.66,(z-x)/4.66]:[x*.61,z*.61]),colour);
        }
        prev=row;
      }
    }
  }
  const line=d=>s=>at(s,d);
  for(const r of curb){
    const [a,b,d]=r,grass=mews.includes(r),back=s=>at(s,reach(r,s));
    tile(a,b,d<0?back:line(2.682),d<0?line(-2.682):back,grass?[.321,.317,.266]:[.397,.389,.365]);
    if(!grass)continue;
    const P=buf('plain',...at((a+b)/2,d*.663));
    for(let j=0;j<16;j++)for(let k=0;a+k*.349+.43<b;k++){
      const t=a+k*.349+.194+(j%2)*.102,w=Math.sign(d)*(2.97+j*.349);
      const p=(u,v)=>point(...at(t+u,w+v),.127);
      P.quad(p(-.124,0),p(0,-.121),p(.124,0),p(0,.121),up,uv,
        (j+k*2)%5?[.113,.131,.054]:[.139,.102,.058]);
    }
  }
  tile(...crossings,line(-2.783),line(2.783),[.975,.965,.95],'yihuBond',.164);
  tile(758,775.38,z=>[726.77,z],z=>[728.55,z],[.348,.345,.316],'lane',.137);
}

function garden(W,items,s,d,n,half,yaw){
  const {ground,buf,walls,cyl}=W;
  const curb=buf('plain',...at(s,d)),bed=buf('hedge',...at(s,d));
  const rim=[.344,.32,.264],green=[.766,.878,.476];
  const slice=k=>{
    const t=-Math.cos(Math.PI*k/24),w=(n===13?1.355:.891)*Math.sqrt(Math.max(.036,1-t**6));
    return [[-w,.061],[-w,.249],[.145-w,.249],[w-.145,.249],[w,.249],[w,.06]].map(([v,h])=>{
      const [x,z]=at(s+t*half,d+v);
      return [x,ground(x,z)+h,z];
    });
  };
  let a=slice(0);
  for(let k=1;k<=24;k++){
    const b=slice(k);
    for(const i of [0,5])walls.push([a[i][0],a[i][2],b[i][0],b[i][2]]);
    for(let j=0;j<5;j++){
      const c=j===2?bed:curb;
      const dot=j===0?1:j===4?-1:0;
      const normal=dot?[dot*Math.sin(yaw),0,dot*Math.cos(yaw)]:up;
      c.quad(a[j],b[j],b[j+1],a[j+1],normal,uv,j===2?green:rim);
    }
    a=b;
  }
  crest(W,...at(s,d-.068),n,yaw);
  for(const sign of [-1,1]){
    const [x,z]=at(s+sign*half*.682,d+.19);
    items.push({x,z,k:1,s:.984,stretch:1.06,lift:.244,azimuth:s+sign});
    const [X,Z]=at(s+sign*half*.807,d-.272),y=ground(X,Z);
    cyl('metal',X,y+.237,Z,.087,.304,iron,9);
    cyl('shoreLens',X,y+.541,Z,.084,.134,'#ffdca6',9);
    cyl('metal',X,y+.675,Z,.091,.061,iron,9);
  }
  // Pale silver-green tufted grasses at 15. Smaller lime hedges under
  // the stepped markers at 13 and 16 leave the black plates visible.
  for(let k=-5;k<=5;k++){
    const [x,z]=at(s+k*.492,d-(n===13?.789:.526));
    items.push({x,z,k:2,lift:.213,s:.739+.048*Math.sin(5*k),
      c:n===15?[1.411,1.174,.932]:[.927,1.101,.456]});
  }
}

function details(W,items){
  const {box,cyl,solid,ground}=W;
  for(const [s,d] of [[6.64,6.154],[13.847,6.724],[31.784,6.922],[37.212,6.366],
    [69.92,5.87],[89.411,5.987],[120.28,5.317],[15.092,-5.414],[62.19,-5.641],
    [70.589,-5.675],[91.492,-6.615],[197.84,5.564],[211.985,-5.926]])globe(W,...at(s,d));
  for(const t of [8.64,10.17,11.71]){
    const [x,z]=at(t,4.714);
    cyl('metal',x,ground(x,z)+.089,z,.063,.878,'#8e8b81',10);
    solid(x,z,.146,.146);
  }
  for(const [s,d] of [[98.12,3.208],[108.42,3.076],[111.912,3.076],[115.36,3.107]]){
    const [x,z]=at(s,d),y=ground(x,z)+.118;
    box('plain',x,y,z,.265,.116,.266,'#b2a99a',.528);
    for(let j=0;j<7;j++)cyl('metal',x,y+.114+j*.102,z,.044,.103,j%2?'#b92e26':'#eeeae3',8);
    solid(x,z,.202,.202);
  }
  for(let i=0;i<4;i++){
    const [x,z]=at(60.214+i*.693,-3.731),y=ground(x,z)+.071;
    box('plain',x,y,z,.519,.823,.561,'#284f8c',1.802);
    box('plain',x,y+.82,z,.573,.097,.609,'#295487',1.802);
    solid(x,z,.536,.617,1.802);
  }
  trike(W,at(26.627,5.747),1.443,'#548786');
  trike(W,at(55.41,8.859),2.994,'#225646');
  for(const [s,d,a] of [[34.482,8.131,2.067],[35.774,8.441,1.623],[38.338,8.393,1.177],
    [69.01,8.81,1.695],[92.726,8.412,1.781],[120.737,5.706,2.105],[197.131,5.665,2.662]]){
    const [x,z]=at(s,d);
    items.push({x,z,k:5,s:a,c:s<39||s>116?[.384,.034,.024]:[.026,.024,.026]});
  }
  for(const [s,d] of [[5.68,6.26],[14.85,6.36],[32.34,8.511],[70.218,9.46],[91.69,7.254],
    [15.064,-6.635],[61.71,-7.669],[72.134,-6.053],[195.028,6.889],[212.54,-7.543]]){
    const [x,z]=at(s,d);
    items.push({x,z,k:0,s:.826,crown:1,azimuth:s});
  }
}

export function yihuNorth(W,compact){
  const items=[];
  groundPatch(W,compact);
  serviceHouse(W,northRoof(W.ground),3,compact);
  garden(W,items,55.48,5.289,13,6.242,1.798);
  garden(W,items,110.49,4.044,15,6.379,2.1);
  garden(W,items,185.78,4.018,16,6.277,2.566);
  details(W,items);
  return items;
}

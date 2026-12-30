// Shallow linked chains hang from pairs of welded uprights in the Fang
// photograph. Two perpendicular strips preserve the silhouette end on.
import * as T from './lib/three.module.min.js';
import {fanPalm,shoots,border} from './huoli-greens.js';
import {huoliLamps,receivers} from './huoli-lights.js';

const uv=[[0,0],[1,0],[1,1],[0,1]];
function links(mats){
  if(mats.huoliChain)return;
  const p=new Uint8Array(64*32*4);
  for(let i=0;i<64;i++)for(let j=0;j<32;j++){
    const x=i-31.5,y=j-15.5;
    const r=Math.hypot(Math.max(0,Math.abs(x)-9),y);
    const edge=Math.abs(x)>15&&Math.abs(y)<3.2;
    const k=4*(i+j*64);
    p[k]=p[k+1]=p[k+2]=edge?157:214+Math.round(y*2.5);
    p[k+3]=edge||Math.abs(r-10.5)<3.36?255:0;
  }
  const alpha=new T.DataTexture(p,64,32);
  alpha.wrapS=T.RepeatWrapping;alpha.generateMipmaps=true;
  alpha.magFilter=T.LinearFilter;alpha.minFilter=T.LinearMipMapLinearFilter;
  alpha.needsUpdate=true;
  mats.huoliChain=new T.MeshStandardMaterial({map:alpha,side:T.DoubleSide,
    vertexColors:true,roughness:.51,metalness:.45,alphaTest:.29});
}

export function bridgeFittings(e){
  const {mats,buf,lin,box}=e;
  links(mats);
  const iron=lin('#393634'),light=huoliLamps(e),lamps=[];
  const path=receivers(e,'pave','huoliBridge',lamps,1.04);
  function chain(a,b,c,y,Y,p,q){
    const [x,z]=a,[u,v]=b,L=Math.hypot(x-u,z-v),dx=(u-x)/L,dz=(v-z)/L;
    const metal=buf('huoliChain',x,z),r=.029;
    const skin=[[p,0],[q,0],[q,1],[p,1]];
    const A=(s,t)=>[x-dz*t,y+c+s,z+dx*t],B=(s,t)=>[u-dz*t,Y+c+s,v+dx*t];
    metal.quad(A(-r,0),B(-r,0),B(r,0),A(r,0),[-dz,0,dx],skin,iron);
    metal.quad(A(0,-r),B(0,-r),B(0,r),A(0,r),[0,1,0],skin,iron);
  }
  function standard(x,z,y,a,side,index){
    const t=Math.cos(a),s=-Math.sin(a);
    if(index%3===1){
      const d=-s*side,v=t*side;
      box(light,x+.038*d,y+.042,z+.038*v,.115,.039,.035,'#f8dbab',a);
      lamps.push([x+.243*d,y+.22,z+.243*v]);
    }
    const u=.059,d=.019;
    for(const q of [-1,1])for(let j=0;j<3;j++){
      const h=y+.041+j*.308;
      const P=(v,H)=>[x+t*v,h+H,z+s*v];
      buf('metal',x,z).quad(P(-q*u-d,0),P(-q*u+d,0),P(q*u+d,.31),P(q*u-d,.31),[-s,0,t],uv,iron);
    }
    // The chain eyes project past both uprights. Repeat the existing
    // cutout twice so the dark fixing silhouettes stay hollow in profile.
    const eyes=buf('huoliChain',x,z),ties=buf('metal',x,z);
    for(const h of [.410,.689,.968]){
      const P=(v,H)=>[x+t*v,y+h+H,z+s*v];
      const Q=(v,r)=>[x+t*v-s*r,y+h,z+s*v+t*r];
      ties.quad(Q(-u,.029),Q(u,.029),Q(u,-.029),Q(-u,-.029),[0,1,0],uv,iron);
      eyes.quad(P(-.126,-.052),P(.126,-.052),P(.126,.052),P(-.126,.052),
        [-s,0,t],[[0,0],[2,0],[2,1],[0,1]],iron);
    }
  }
  function marker(x,z,y,a,side){
    const u=side*Math.sin(a),v=side*Math.cos(a);
    box('metal',x+u*.151,y+.19,z+v*.151,.154,.175,.04,'#4a463c',a);
    box(light,x+u*.173,y+.212,z+v*.173,.121,.089,.019,'#f1dbb8',a);
    lamps.push([x+u*.32,y+.31,z+v*.32]);
  }
  function deck(p,h,central){
    // Interpolate separate strips along the actual rendered plane.
    const a=p[0],b=p[3],m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.74);
    const at=(j,t)=>{
      const l=j/m,u=1-t;
      const weights=[u*(1-l),t*(1-l),t*l,u*l];
      const sum=k=>weights.reduce((s,w,i)=>s+w*(k===2?h[i]:p[i][k]),0);
      return [sum(0),sum(2),sum(1)];
    };
    const stops=[0,.089,.112,.5,.888,.911,1];
    for(let j=0;j<m;j++)for(let k=1;k<stops.length;k++){
      const u=stops[k-1],v=stops[k],pts=[at(j,u),at(j,v),at(j+1,v),at(j+1,u)];
      const col=lin(k===2||k===5?'#8f7d72':central?'#ae9589':'#d3ccbb');
      const r=.946+.058*Math.cos(j*2.8+k);
      path.batch(...a).quad(...pts,[0,1,0],pts.map(([x,,z])=>[x*.36,z*.36]),col.map(c=>c*r));
    }
  }
  return {deck,marker,standard,chain,bake:path.bake};
}

export function crossingGardens(e,spans){
  // Both bridge ends sit considerably above the sloping ground. Keep the
  // shrubs at path level, bringing their bases down to the existing bank.
  // Carry the beds around the actual mitres. Hand-placed straight
  // corners here can otherwise cross the rail at the tight southern turn.
  function row(first,end,side){
    const points=spans.map(p=>[p[side],p[side^1]]);
    points.push([spans.at(-1)[3-side],spans.at(-1)[2+side]]);
    return points.slice(first,end+1).map(([[x,z],[X,Z]])=>{
      const k=1.116/Math.hypot(x-X,z-Z);
      return [x+k*(x-X),z+k*(z-Z)];
    });
  }
  const beds=[row(0,4,0),row(0,1,1),row(5,7,0),row(4,7,1)];
  for(const row of beds)border(e,row,1.276,.554,[.71,1.01,.43],(x,z)=>
    z> -682.4?20.59-(z+682.4)*.042:z< -721?20.59+(z+721)*.193:20.59);
  for(const [x,z] of [[26,-677.8],[46.51,-678.29],[50.62,-677.2],[28.7,-670.4]])
    fanPalm(e,x,e.ground(x,z),z,4.481,Math.round(x));
}

export function poolBank(e,figures,y){
  const lights=[],light=huoliLamps(e);
  // A slope of over two metres behind the coping hides generic ground-
  // level shrubs. Plant above that retaining edge and step the beds back.
  const row=[[-28,-717.38],[-19,-718.84],[-10,-721.27],[-2,-723.19],[9.7,-726.03],[21,-721.28]];
  const bank=()=>y+.25;
  border(e,row,2.18,.679,[.57,.84,.48],bank);
  for(const [j,[x,z]] of row.slice(1).entries()){
    const [u,v]=row[j];
    const count=Math.round(Math.hypot(x-u,z-v)/1.27);
    for(let i=0;i<count;i++){
      const X=u+(x-u)*i/count,Z=v+(z-v)*i/count;
      const H=y+1.41+.26*Math.cos(X);
      for(let k=0;k<3;k++){
        const h=H+.38*k+.133*Math.cos(k*3+X);
        e.blob(X+.43*Math.cos(i+k),h,Z-.84-k*.35,1.56,.885+.158*Math.sin(X),
          1.002,['#acb483','#8fa878','#91a58a'][(i+j+k)%3],X,true);
        const size=.595+.097*Math.sin(k+X*9);
        shoots(e,X+.43*Math.cos(i+k),h+.551,Z-1.126-k*.35,size,i+k,9,false,[.33,.55,.31]);
        for(const w of [-.317,.211])
          shoots(e,X+.43*Math.cos(i+k)+w,h-.211,Z+.044-k*.23,size*1.15,i+k,9,false,[.36,.51,.255]);
      }
      shoots(e,X,y+.963,Z+.598,.626+.169*Math.cos(X),i,10,false,[.38,.548,.41]);
    }
  }
  for(const [i,[x,z,h]] of [[-18.2,-721.2,5.8],[-12.82,-723.46,5.22],
    [-1.5,-725.4,5.11],[1.14,-725.43,4.42],[6.59,-727,6.02],[15.86,-726,5.13]].entries())
    fanPalm(e,x,e.ground(x,z),z,y+h-e.ground(x,z),i);
  for(const [x,z,a,s] of figures){
    // Hide a small warm uplight between the figure and the shelf rim.
    const X=x-s*.618,Z=z+s*1.059;
    e.cyl('metal',X,y+.366,Z,.085,.094,'#4e4940',9,.107);
    e.cyl(light,X,y+.459,Z,.056,.007,'#fff2de',9);
    lights.push([X,y+.612,Z]);
  }
  const lamps=receivers(e,'white','huoliCarving',lights,1.48);
  if(e.mats.huoliCarving)e.mats.huoliCarving.roughness=.94;
  return lamps;
}
